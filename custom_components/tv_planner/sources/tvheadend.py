"""Tvheadend source: channels, EPG and the recorder (DVR)."""

from __future__ import annotations

import asyncio
from dataclasses import dataclass, field
import json
import logging
import time
from typing import Any

import aiohttp
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from ..const import (
    CONF_DEDUP,
    CONF_DVR_PROFILE,
    CONF_HOST,
    CONF_PASSWORD,
    CONF_TAG,
    CONF_USE_DVR,
    CONF_USE_EPG,
    CONF_USERNAME,
    CONF_VERIFY_SSL,
    DEDUP_MODES,
    DEFAULT_DEDUP,
    DEFAULT_REFRESH_HOURS_TVH,
    DEFAULT_TAG,
    MAX_DESCRIPTION,
    SOURCE_TVHEADEND,
)
from ..models import Programme, SourceChannel, SourceData
from . import EpgSource, SourceError
from .dvbsi import genre_names

_LOGGER = logging.getLogger(__name__)


@dataclass(slots=True)
class TunerInfo:
    """What the recorder can receive at the same time."""

    tuners: int | None = None
    # Tvheadend channel uuid -> transponder (mux) that carries it.
    channel_mux: dict[str, str] = field(default_factory=dict)
    # What Tvheadend answered, as counts for the diagnostics.
    inputs: dict[str, int] = field(default_factory=dict)
    services: int = 0
    denied: bool = False


def count_tuners(entries: list[dict[str, Any]]) -> int:
    """Enabled tuners with a network (from idnode/load of mpegts_input)."""
    count = 0
    for entry in entries:
        # The IPTV input is no tuner; it has no fixed limit.
        if "iptv" in str(entry.get("class") or "").lower():
            continue
        params = {
            p.get("id"): p.get("value")
            for p in entry.get("params") or []
            if isinstance(p, dict)
        }
        if not params.get("enabled"):
            continue
        if "networks" in params and not params["networks"]:
            continue
        count += 1
    return count


TIMEOUT = aiohttp.ClientTimeout(total=60, sock_connect=15)
PAGE = 2000
MAX_EVENTS = 200_000

_LANG3 = {
    "cs": "cze",
    "da": "dan",
    "de": "ger",
    "en": "eng",
    "es": "spa",
    "fi": "fin",
    "fr": "fre",
    "hu": "hun",
    "it": "ita",
    "nb": "nor",
    "nl": "dut",
    "pl": "pol",
    "pt": "por",
    "sv": "swe",
}


class SourceAuthError(SourceError):
    """Credentials were rejected."""


# Long poll of the web interface; its first answer says who is logged in.
_WHOAMI = "comet/poll"
_UNREACHABLE = object()


