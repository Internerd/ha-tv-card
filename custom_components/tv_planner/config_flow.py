"""Config flow: the integration itself, its sources (subentries) and options.

Everything here is only reachable for administrators (Settings > Devices &
services), so dashboard users cannot see or change sources or credentials.
"""

from __future__ import annotations

import asyncio
import logging
from typing import Any

from homeassistant.config_entries import (
    ConfigEntry,
    ConfigFlow,
    ConfigFlowResult,
    ConfigSubentryFlow,
    OptionsFlow,
    SubentryFlowResult,
)
from homeassistant.core import callback
from homeassistant.helpers.selector import (
    BooleanSelector,
    NumberSelector,
    NumberSelectorConfig,
    NumberSelectorMode,
    SelectOptionDict,
    SelectSelector,
    SelectSelectorConfig,
    SelectSelectorMode,
    TextSelector,
    TextSelectorConfig,
    TextSelectorType,
)
import voluptuous as vol

from .const import (
    CH_ALIASES,
    CH_LOGO,
    CH_NAME,
    CH_NUMBER,
    CH_OFFSET,
    CONF_DEDUP,
    CONF_DVR_PROFILE,
    CONF_DWELL,
    CONF_EXTRA_EPG_URLS,
    CONF_HOST,
    CONF_PASSWORD,
    CONF_PLACEHOLDERS,
    CONF_PORT,
    CONF_PRIORITY,
    CONF_REFRESH_HOURS,
    CONF_SCAN_WINDOW_END,
    CONF_SCAN_WINDOW_START,
    CONF_SKIP_WHILE_RECORDING,
    CONF_TAG,
    CONF_TRANSPONDERS,
    CONF_TRANSPORT,
    CONF_URL,
    CONF_URLS,
    CONF_USE_DVR,
    CONF_USE_EPG,
    CONF_USE_PLAYLIST_EPG,
    CONF_USERNAME,
    CONF_VERIFY_SSL,
    DEDUP_MODES,
    DEFAULT_DAYS_AHEAD,
    DEFAULT_DEDUP,
    DEFAULT_DEDUP_PATTERN,
    DEFAULT_DWELL,
    DEFAULT_PLACEHOLDERS,
    DEFAULT_REFRESH_HOURS_SATIP,
    DEFAULT_REFRESH_HOURS_TVH,
    DEFAULT_REFRESH_HOURS_XMLTV,
    DEFAULT_REMINDER_LEAD,
    DEFAULT_SATIP_PORT,
    DEFAULT_TAG,
    DOMAIN,
    NAME,
    OPT_CHANNEL_SETTINGS,
    OPT_CHANNEL_SORT,
    OPT_CHANNELS,
    OPT_DAYS_AHEAD,
    OPT_DEDUP,
    OPT_DEDUP_PATTERN,
    OPT_LIBRARY,
    OPT_REMINDER_LEAD,
    OPT_RULES_ADMIN_ONLY,
    OPT_TUNERS,
    SORT_NAME,
    SORT_NUMBER,
    SORT_SELECTION,
    SOURCE_M3U,
    SOURCE_SATIP,
    SOURCE_TVHEADEND,
    SOURCE_XMLTV,
    TRANSPORT_TCP,
    TRANSPORT_UDP,
)
from .sources import SourceError, create_source
from .sources.satip import DEFAULT_TRANSPONDERS, async_discover, parse_transponders
from .sources.tvheadend import SourceAuthError, TvheadendSource

_LOGGER = logging.getLogger(__name__)

CONF_NAME = "name"
TEST_TIMEOUT = 120

TEXT = TextSelector()
URL = TextSelector(TextSelectorConfig(type=TextSelectorType.URL))
URLS = TextSelector(TextSelectorConfig(type=TextSelectorType.URL, multiple=True))
LINES = TextSelector(TextSelectorConfig(multiline=True))
MANY = TextSelector(TextSelectorConfig(multiple=True))
PASSWORD = TextSelector(TextSelectorConfig(type=TextSelectorType.PASSWORD))
BOOL = BooleanSelector()


def _number(
    minimum: float, maximum: float, step: float = 1, unit: str | None = None
) -> NumberSelector:
    config = NumberSelectorConfig(
        min=minimum, max=maximum, step=step, mode=NumberSelectorMode.BOX
    )
    if unit:
        config["unit_of_measurement"] = unit
    return NumberSelector(config)