class TvheadendSource(EpgSource):
    """Tvheadend server via its JSON API."""

    kind = SOURCE_TVHEADEND
    default_refresh_hours = DEFAULT_REFRESH_HOURS_TVH
    supports_dvr = True

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        """Initialize."""
        super().__init__(*args, **kwargs)
        self._digest: aiohttp.DigestAuthMiddleware | None = None
        self._basic = False
        self._login_checked = False
        self._login_lock = asyncio.Lock()
        # How Tvheadend sees this connection: "user", "anonymous" (it never
        # asked for the configured credentials), "no_acl" or None (unknown).
        self.login: str | None = None
        self.login_admin: bool | None = None
        # Tvheadend served this connection anonymously without asking.
        self.anonymous_access = False

    @property
    def base_url(self) -> str:
        """Server URL without trailing slash."""
        host = str(self.config[CONF_HOST]).strip().rstrip("/")
        if "://" not in host:
            host = f"http://{host}"
        if host.count(":") < 2:
            host = f"{host}:9981"
        return host

    @property
    def dvr_enabled(self) -> bool:
        """Return True if recordings may be managed on this server."""
        return bool(self.config.get(CONF_USE_DVR, True))

    @property
    def tag(self) -> str:
        """Comment prefix that marks timers created by this integration."""
        return str(self.config.get(CONF_TAG) or DEFAULT_TAG)

    async def _request(
        self,
        path: str,
        params: dict[str, Any] | None = None,
        data: dict[str, Any] | None = None,
    ) -> Any:
        """Call the API and return decoded JSON."""
        session = async_get_clientsession(
            self.hass, verify_ssl=bool(self.config.get(CONF_VERIFY_SSL, True))
        )
        user = self.config.get(CONF_USERNAME) or ""
        password = self.config.get(CONF_PASSWORD) or ""
        if user and self.base_url.startswith("https://"):
            # Encrypted: the credentials may go out with the first request.
            self._basic = True
        elif user and not self._login_checked and path != _WHOAMI:
            await self._async_check_login()
        kwargs: dict[str, Any] = {"params": params, "timeout": TIMEOUT}
        if data is not None:
            kwargs["data"] = data
        # The digest middleware sends no credentials before the server asks, so
        # the password only goes out in clear text if the server wants Basic.
        if user and self._basic:
            kwargs["auth"] = aiohttp.BasicAuth(user, password)
        elif user:
            if self._digest is None:
                self._digest = aiohttp.DigestAuthMiddleware(user, password)
            kwargs["middlewares"] = (self._digest,)
        method = "POST" if data is not None else "GET"
        url = f"{self.base_url}/{path}"
        try:
            async with session.request(method, url, **kwargs) as response:
                if response.status == 401 and user and not self._basic:
                    challenge = response.headers.get("WWW-Authenticate", "")
                    if challenge.lower().startswith("basic"):
                        self._basic = True
                        return await self._request(path, params, data)
                if response.status in (401, 403):
                    raise SourceAuthError("Access denied by Tvheadend")
                if response.status != 200:
                    raise SourceError(f"Tvheadend answered HTTP {response.status}")
                text = await response.text(errors="replace")
        except (TimeoutError, aiohttp.ClientError) as err:
            raise SourceError(f"Cannot reach Tvheadend: {err}") from err
        try:
            return json.loads(text, strict=False) if text.strip() else {}
        except ValueError as err:
            raise SourceError("Tvheadend sent invalid JSON") from err

    @property
    def cleartext_login(self) -> bool:
        """Return True if the password goes out unencrypted (Basic over HTTP)."""
        return self._basic and not self.base_url.startswith("https://")

    async def _async_check_login(self) -> None:
        """Find out whether Tvheadend uses the configured account.

        Digest sends no credentials until Tvheadend asks. With an anonymous
        access entry it may never ask and answer with fewer rights instead,
        so lists would stay empty without an error. Then the credentials are
        sent as Basic auth, and a repair notice says that they go out in clear
        text.
        """
        async with self._login_lock:
            if self._login_checked:
                return
            info = await self._async_whoami()
            if info is _UNREACHABLE:
                return  # try again with the next request
            self._login_checked = True
            if info is None:
                return  # unknown, e.g. the account may not use the web interface
            if "username" not in info:
                self.login = "no_acl"
            elif info["username"]:
                self.login = "user"
            else:
                self.login = "anonymous"
                self.anonymous_access = True
                self._basic = True
                info = await self._async_whoami()
                if isinstance(info, dict) and info.get("username"):
                    self.login = "user"
            if isinstance(info, dict):
                self.login_admin = bool(info.get("admin"))

    async def _async_whoami(self) -> Any:
        """Access info of this connection (what the web interface gets)."""
        try:
            result = await self._request(_WHOAMI, {"immediate": 1})
        except SourceError as err:
            if isinstance(err.__cause__, (TimeoutError, aiohttp.ClientError)):
                return _UNREACHABLE
            return None
        for message in result.get("messages", []) if isinstance(result, dict) else []:
            if isinstance(message, dict) and (
                message.get("notificationClass") == "accessUpdate"
            ):
                return message
        return None

    async def async_server_info(self) -> dict[str, Any]:
        """Return server information (version)."""
        return await self._request("api/serverinfo")

    async def async_fetch(
        self, earliest: int, latest: int, wanted: set[str] | None
    ) -> SourceData:
        """Load channels and (optionally) EPG events."""
        data = SourceData(fetched_at=time.time())
        result = await self._request("api/channel/grid", {"limit": 10000})
        for entry in result.get("entries", []):
            if not entry.get("enabled", True) or not entry.get("uuid"):
                continue
            uuid = entry["uuid"]
            number = entry.get("number")
            data.channels[uuid] = SourceChannel(
                ref=uuid,
                name=str(entry.get("name") or uuid),
                logo=self._logo(entry.get("icon_public_url")),
                number=str(number) if number not in (None, "", 0) else None,
            )
        if not self.config.get(CONF_USE_EPG, True) or wanted == set():
            return data

        selected = [
            c
            for c in data.channels.values()
            if wanted is None or wanted.intersection(c.match_keys())
        ]
        if wanted is None:
            events = await self._events_all()
        else:
            semaphore = asyncio.Semaphore(4)

            async def load(uuid: str) -> list[dict[str, Any]]:
                async with semaphore:
                    return await self._events({"channel": uuid})

            chunks = await asyncio.gather(*(load(c.ref) for c in selected))
            events = [e for chunk in chunks for e in chunk]
        for event in events:
            programme = self._programme(event, earliest, latest)
            if programme is not None:
                data.programmes.setdefault(event["channelUuid"], []).append(programme)
        for items in data.programmes.values():
            items.sort(key=lambda p: p.start)
        return data

    async def _events(self, params: dict[str, Any]) -> list[dict[str, Any]]:
        out: list[dict[str, Any]] = []
        start = 0
        while start < MAX_EVENTS:
            result = await self._request(
                "api/epg/events/grid", {**params, "start": start, "limit": PAGE}
            )
            entries = result.get("entries", [])
            out.extend(entries)
            total = int(result.get("totalCount", result.get("total", 0)) or 0)
            start += PAGE
            if not entries or len(entries) < PAGE or (total and start >= total):
                break
        return out

    async def _events_all(self) -> list[dict[str, Any]]:
        return await self._events({})

    def _programme(
        self, event: dict[str, Any], earliest: int, latest: int
    ) -> Programme | None:
        try:
            start = int(event["start"])
            stop = int(event["stop"])
        except (KeyError, TypeError, ValueError):
            return None
        if stop <= earliest or start >= latest or not event.get("channelUuid"):
            return None
        title = (event.get("title") or "").strip()
        if not title:
            return None
        subtitle = (event.get("subtitle") or "").strip() or None
        description = (event.get("description") or event.get("summary") or "").strip()
        if subtitle and description == subtitle:
            description = (event.get("summary") or "").strip()
        if len(description) > MAX_DESCRIPTION:
            description = description[: MAX_DESCRIPTION - 1] + "…"
        image = event.get("image") or None
        if image and not str(image).startswith(("http://", "https://")):
            image = None
        return Programme(
            start=start,
            stop=stop,
            title=title,
            subtitle=subtitle,
            description=description or None,
            categories=genre_names(event.get("genre") or []),
            episode=(event.get("episodeOnscreen") or "").strip() or None,
            image=image,
            event_id=event.get("eventId"),
        )

    def _logo(self, value: Any) -> str | None:
        if not value:
            return None
        value = str(value)
        if value.startswith(("http://", "https://")):
            return value
        if self.config.get(CONF_USERNAME):
            # Needs credentials, the browser cannot load it.
            return None
        return f"{self.base_url}/{value.lstrip('/')}"

    # ---------------------------------------------------------------- DVR

    def _lang(self) -> str:
        return _LANG3.get(self.hass.config.language[:2], "eng")

    def comment(self, rule_id: str) -> str:
        """Comment stored on timers so they can be recognised later."""
        return f"{self.tag}:{rule_id}"

    async def async_dvr_profiles(self) -> list[tuple[str, str]]:
        """Return (uuid, name) of the recording profiles."""
        result = await self._request("api/dvr/config/grid", {"limit": 100})
        return [
            (e["uuid"], e.get("name") or "(Default profile)")
            for e in result.get("entries", [])
            if e.get("uuid")
        ]

    @property
    def dedup(self) -> str:
        """Default duplicate handling for new series rules."""
        value = self.config.get(CONF_DEDUP, DEFAULT_DEDUP)
        return value if value in DEDUP_MODES else DEFAULT_DEDUP

    async def async_create_autorec(
        self,
        title_regex: str,
        channel_uuid: str | None,
        rule_id: str,
        dedup: str | None = None,
        name: str | None = None,
    ) -> str:
        """Create a series (autorec) rule, return its uuid."""
        conf: dict[str, Any] = {
            "enabled": True,
            "title": title_regex,
            "fulltext": False,
            "comment": self.comment(rule_id),
            "name": (name or title_regex.strip("^$").replace("\\", ""))[:60],
            "record": DEDUP_MODES[dedup or self.dedup],
        }
        if channel_uuid:
            conf["channel"] = channel_uuid
        if profile := self.config.get(CONF_DVR_PROFILE):
            conf["config_name"] = profile
        result = await self._request(
            "api/dvr/autorec/create", data={"conf": json.dumps(conf)}
        )
        return _first_uuid(result)

    async def async_create_by_event(self, event_id: int, rule_id: str) -> str:
        """Schedule one recording for an EPG event."""
        data: dict[str, Any] = {
            "event_id": event_id,
            # Tvheadend rejects the call without this field; empty means the
            # default profile.
            "config_uuid": self.config.get(CONF_DVR_PROFILE) or "",
            "comment": self.comment(rule_id),
        }
        result = await self._request("api/dvr/entry/create_by_event", data=data)
        return _first_uuid(result)

    async def async_create_timer(
        self,
        channel_uuid: str,
        start: int,
        stop: int,
        title: str,
        rule_id: str,
    ) -> str:
        """Schedule a recording by time (when no EPG event id is known)."""
        conf: dict[str, Any] = {
            "enabled": True,
            "start": start,
            "stop": stop,
            "channel": channel_uuid,
            "title": {self._lang(): title},
            "comment": self.comment(rule_id),
        }
        if profile := self.config.get(CONF_DVR_PROFILE):
            conf["config_name"] = profile
        result = await self._request(
            "api/dvr/entry/create", data={"conf": json.dumps(conf)}
        )
        return _first_uuid(result)

    async def async_set_autorec_dedup(self, uuid: str, dedup: str) -> None:
        """Change the duplicate handling of a series rule."""
        await self._request(
            "api/idnode/save",
            data={"node": json.dumps({"uuid": uuid, "record": DEDUP_MODES[dedup]})},
        )

    async def async_dvr_profile(self) -> dict[str, Any] | None:
        """The recording profile in use, with its retention settings."""
        result = await self._request("api/dvr/config/grid", {"limit": 100})
        entries = [e for e in result.get("entries", []) if e.get("uuid")]
        wanted = self.config.get(CONF_DVR_PROFILE)
        profile = next((e for e in entries if e["uuid"] == wanted), None) or next(
            (e for e in entries if not e.get("name")), None
        )
        if profile is None:
            return None
        return {
            "uuid": profile["uuid"],
            "name": profile.get("name") or "",
            "retention": _int_or_none(profile.get("retention-days")),
            "removal": _int_or_none(profile.get("removal-days")),
        }

    async def async_cancel(self, uuid: str) -> None:
        """Cancel a timer; never deletes a recorded file."""
        await self._request("api/dvr/entry/cancel", data={"uuid": json.dumps([uuid])})

    async def async_delete_autorec(self, uuid: str) -> None:
        """Delete a series rule.

        Not for recordings: Tvheadend would delete their files as well.
        """
        await self._request("api/idnode/delete", data={"uuid": json.dumps([uuid])})

    async def async_stop(self, uuid: str) -> None:
        """Stop a running recording (the part recorded so far is kept)."""
        await self._request("api/dvr/entry/stop", data={"uuid": json.dumps([uuid])})

    async def async_tuner_info(self) -> TunerInfo:
        """Count the tuners and find the transponder of each channel.

        Both need an admin account on Tvheadend; without one the info stays
        empty and every channel counts as its own transponder.
        """
        info = TunerInfo()
        try:
            inputs = await self._request(
                "api/idnode/load", {"class": "mpegts_input", "enum": 0}
            )
        except SourceAuthError:
            info.denied = True
            return info
        entries = inputs.get("entries") or []
        for entry in entries:
            kind = str(entry.get("class") or "?")
            info.inputs[kind] = info.inputs.get(kind, 0) + 1
        info.tuners = count_tuners(entries) or None
        try:
            services = await self._request(
                "api/mpegts/service/grid", {"limit": 100000, "hidemode": "none"}
            )
        except SourceAuthError:
            info.denied = True
            return info
        info.services = len(services.get("entries") or [])
        mux_of: dict[str, str] = {}
        for service in services.get("entries") or []:
            mux = service.get("multiplex_uuid") or (
                f"{service.get('network')}/{service['multiplex']}"
                if service.get("multiplex")
                else None
            )
            if service.get("uuid") and mux:
                mux_of[service["uuid"]] = str(mux)
        if not mux_of:
            return info
        channels = await self._request("api/channel/grid", {"limit": 10000})
        for channel in channels.get("entries") or []:
            refs = channel.get("services") or []
            if isinstance(refs, str):
                refs = [refs]
            muxes = [mux_of[ref] for ref in refs if ref in mux_of]
            if channel.get("uuid") and muxes:
                info.channel_mux[channel["uuid"]] = muxes[0]
        return info

    async def async_upcoming(self) -> list[dict[str, Any]]:
        """Return scheduled and running recordings (without skipped repeats)."""
        result = await self._request(
            "api/dvr/entry/grid_upcoming",
            {"limit": 2000, "sort": "start", "duplicates": 0},
        )
        out = []
        for entry in result.get("entries", []):
            try:
                start = int(entry.get("start_real") or entry["start"])
                stop = int(entry.get("stop_real") or entry["stop"])
            except (KeyError, TypeError, ValueError):
                continue
            status = str(entry.get("sched_status") or "scheduled")
            out.append(
                {
                    "uuid": entry.get("uuid"),
                    "channel": entry.get("channel"),
                    "channel_name": entry.get("channelname"),
                    "start": start,
                    "stop": stop,
                    "title": entry.get("disp_title") or "",
                    "subtitle": entry.get("disp_subtitle") or None,
                    "status": "recording"
                    if status.startswith("recording")
                    else "scheduled",
                    "autorec": entry.get("autorec") or None,
                    "enabled": entry.get("enabled", True) is not False,
                    "comment": entry.get("comment") or "",
                    "event_id": entry.get("broadcast") or None,
                }
            )
        return out

    async def async_recorded(self) -> list[dict[str, Any]]:
        """Return the log of finished recordings, also those whose file moved.

        Files that a script moved elsewhere count as "removed" for Tvheadend,
        but their entry still describes the programme.
        """
        out: list[dict[str, Any]] = []
        for grid, failed in (
            ("grid_finished", False),
            ("grid_removed", False),
            ("grid_failed", True),
        ):
            result = await self._request(
                f"api/dvr/entry/{grid}", {"limit": 5000, "sort": "start", "dir": "DESC"}
            )
            for entry in result.get("entries", []):
                if (item := _recorded(entry, failed)) is not None:
                    out.append(item)
        return out

    async def async_autorecs(self) -> list[dict[str, Any]]:
        """Return the series rules on the server."""
        result = await self._request("api/dvr/autorec/grid", {"limit": 2000})
        return [
            {
                "uuid": e.get("uuid"),
                "title": e.get("title") or "",
                "channel": e.get("channel") or None,
                "comment": e.get("comment") or "",
                "enabled": bool(e.get("enabled", True)),
                "record": _int_or_none(e.get("record")),
            }
            for e in result.get("entries", [])
        ]


def _recorded(entry: dict[str, Any], failed: bool) -> dict[str, Any] | None:
    """One entry of the recording log, reduced to what the cards need."""
    try:
        start = int(entry.get("start_real") or entry["start"])
        stop = int(entry.get("stop_real") or entry["stop"])
    except (KeyError, TypeError, ValueError):
        return None
    filename = str(entry.get("filename") or "")
    # Only the file's own name is kept: the server's folders are not needed.
    base = filename.replace("\\", "/").rsplit("/", 1)[-1]
    if "." in base:
        base = base.rsplit(".", 1)[0]
    image = entry.get("image") or entry.get("fanart_image") or ""
    if not str(image).startswith(("http://", "https://")):
        image = None
    genre = [g for g in (entry.get("genre") or []) if isinstance(g, int)]
    watched = _int_or_none(entry.get("watched")) or 0
    return {
        "uuid": entry.get("uuid"),
        "basename": base,
        "title": entry.get("disp_title") or "",
        "subtitle": entry.get("disp_subtitle") or None,
        "description": entry.get("disp_description")
        or entry.get("disp_extratext")
        or None,
        "episode": entry.get("episode_disp") or None,
        "channel": entry.get("channel") or None,
        "channel_name": entry.get("channelname") or None,
        "start": start,
        "stop": stop,
        "image": image,
        "genre": genre,
        "year": _int_or_none(entry.get("copyright_year")) or None,
        "autorec": entry.get("autorec") or None,
        "autorec_caption": entry.get("autorec_caption") or None,
        "comment": entry.get("comment") or "",
        "watched": watched > 0 or (_int_or_none(entry.get("playcount")) or 0) > 0,
        "failed": failed,
        "status": entry.get("status") or None,
    }


def _int_or_none(value: Any) -> int | None:
    try:
        return int(value)
    except (TypeError, ValueError):
        return None


def _first_uuid(result: Any) -> str:
    uuid = result.get("uuid") if isinstance(result, dict) else None
    if isinstance(uuid, list):
        uuid = uuid[0] if uuid else None
    if not uuid:
        raise SourceError("Tvheadend did not confirm the recording")
    return str(uuid)