PRIORITY = _number(1, 100)
HOURS = _number(0.25, 168, 0.25, "h")
DEDUP = SelectSelector(
    SelectSelectorConfig(
        options=list(DEDUP_MODES),
        translation_key="dedup",
        mode=SelectSelectorMode.DROPDOWN,
    )
)
HOUR_OF_DAY = _number(0, 23, 1, "h")


class TvPlannerConfigFlow(ConfigFlow, domain=DOMAIN):
    """Create the (single) TV Planner entry."""

    VERSION = 1

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Confirm and create."""
        if user_input is not None:
            return self.async_create_entry(title=NAME, data={})
        return self.async_show_form(step_id="user", data_schema=vol.Schema({}))

    @classmethod
    @callback
    def async_get_supported_subentry_types(
        cls, config_entry: ConfigEntry
    ) -> dict[str, type[ConfigSubentryFlow]]:
        """Sources are subentries."""
        return {
            SOURCE_XMLTV: XmltvSubentryFlow,
            SOURCE_M3U: M3uSubentryFlow,
            SOURCE_TVHEADEND: TvheadendSubentryFlow,
            SOURCE_SATIP: SatIpSubentryFlow,
        }

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        """Channels and general settings."""
        return TvPlannerOptionsFlow()


# ---------------------------------------------------------------- sources


class _SourceFlow(ConfigSubentryFlow):
    """Shared logic of all source flows."""

    kind: str = ""

    def __init__(self) -> None:
        """Initialize."""
        self._data: dict[str, Any] = {}

    @property
    def _reconfiguring(self) -> bool:
        return self.source == "reconfigure"

    def _current(self) -> dict[str, Any]:
        if self._reconfiguring:
            return dict(self._get_reconfigure_subentry().data)
        return {}

    async def _test(self, data: dict[str, Any]) -> dict[str, str]:
        """Try the source, return form errors."""
        source = create_source(self.hass, "test", self.kind, "test", data)
        try:
            async with asyncio.timeout(TEST_TIMEOUT):
                await source.async_test()
        except SourceAuthError:
            return {"base": "invalid_auth"}
        except (SourceError, TimeoutError, OSError) as err:
            _LOGGER.debug("Source test failed: %s", err)
            return {"base": "cannot_connect"}
        except Exception:
            _LOGGER.exception("Unexpected error while testing source")
            return {"base": "unknown"}
        finally:
            await source.async_shutdown()
        return {}

    def _finish(self, data: dict[str, Any]) -> SubentryFlowResult:
        title = str(data.pop(CONF_NAME, "") or "").strip() or self.kind
        if self._reconfiguring:
            return self.async_update_and_abort(
                self._get_entry(),
                self._get_reconfigure_subentry(),
                title=title,
                data=data,
            )
        return self.async_create_entry(title=title, data=data)

    async def async_step_reconfigure(
        self, user_input: dict[str, Any] | None = None
    ) -> SubentryFlowResult:
        """Edit an existing source."""
        return await self.async_step_user(user_input)

    def _name_default(self, fallback: str) -> str:
        if self._reconfiguring:
            return self._get_reconfigure_subentry().title
        return fallback


class XmltvSubentryFlow(_SourceFlow):
    """XMLTV URLs."""

    kind = SOURCE_XMLTV

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> SubentryFlowResult:
        """Ask for URLs."""
        errors: dict[str, str] = {}
        current = self._current()
        if user_input is not None:
            user_input[CONF_URLS] = [
                u.strip() for u in user_input.get(CONF_URLS, []) if u.strip()
            ]
            if not user_input[CONF_URLS]:
                errors[CONF_URLS] = "required"
            else:
                errors = await self._test(user_input)
            if not errors:
                return self._finish(user_input)
            current = user_input
        schema = vol.Schema(
            {
                vol.Required(CONF_NAME, default=self._name_default("XMLTV")): TEXT,
                vol.Required(CONF_URLS, default=current.get(CONF_URLS, [])): URLS,
                vol.Optional(
                    CONF_PLACEHOLDERS,
                    default=current.get(CONF_PLACEHOLDERS, list(DEFAULT_PLACEHOLDERS)),
                ): MANY,
                vol.Required(
                    CONF_REFRESH_HOURS,
                    default=current.get(
                        CONF_REFRESH_HOURS, DEFAULT_REFRESH_HOURS_XMLTV
                    ),
                ): HOURS,
                vol.Required(
                    CONF_PRIORITY, default=current.get(CONF_PRIORITY, 50)
                ): PRIORITY,
            }
        )
        return self.async_show_form(step_id="user", data_schema=schema, errors=errors)


class M3uSubentryFlow(_SourceFlow):
    """M3U playlist."""

    kind = SOURCE_M3U

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> SubentryFlowResult:
        """Ask for the playlist."""
        errors: dict[str, str] = {}
        current = self._current()
        if user_input is not None:
            user_input[CONF_EXTRA_EPG_URLS] = [
                u.strip() for u in user_input.get(CONF_EXTRA_EPG_URLS, []) if u.strip()
            ]
            errors = await self._test(user_input)
            if not errors:
                return self._finish(user_input)
            current = user_input
        schema = vol.Schema(
            {
                vol.Required(CONF_NAME, default=self._name_default("M3U")): TEXT,
                vol.Required(CONF_URL, default=current.get(CONF_URL, "")): URL,
                vol.Required(
                    CONF_USE_PLAYLIST_EPG,
                    default=current.get(CONF_USE_PLAYLIST_EPG, True),
                ): BOOL,
                vol.Optional(
                    CONF_EXTRA_EPG_URLS, default=current.get(CONF_EXTRA_EPG_URLS, [])
                ): URLS,
                vol.Optional(
                    CONF_PLACEHOLDERS,
                    default=current.get(CONF_PLACEHOLDERS, list(DEFAULT_PLACEHOLDERS)),
                ): MANY,
                vol.Required(
                    CONF_REFRESH_HOURS,
                    default=current.get(
                        CONF_REFRESH_HOURS, DEFAULT_REFRESH_HOURS_XMLTV
                    ),
                ): HOURS,
                vol.Required(
                    CONF_PRIORITY, default=current.get(CONF_PRIORITY, 60)
                ): PRIORITY,
            }
        )
        return self.async_show_form(step_id="user", data_schema=schema, errors=errors)


class TvheadendSubentryFlow(_SourceFlow):
    """Tvheadend server."""

    kind = SOURCE_TVHEADEND

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> SubentryFlowResult:
        """Server and credentials."""
        errors: dict[str, str] = {}
        current = self._current()
        if user_input is not None:
            if self._reconfiguring and not user_input.get(CONF_PASSWORD):
                user_input[CONF_PASSWORD] = current.get(CONF_PASSWORD, "")
            errors = await self._test_tvh(user_input)
            if not errors:
                self._data = {**current, **user_input}
                if user_input.get(CONF_USE_DVR):
                    return await self.async_step_dvr()
                return self._finish(self._data)
            current = {**current, **user_input}
        schema = vol.Schema(
            {
                vol.Required(CONF_NAME, default=self._name_default("Tvheadend")): TEXT,
                vol.Required(CONF_HOST, default=current.get(CONF_HOST, "")): TEXT,
                vol.Optional(
                    CONF_USERNAME, default=current.get(CONF_USERNAME, "")
                ): TEXT,
                vol.Optional(CONF_PASSWORD, default=""): PASSWORD,
                vol.Required(
                    CONF_VERIFY_SSL, default=current.get(CONF_VERIFY_SSL, True)
                ): BOOL,
                vol.Required(
                    CONF_USE_EPG, default=current.get(CONF_USE_EPG, True)
                ): BOOL,
                vol.Required(
                    CONF_USE_DVR, default=current.get(CONF_USE_DVR, True)
                ): BOOL,
                vol.Required(
                    CONF_REFRESH_HOURS,
                    default=current.get(CONF_REFRESH_HOURS, DEFAULT_REFRESH_HOURS_TVH),
                ): HOURS,
                vol.Required(
                    CONF_PRIORITY, default=current.get(CONF_PRIORITY, 20)
                ): PRIORITY,
            }
        )
        return self.async_show_form(step_id="user", data_schema=schema, errors=errors)

    async def _test_tvh(self, data: dict[str, Any]) -> dict[str, str]:
        source = TvheadendSource(self.hass, "test", "test", data)
        try:
            async with asyncio.timeout(30):
                await source.async_server_info()
                self._profiles = (
                    await source.async_dvr_profiles() if data.get(CONF_USE_DVR) else []
                )
        except SourceAuthError:
            return {"base": "invalid_auth"}
        except (SourceError, TimeoutError):
            return {"base": "cannot_connect"}
        return {}

    async def async_step_dvr(
        self, user_input: dict[str, Any] | None = None
    ) -> SubentryFlowResult:
        """Recording profile and tag."""
        if user_input is not None:
            self._data.update(user_input)
            if not self._data.get(CONF_DVR_PROFILE):
                self._data.pop(CONF_DVR_PROFILE, None)
            return self._finish(self._data)
        profiles: list[SelectOptionDict] = [
            SelectOptionDict(value="", label="Standard")
        ] + [
            SelectOptionDict(value=uuid, label=name)
            for uuid, name in getattr(self, "_profiles", [])
        ]
        schema = vol.Schema(
            {
                vol.Optional(
                    CONF_DVR_PROFILE, default=self._data.get(CONF_DVR_PROFILE, "")
                ): SelectSelector(
                    SelectSelectorConfig(
                        options=profiles, mode=SelectSelectorMode.DROPDOWN
                    )
                ),
                vol.Required(
                    CONF_TAG, default=self._data.get(CONF_TAG, DEFAULT_TAG)
                ): TEXT,
            }
        )
        return self.async_show_form(step_id="dvr", data_schema=schema)


class SatIpSubentryFlow(_SourceFlow):
    """SAT>IP server."""

    kind = SOURCE_SATIP

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> SubentryFlowResult:
        """Server, transponders and schedule."""
        errors: dict[str, str] = {}
        current = self._current()
        if user_input is not None:
            try:
                if not parse_transponders(user_input.get(CONF_TRANSPONDERS, "")):
                    errors[CONF_TRANSPONDERS] = "invalid_transponders"
            except ValueError:
                errors[CONF_TRANSPONDERS] = "invalid_transponders"
            if not errors:
                errors = await self._test(user_input)
            if not errors:
                return self._finish(user_input)
            current = user_input

        servers = [] if current.get(CONF_HOST) else await async_discover()
        host_default = current.get(CONF_HOST) or (servers[0]["host"] if servers else "")
        host_selector: Any = TEXT
        if servers:
            host_selector = SelectSelector(
                SelectSelectorConfig(
                    options=[
                        SelectOptionDict(
                            value=s["host"],
                            label=f"{s['host']} {s['server']}".strip(),
                        )
                        for s in servers
                    ],
                    custom_value=True,
                    mode=SelectSelectorMode.DROPDOWN,
                )
            )
        schema = vol.Schema(
            {
                vol.Required(CONF_NAME, default=self._name_default("SAT>IP")): TEXT,
                vol.Required(CONF_HOST, default=host_default): host_selector,
                vol.Required(
                    CONF_PORT, default=current.get(CONF_PORT, DEFAULT_SATIP_PORT)
                ): _number(1, 65535),
                vol.Required(
                    CONF_TRANSPORT, default=current.get(CONF_TRANSPORT, TRANSPORT_UDP)
                ): SelectSelector(
                    SelectSelectorConfig(
                        options=[TRANSPORT_UDP, TRANSPORT_TCP],
                        translation_key="transport",
                        mode=SelectSelectorMode.LIST,
                    )
                ),
                vol.Required(
                    CONF_TRANSPONDERS,
                    default=current.get(CONF_TRANSPONDERS, DEFAULT_TRANSPONDERS),
                ): LINES,
                vol.Required(
                    CONF_DWELL, default=current.get(CONF_DWELL, DEFAULT_DWELL)
                ): _number(10, 120, 1, "s"),
                vol.Required(
                    CONF_SCAN_WINDOW_START,
                    default=current.get(CONF_SCAN_WINDOW_START, 3),
                ): HOUR_OF_DAY,
                vol.Required(
                    CONF_SCAN_WINDOW_END, default=current.get(CONF_SCAN_WINDOW_END, 5)
                ): HOUR_OF_DAY,
                vol.Required(
                    CONF_REFRESH_HOURS,
                    default=current.get(
                        CONF_REFRESH_HOURS, DEFAULT_REFRESH_HOURS_SATIP
                    ),
                ): HOURS,
                vol.Required(
                    CONF_SKIP_WHILE_RECORDING,
                    default=current.get(CONF_SKIP_WHILE_RECORDING, True),
                ): BOOL,
                vol.Required(
                    CONF_PRIORITY, default=current.get(CONF_PRIORITY, 30)
                ): PRIORITY,
            }
        )
        return self.async_show_form(step_id="user", data_schema=schema, errors=errors)


# ---------------------------------------------------------------- options


class TvPlannerOptionsFlow(OptionsFlow):
    """Channel selection, per-channel settings and general options."""

    def __init__(self) -> None:
        """Initialize."""
        self._channel: str | None = None

    def _hub(self) -> Any:
        return getattr(self.config_entry, "runtime_data", None)

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Menu."""
        if self._hub() is None:
            return self.async_abort(reason="not_loaded")
        return self.async_show_menu(
            step_id="init",
            menu_options=["channels", "channel", "recordings", "general"],
        )

    def _channel_options(self) -> list[SelectOptionDict]:
        hub = self._hub()
        options = []
        for key, channel in hub.all_channels.items():
            sources = sorted(
                {
                    hub.sources[s].title
                    for s, _ref in channel.members
                    if s in hub.sources
                }
            )
            label = channel.name
            if channel.number:
                label = f"{channel.number} · {label}"
            options.append(
                SelectOptionDict(value=key, label=f"{label} ({', '.join(sources)})")
            )
        return options

    async def async_step_channels(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Which channels to show, in which order."""
        if user_input is not None:
            return self.async_create_entry(
                data={
                    **self.config_entry.options,
                    OPT_CHANNELS: user_input.get(OPT_CHANNELS, []),
                    OPT_CHANNEL_SORT: user_input[OPT_CHANNEL_SORT],
                }
            )
        hub = self._hub()
        if not hub.all_channels:
            return self.async_abort(reason="no_channels")
        selected = [
            k
            for k in self.config_entry.options.get(OPT_CHANNELS, [])
            if k in hub.all_channels
        ]
        schema = vol.Schema(
            {
                vol.Optional(OPT_CHANNELS, default=selected): SelectSelector(
                    SelectSelectorConfig(
                        options=self._channel_options(),
                        multiple=True,
                        mode=SelectSelectorMode.DROPDOWN,
                    )
                ),
                vol.Required(
                    OPT_CHANNEL_SORT,
                    default=self.config_entry.options.get(
                        OPT_CHANNEL_SORT, SORT_SELECTION
                    ),
                ): SelectSelector(
                    SelectSelectorConfig(
                        options=[SORT_SELECTION, SORT_NUMBER, SORT_NAME],
                        translation_key="channel_sort",
                        mode=SelectSelectorMode.LIST,
                    )
                ),
            }
        )
        return self.async_show_form(
            step_id="channels",
            data_schema=schema,
            description_placeholders={"count": str(len(hub.all_channels))},
        )

    async def async_step_channel(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Pick a channel to edit."""
        hub = self._hub()
        if user_input is not None:
            self._channel = user_input["channel"]
            return await self.async_step_channel_edit()
        if not hub.all_channels:
            return self.async_abort(reason="no_channels")
        schema = vol.Schema(
            {
                vol.Required("channel"): SelectSelector(
                    SelectSelectorConfig(
                        options=self._channel_options(),
                        mode=SelectSelectorMode.DROPDOWN,
                    )
                )
            }
        )
        return self.async_show_form(step_id="channel", data_schema=schema)

    async def async_step_channel_edit(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Name, aliases, time offset, TV number and logo of one channel."""
        assert self._channel is not None
        settings: dict[str, Any] = dict(
            self.config_entry.options.get(OPT_CHANNEL_SETTINGS, {})
        )
        current = settings.get(self._channel, {})
        if user_input is not None:
            item = {
                CH_NAME: (user_input.get(CH_NAME) or "").strip(),
                CH_ALIASES: [
                    a.strip() for a in user_input.get(CH_ALIASES, []) if a.strip()
                ],
                CH_OFFSET: int(user_input.get(CH_OFFSET) or 0),
                CH_NUMBER: str(user_input.get(CH_NUMBER) or "").strip(),
                CH_LOGO: (user_input.get(CH_LOGO) or "").strip(),
            }
            item = {k: v for k, v in item.items() if v}
            if item:
                settings[self._channel] = item
            else:
                settings.pop(self._channel, None)
            return self.async_create_entry(
                data={**self.config_entry.options, OPT_CHANNEL_SETTINGS: settings}
            )
        channel = self._hub().all_channels.get(self._channel)
        schema = vol.Schema(
            {
                vol.Optional(CH_NAME, default=current.get(CH_NAME, "")): TEXT,
                vol.Optional(CH_ALIASES, default=current.get(CH_ALIASES, [])): MANY,
                vol.Optional(CH_OFFSET, default=current.get(CH_OFFSET, 0)): _number(
                    -720, 720, 1, "min"
                ),
                vol.Optional(CH_NUMBER, default=current.get(CH_NUMBER, "")): TEXT,
                vol.Optional(CH_LOGO, default=current.get(CH_LOGO, "")): URL,
            }
        )
        return self.async_show_form(
            step_id="channel_edit",
            data_schema=schema,
            description_placeholders={
                "channel": channel.name if channel else self._channel,
                "key": self._channel,
            },
        )

    async def async_step_recordings(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Media server folder that holds the finished recordings."""
        options = self.config_entry.options
        errors: dict[str, str] = {}
        if user_input is not None:
            library = str(user_input.get(OPT_LIBRARY) or "").strip().rstrip("/")
            if library and not library.startswith("media-source://"):
                errors[OPT_LIBRARY] = "invalid_library"
            else:
                data = {
                    **options,
                    OPT_DEDUP: user_input[OPT_DEDUP],
                    OPT_DEDUP_PATTERN: user_input[OPT_DEDUP_PATTERN],
                    OPT_TUNERS: int(user_input.get(OPT_TUNERS) or 0),
                }
                if library:
                    data[OPT_LIBRARY] = library
                else:
                    data.pop(OPT_LIBRARY, None)
                return self.async_create_entry(data=data)
        choices = [
            SelectOptionDict(
                value=f"media-source://dlna_dms/{entry.data['source_id']}",
                label=entry.title,
            )
            for entry in self.hass.config_entries.async_entries("dlna_dms")
            if entry.data.get("source_id")
        ]
        current = options.get(OPT_LIBRARY)
        if current and all(c["value"] != current for c in choices):
            choices.append(SelectOptionDict(value=current, label=current))
        schema = vol.Schema(
            {
                vol.Optional(
                    OPT_LIBRARY, description={"suggested_value": current}
                ): SelectSelector(
                    SelectSelectorConfig(
                        options=choices,
                        custom_value=True,
                        mode=SelectSelectorMode.DROPDOWN,
                    )
                ),
                vol.Required(
                    OPT_DEDUP, default=options.get(OPT_DEDUP, self._source_dedup())
                ): DEDUP,
                vol.Required(
                    OPT_DEDUP_PATTERN,
                    default=options.get(OPT_DEDUP_PATTERN, DEFAULT_DEDUP_PATTERN),
                ): DEDUP,
                vol.Required(OPT_TUNERS, default=options.get(OPT_TUNERS, 0)): _number(
                    0, 16, 1
                ),
            }
        )
        return self.async_show_form(
            step_id="recordings", data_schema=schema, errors=errors
        )

    def _source_dedup(self) -> str:
        """Default of setups that kept it on the Tvheadend source."""
        for subentry in self.config_entry.subentries.values():
            value = subentry.data.get(CONF_DEDUP)
            if subentry.subentry_type == SOURCE_TVHEADEND and value in DEDUP_MODES:
                return str(value)
        return DEFAULT_DEDUP

    async def async_step_general(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """General settings."""
        options = self.config_entry.options
        if user_input is not None:
            return self.async_create_entry(
                data={
                    **options,
                    OPT_DAYS_AHEAD: int(user_input[OPT_DAYS_AHEAD]),
                    OPT_REMINDER_LEAD: int(user_input[OPT_REMINDER_LEAD]),
                    OPT_RULES_ADMIN_ONLY: user_input[OPT_RULES_ADMIN_ONLY],
                }
            )
        schema = vol.Schema(
            {
                vol.Required(
                    OPT_DAYS_AHEAD,
                    default=options.get(OPT_DAYS_AHEAD, DEFAULT_DAYS_AHEAD),
                ): _number(1, 14, 1, "d"),
                vol.Required(
                    OPT_REMINDER_LEAD,
                    default=options.get(OPT_REMINDER_LEAD, DEFAULT_REMINDER_LEAD),
                ): _number(0, 120, 1, "min"),
                vol.Required(
                    OPT_RULES_ADMIN_ONLY,
                    default=options.get(OPT_RULES_ADMIN_ONLY, False),
                ): BOOL,
            }
        )
        return self.async_show_form(step_id="general", data_schema=schema)
