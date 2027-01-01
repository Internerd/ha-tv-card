"""Central object: sources, merged EPG, rules, recorder and events."""

from __future__ import annotations

import asyncio
from bisect import bisect_left, bisect_right
from collections.abc import Callable, Iterable
from datetime import timedelta
import logging
import time
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError, Unauthorized
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.event import async_track_time_interval
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .conflicts import Conflict, find_conflicts
from .const import (
    CH_ALIASES,
    CH_LOGO,
    CH_NAME,
    CH_NUMBER,
    CH_OFFSET,
    DEDUP_MODES,
    DEFAULT_DAYS_AHEAD,
    DEFAULT_DEDUP,
    DEFAULT_DEDUP_PATTERN,
    DEFAULT_REMINDER_LEAD,
    DOMAIN,
    EVENT_TYPE_FAVORITE,
    EVENT_TYPE_REMINDER,
    KEEP_PAST_HOURS,
    LIBRARY_TTL,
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
    RULE_FAVORITE,
    RULE_ONCE,
    RULE_REMINDER,
    RULE_SERIES,
    RULE_TYPES,
    SORT_NAME,
    SORT_NUMBER,
    STORAGE_KEY_CACHE,
    STORAGE_KEY_EVENTS,
    STORAGE_KEY_LIBRARY,
    STORAGE_KEY_RULES,
    STORAGE_VERSION,
    TVH_RETENTION_FOREVER,
    TVH_RETENTION_ON_REMOVE,
)
from .library import LibraryError, async_scan, match_files, parse_name
from .models import (
    Channel,
    Programme,
    SourceData,
    display_name,
    normalize_name,
    programme_id,
)
from .rules import (
    MIN_PATTERN_CHARS,
    Rule,
    pattern_from_regex,
    pattern_text,
    tvheadend_regex,
)
from .sources import EpgSource, SourceError, create_source
from .sources.satip import SatIpSource
from .sources.tvheadend import TunerInfo, TvheadendSource

_LOGGER = logging.getLogger(__name__)

TICK = timedelta(seconds=30)
DVR_POLL_SECONDS = 60
PROFILE_CHECK_SECONDS = 6 * 3600
TUNER_CHECK_SECONDS = 6 * 3600
DEFAULT_CHANNEL_LIMIT = 40
UNSELECTED_DAYS = 2
OVERLAP_TOLERANCE = 120

type TvPlannerConfigEntry = ConfigEntry[TvPlannerHub]
type Listener = Callable[[set[str]], None]


class TvPlannerHub:
    """Owns all state of the integration."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry) -> None:
        """Initialize."""
        self.hass = hass
        self.entry = entry
        self.sources: dict[str, EpgSource] = {}
        self.rules: dict[str, Rule] = {}
        self.all_channels: dict[str, Channel] = {}
        self.channels: list[Channel] = []
        self.programmes: dict[str, list[Programme]] = {}
        self._starts: dict[str, list[int]] = {}
        self.dvr_entries: list[dict[str, Any]] = []
        self.dvr_error: str | None = None
        self._dvr_poll = 0.0
        self._dvr_signature: Any = None
        # Bumped on every rebuild; waiting single recordings search again.
        self._guide_version = 0
        self._waiting_checked = -1
        self._profile_check = 0.0
        self._listeners: set[Listener] = set()
        self._fired: dict[str, float] = {}
        self._tasks: set[asyncio.Task[Any]] = set()
        self._unsub: list[CALLBACK_TYPE] = []
        self._rules_store: Store[dict[str, Any]] = Store(
            hass, STORAGE_VERSION, STORAGE_KEY_RULES
        )
        self._cache_store: Store[dict[str, Any]] = Store(
            hass, STORAGE_VERSION, STORAGE_KEY_CACHE, private=True
        )
        self._cache: dict[str, Any] = {}
        self._library_store: Store[dict[str, Any]] = Store(
            hass, STORAGE_VERSION, STORAGE_KEY_LIBRARY
        )
        # Reminders and favorites already announced, kept across reloads and
        # restarts so that an event never fires twice.
        self._events_store: Store[dict[str, Any]] = Store(
            hass, STORAGE_VERSION, STORAGE_KEY_EVENTS
        )
        # Seen/unseen marks set in Home Assistant, by file key.
        self.watched: dict[str, bool] = {}
        self._library: dict[str, Any] | None = None
        self._library_time = 0.0
        self._library_lock = asyncio.Lock()
        self._last_cleanup = 0.0
        self.event_callback: Callable[[str, dict[str, Any]], None] | None = None
        self.conflict_callback: Callable[[dict[str, Any]], None] | None = None
        # Recordings that need more tuners than the recorder has.
        self.conflicts: list[Conflict] = []
        self.tuner_info: TunerInfo | None = None
        self._tuner_check = 0.0
        # Conflicts already reported (None until tuners are known).
        self._conflict_keys: set[str] | None = None

    # ------------------------------------------------------------ set-up

    @property
    def options(self) -> dict[str, Any]:
        """Entry options."""
        return dict(self.entry.options)

    @property
    def days_ahead(self) -> int:
        """Days of programme data to keep."""
        return int(self.options.get(OPT_DAYS_AHEAD, DEFAULT_DAYS_AHEAD))

    @property
    def reminder_lead(self) -> int:
        """Minutes before the start a reminder fires."""
        return int(self.options.get(OPT_REMINDER_LEAD, DEFAULT_REMINDER_LEAD))

    @property
    def library_uri(self) -> str | None:
        """Media source folder with the finished recordings, if configured."""
        return self.options.get(OPT_LIBRARY) or None

    def default_dedup(self, title: str) -> str:
        """Duplicate handling for a new series rule with this title."""
        if "*" in title:
            value = self.options.get(OPT_DEDUP_PATTERN, DEFAULT_DEDUP_PATTERN)
        else:
            # Older setups keep the default on the Tvheadend source.
            fallback = self.dvr.dedup if self.dvr is not None else DEFAULT_DEDUP
            value = self.options.get(OPT_DEDUP, fallback)
        return value if value in DEDUP_MODES else DEFAULT_DEDUP

    @property
    def dvr(self) -> TvheadendSource | None:
        """The Tvheadend source used for recordings, if any."""
        candidates = [
            s
            for s in self.sources.values()
            if isinstance(s, TvheadendSource) and s.dvr_enabled
        ]
        return min(candidates, key=lambda s: s.priority) if candidates else None

    async def async_setup(self) -> None:
        """Load stored data, create sources and start the schedule."""
        stored = await self._rules_store.async_load() or {}
        for raw in stored.get("rules", []):
            try:
                rule = Rule.from_dict(raw)
            except (TypeError, ValueError):
                continue
            self.rules[rule.id] = rule
        self._cache = await self._cache_store.async_load() or {}
        library = await self._library_store.async_load() or {}
        self.watched = {
            str(k): bool(v) for k, v in (library.get("watched") or {}).items()
        }
        events = await self._events_store.async_load() or {}
        since = time.time() - 86400
        for key, fired in (events.get("fired") or {}).items():
            try:
                if float(fired) > since:
                    self._fired[str(key)] = float(fired)
            except (TypeError, ValueError):
                continue

        for subentry in self.entry.subentries.values():
            try:
                source = create_source(
                    self.hass,
                    subentry.subentry_id,
                    subentry.subentry_type,
                    subentry.title,
                    subentry.data,
                )
            except SourceError as err:
                _LOGGER.error("Cannot set up source %s: %s", subentry.title, err)
                continue
            if isinstance(source, SatIpSource):
                source.is_recording = self.dvr_busy
            cached = self._cache.get(subentry.subentry_id)
            if cached and cached.get("config") == _fingerprint(subentry.data):
                try:
                    source.data = SourceData.from_dict(cached["data"])
                    source.last_success = source.data.fetched_at
                except (KeyError, TypeError, ValueError, IndexError):
                    source.data = None
                if source.data and cached.get("selection") != self._selection():
                    # Channel selection changed: load programmes again soon.
                    source.data.fetched_at = 0
            self.sources[subentry.subentry_id] = source
        # Drop caches of removed sources.
        self._cache = {k: v for k, v in self._cache.items() if k in self.sources}
        self._trim_all()
        self.rebuild()
        self._unsub.append(async_track_time_interval(self.hass, self._tick, TICK))

    @callback
    def async_start(self) -> None:
        """Run the first tick (called once Home Assistant is running)."""
        self._tick()

    async def async_shutdown(self) -> None:
        """Stop everything."""
        self._notify("reload")
        for source in self.sources.values():
            ir.async_delete_issue(self.hass, DOMAIN, _retention_issue_id(source.id))
            ir.async_delete_issue(self.hass, DOMAIN, _login_issue_id(source.id))
        self._listeners.clear()
        for unsub in self._unsub:
            unsub()
        self._unsub.clear()
        for source in self.sources.values():
            if isinstance(source, SatIpSource):
                source.cancel()
        for task in list(self._tasks):
            task.cancel()
        if self._tasks:
            await asyncio.gather(*self._tasks, return_exceptions=True)
        for source in self.sources.values():
            await source.async_shutdown()
        # Written now, not after the save delay: a reload (e.g. after saving
        # the options) reads the stores at once.
        await self._cache_store.async_save(self._cache)
        await self._rules_store.async_save(
            {"rules": [r.as_dict() for r in self.rules.values()]}
        )
        await self._library_store.async_save({"watched": self.watched})
        await self._events_store.async_save({"fired": self._fired})

    # --------------------------------------------------------- listeners

    @callback
    def async_add_listener(self, listener: Listener) -> CALLBACK_TYPE:
        """Register for change notifications ("epg", "rules", "dvr", "status")."""
        self._listeners.add(listener)

        @callback
        def remove() -> None:
            self._listeners.discard(listener)

        return remove

    @callback
    def _notify(self, *what: str) -> None:
        for listener in list(self._listeners):
            try:
                listener(set(what))
            except Exception:
                _LOGGER.exception("Error in TV Planner listener")

    def _spawn(self, coro: Any, name: str) -> None:
        task = self.entry.async_create_background_task(self.hass, coro, name)
        self._tasks.add(task)
        task.add_done_callback(self._tasks.discard)

    # ----------------------------------------------------------- refresh

    def _window(self) -> tuple[int, int]:
        now = int(time.time())
        days = self.days_ahead if self.options.get(OPT_CHANNELS) else UNSELECTED_DAYS
        return now - KEEP_PAST_HOURS * 3600, now + days * 86400

    def _selection(self) -> str:
        """Fingerprint of everything that limits what sources keep."""
        return _fingerprint(
            {
                "channels": self.options.get(OPT_CHANNELS) or [],
                "settings": self.options.get(OPT_CHANNEL_SETTINGS) or {},
                "days": self.days_ahead,
            }
        )

    def wanted_keys(self) -> set[str] | None:
        """Normalized keys of all selected channels (None = all)."""
        selected = self.options.get(OPT_CHANNELS) or []
        if not selected:
            return None
        keys = set(selected)
        settings = self.options.get(OPT_CHANNEL_SETTINGS, {})
        for key in selected:
            for alias in settings.get(key, {}).get(CH_ALIASES, []):
                keys.add(normalize_name(alias))
            channel = self.all_channels.get(key)
            if channel:
                for source_id, ref in channel.members:
                    source = self.sources.get(source_id)
                    if source and source.data and ref in source.data.channels:
                        keys.update(source.data.channels[ref].match_keys())
        return keys

    @callback
    def _tick(self, _now: Any = None) -> None:
        now = time.time()
        for source in self.sources.values():
            if source.is_due(now):
                self._spawn(
                    self._async_refresh_source(source),
                    f"tv_planner refresh {source.title}",
                )
        dvr = self.dvr
        if dvr is not None and now - self._dvr_poll >= DVR_POLL_SECONDS:
            self._dvr_poll = now
            self._spawn(self._async_poll_dvr(dvr), "tv_planner dvr poll")
        self._check_events(now)
        if now - self._last_cleanup >= 3600:
            self._last_cleanup = now
            self._cleanup(now)

    async def async_refresh(self, source_id: str | None = None) -> None:
        """Refresh now (all sources or one)."""
        jobs = []
        for source in self.sources.values():
            if source_id and source.id != source_id:
                continue
            if source.busy:
                continue
            if isinstance(source, SatIpSource) and not source.scan_enabled:
                continue
            jobs.append(self._async_refresh_source(source))
        await asyncio.gather(*jobs)
        dvr = self.dvr
        if dvr is not None:
            await self._async_poll_dvr(dvr)

    async def _async_refresh_source(self, source: EpgSource) -> None:
        if source.busy:
            return
        source.busy = True
        source.last_attempt = time.time()
        self._notify("status")
        earliest, latest = self._window()
        try:
            data = await source.async_fetch(earliest, latest, self.wanted_keys())
        except SourceError as err:
            if source.last_error != str(err):
                _LOGGER.warning("Update of %s failed: %s", source.title, err)
            source.last_error = str(err)
        except Exception as err:
            _LOGGER.exception("Unexpected error updating %s", source.title)
            source.last_error = f"Unexpected error: {type(err).__name__}"
        else:
            data.trim(earliest, latest)
            source.data = data
            source.last_success = time.time()
            source.last_error = None
            subentry = self.entry.subentries.get(source.id)
            self._cache[source.id] = {
                "config": _fingerprint(subentry.data if subentry else {}),
                "selection": self._selection(),
                "data": data.as_dict(),
            }
            self._cache_store.async_delay_save(lambda: self._cache, 60)
            self.rebuild()
            self._notify("epg")
        finally:
            source.busy = False
            self._notify("status")
            if isinstance(source, TvheadendSource):
                self._update_login_issue(source)

    @callback
    def _update_login_issue(self, source: TvheadendSource) -> None:
        """Warn when the Tvheadend password goes out unencrypted."""
        issue_id = _login_issue_id(source.id)
        if not source.cleartext_login:
            ir.async_delete_issue(self.hass, DOMAIN, issue_id)
            return
        ir.async_create_issue(
            self.hass,
            DOMAIN,
            issue_id,
            is_fixable=False,
            is_persistent=False,
            severity=ir.IssueSeverity.WARNING,
            translation_key="tvh_anonymous_login"
            if source.anonymous_access
            else "tvh_cleartext_login",
            translation_placeholders={"server": source.title},
        )

    def _trim_all(self) -> None:
        earliest, latest = self._window()
        for source in self.sources.values():
            if source.data:
                source.data.trim(earliest, latest)

    @callback
    def _cleanup(self, now: float) -> None:
        self._trim_all()
        self.rebuild()
        expired = [r.id for r in self.rules.values() if r.expired(now)]
        for rule_id in expired:
            self.rules.pop(rule_id, None)
        if expired:
            self._save_rules()
            self._notify("rules")
        self._fired = {k: v for k, v in self._fired.items() if v > now - 86400}
        self._notify("epg")

    # ----------------------------------------------------------- channels

    @callback
    def rebuild(self) -> None:
        """Merge all sources into channels and programmes."""
        settings: dict[str, dict[str, Any]] = self.options.get(OPT_CHANNEL_SETTINGS, {})
        aliases: dict[str, str] = {}
        for key, item in settings.items():
            for alias in item.get(CH_ALIASES, []):
                aliases.setdefault(normalize_name(alias), key)

        canon: dict[str, Channel] = {}
        exact_name: set[str] = set()
        for source in sorted(self.sources.values(), key=lambda s: s.priority):
            if not source.data:
                continue
            for item in source.data.channels.values():
                keys = item.match_keys()
                if not keys:
                    continue
                target = next((aliases[k] for k in keys if k in aliases), None)
                if target is None:
                    target = next((k for k in keys if k in canon), keys[0])
                channel = canon.get(target)
                if channel is None:
                    channel = canon[target] = Channel(
                        key=target, name=display_name(item.name)
                    )
                if target not in exact_name and keys[0] == target:
                    channel.name = display_name(item.name)
                    exact_name.add(target)
                channel.logo = channel.logo or item.logo
                channel.number = channel.number or item.number
                channel.members.append((source.id, item.ref))

        for key, channel in canon.items():
            item = settings.get(key, {})
            channel.name = item.get(CH_NAME) or channel.name
            channel.logo = item.get(CH_LOGO) or channel.logo
            channel.number = str(item.get(CH_NUMBER) or channel.number or "") or None
            channel.offset = int(item.get(CH_OFFSET) or 0)
        self.all_channels = canon

        selected_keys = self.options.get(OPT_CHANNELS) or []
        if selected_keys:
            channels = [canon[k] for k in selected_keys if k in canon]
        else:
            channels = list(canon.values())[:DEFAULT_CHANNEL_LIMIT]
        sort = self.options.get(OPT_CHANNEL_SORT)
        if sort == SORT_NUMBER:
            channels.sort(key=_number_key)
        elif sort == SORT_NAME:
            channels.sort(key=lambda c: c.name.casefold())
        self.channels = channels

        priority = {s.id: s.priority for s in self.sources.values()}
        programmes: dict[str, list[Programme]] = {}
        for channel in self.channels:
            merged: list[Programme] = []
            for source_id, ref in sorted(
                channel.members, key=lambda m: priority.get(m[0], 99)
            ):
                source = self.sources.get(source_id)
                if not source or not source.data:
                    continue
                items = source.data.programmes.get(ref)
                if items:
                    merged = _fill_gaps(merged, items) if merged else list(items)
            if channel.offset:
                merged = [p.shifted(channel.offset) for p in merged]
            programmes[channel.key] = merged
        self.programmes = programmes
        self._starts = {k: [p.start for p in v] for k, v in programmes.items()}
        self._guide_version += 1

    def channel(self, key: str) -> Channel | None:
        """Return a channel by key (selected or not)."""
        return self.all_channels.get(key)

    def find_channel(self, value: str | None) -> Channel | None:
        """Find a channel by key, name or alias."""
        if not value:
            return None
        if value in self.all_channels:
            return self.all_channels[value]
        key = normalize_name(value)
        if key in self.all_channels:
            return self.all_channels[key]
        for channel in self.all_channels.values():
            if channel.name.lower() == value.lower():
                return channel
        return None

    def tvh_uuid(self, key: str | None) -> str | None:
        """Tvheadend channel uuid of a channel (for the recorder)."""
        dvr = self.dvr
        if dvr is None or not key or key not in self.all_channels:
            return None
        for source_id, ref in self.all_channels[key].members:
            if source_id == dvr.id:
                return ref
        return None

    # -------------------------------------------------------- programmes

    def programmes_between(self, key: str, start: int, end: int) -> list[Programme]:
        """Programmes of a channel overlapping [start, end)."""
        items = self.programmes.get(key, [])
        starts = self._starts.get(key, [])
        lo = max(bisect_left(starts, start) - 1, 0)
        hi = bisect_left(starts, end)
        return [p for p in items[lo:hi] if p.stop > start]

    def programme(self, key: str, start: int) -> Programme | None:
        """Return the programme starting at ``start`` on a channel."""
        starts = self._starts.get(key, [])
        index = bisect_left(starts, start)
        if index < len(starts) and starts[index] == start:
            return self.programmes[key][index]
        return None

    def programme_at(self, key: str, when: int) -> Programme | None:
        """Return the programme running at ``when``."""
        starts = self._starts.get(key, [])
        index = bisect_right(starts, when) - 1
        if index >= 0:
            item = self.programmes[key][index]
            if item.stop > when:
                return item
        return None

    def preview_rule(
        self, title: str, channel: str | None = None, limit: int = 8
    ) -> dict[str, Any]:
        """Upcoming programmes a series or favorite title would match."""
        if channel and channel not in self.all_channels:
            found = self.find_channel(channel)
            channel = found.key if found else channel
        text = pattern_text(title)
        out: dict[str, Any] = {
            "name": text,
            "total": 0,
            "titles": [],
            "items": [],
            "too_short": "*" in title
            and len(text.replace(" ", "")) < MIN_PATTERN_CHARS,
            "dedup": self.default_dedup(title),
        }
        if not text:
            return out
        rule = Rule(type=RULE_SERIES, title=title, channel=channel)
        now = int(time.time())
        found: list[tuple[str, Programme]] = []
        for ch in self.channels:
            if channel and ch.key != channel:
                continue
            found.extend(
                (ch.key, item)
                for item in self.programmes_between(ch.key, now, now + 30 * 86400)
                if rule.matches(ch.key, item.start, item.title)
            )
        found.sort(key=lambda f: f[1].start)
        counts: dict[str, int] = {}
        for _key, item in found:
            counts[item.title] = counts.get(item.title, 0) + 1
        out["total"] = len(found)
        out["titles"] = [
            {"title": t, "count": c}
            for t, c in sorted(counts.items(), key=lambda tc: (-tc[1], tc[0]))[:limit]
        ]
        out["items"] = found[:limit]
        return out

    def next_airing(
        self, title: str, channel: str | None = None
    ) -> tuple[str, Programme] | None:
        """Next airing of a title on a channel the recorder can tune."""
        rule = Rule(type=RULE_SERIES, title=title, channel=channel)
        now = int(time.time())
        best: tuple[str, Programme] | None = None
        for ch in self.channels:
            if (channel and ch.key != channel) or self.tvh_uuid(ch.key) is None:
                continue
            for item in self.programmes_between(ch.key, now, now + 30 * 86400):
                if best is not None and item.start >= best[1].start:
                    break
                if item.start > now and rule.matches(ch.key, item.start, item.title):
                    best = (ch.key, item)
                    break
        return best

    def search(self, query: str, limit: int = 50) -> list[tuple[str, Programme]]:
        """Find upcoming programmes by title/subtitle."""
        needle = query.casefold().strip()
        now = int(time.time())
        found: list[tuple[str, Programme]] = []
        if not needle:
            return found
        for channel in self.channels:
            for item in self.programmes_between(channel.key, now, now + 30 * 86400):
                text = f"{item.title} {item.subtitle or ''}".casefold()
                if needle in text:
                    found.append((channel.key, item))
        found.sort(key=lambda f: f[1].start)
        return found[:limit]

    # ------------------------------------------------------------- flags

    def flags(self, key: str, item: Programme) -> dict[str, Any]:
        """Favorite/recording/reminder state of a programme."""
        out: dict[str, Any] = {}
        for rule in self.rules.values():
            if (
                rule.error
                and rule.type in (RULE_SERIES, RULE_ONCE)
                and not rule.dvr_uuid
            ):
                continue
            if not rule.matches(key, item.start, item.title):
                continue
            if rule.type == RULE_FAVORITE:
                out.setdefault("fav", rule.id)
            elif rule.type == RULE_SERIES:
                out.setdefault("series", rule.id)
            elif rule.type == RULE_ONCE:
                out.setdefault("once", rule.id)
            elif rule.type == RULE_REMINDER:
                out.setdefault("rem", rule.id)
        entry = self.dvr_entry_for(key, item)
        if entry is not None:
            out["rec"] = entry["status"]
            out["dvr"] = entry["uuid"]
        return out

    def dvr_entry_for(self, key: str, item: Programme) -> dict[str, Any] | None:
        """Tvheadend timer covering most of a programme."""
        length = max(item.stop - item.start, 1)
        for entry in self.dvr_entries:
            if entry.get("key") != key:
                continue
            overlap = min(entry["stop"], item.stop) - max(entry["start"], item.start)
            if overlap >= length * 0.5:
                return entry
        return None

    def dvr_busy(self, start: float, end: float) -> bool:
        """True if Tvheadend records (or will record) between start and end."""
        return any(
            e["status"] == "recording" or (e["start"] < end and e["stop"] > start)
            for e in self.dvr_entries
        )

    # ------------------------------------------------------------- rules

    def can_edit_rules(self, is_admin: bool) -> bool:
        """Return True if a user may change favorites/recordings."""
        return is_admin or not self.options.get(OPT_RULES_ADMIN_ONLY, False)

    async def async_check_user(self, user_id: str | None) -> None:
        """Raise Unauthorized if the user may not change rules."""
        if user_id is None or not self.options.get(OPT_RULES_ADMIN_ONLY, False):
            return
        user = await self.hass.auth.async_get_user(user_id)
        if user is None or not user.is_admin:
            raise Unauthorized()

    def _save_rules(self) -> None:
        self._rules_store.async_delay_save(
            lambda: {"rules": [r.as_dict() for r in self.rules.values()]}, 1
        )

    def find_rule(
        self,
        rule_type: str,
        title: str,
        channel: str | None = None,
        start: int | None = None,
    ) -> Rule | None:
        """Return an equal rule if one exists."""
        title = " ".join(title.split()).lower()
        for rule in self.rules.values():
            if (
                rule.type == rule_type
                and rule.title.lower() == title
                and rule.channel == channel
                and (rule.start == start or rule.is_pattern)
            ):
                return rule
        return None

    async def async_add_rule(
        self,
        rule_type: str,
        title: str | None = None,
        channel: str | None = None,
        start: int | None = None,
        dedup: str | None = None,
    ) -> Rule:
        """Add a rule; for recordings also create the timer on Tvheadend."""
        if rule_type not in RULE_TYPES:
            raise HomeAssistantError(f"Unknown rule type {rule_type}")
        if dedup is not None and dedup not in DEDUP_MODES:
            raise HomeAssistantError(f"Unknown duplicate handling {dedup}")
        item: Programme | None = None
        if channel and channel not in self.all_channels:
            found = self.find_channel(channel)
            if found is None:
                raise HomeAssistantError(f"Unknown channel {channel}")
            channel = found.key
        if rule_type == RULE_REMINDER or (rule_type == RULE_ONCE and start is not None):
            if not channel or start is None:
                raise HomeAssistantError("Channel and start time are required")
            item = self.programme(channel, start) or self.programme_at(channel, start)
            if item is None:
                raise HomeAssistantError("No programme found at that time")
            start = item.start
            title = title or item.title
        if not title or not title.strip("* "):
            raise HomeAssistantError("A title is required")
        if (
            rule_type in (RULE_SERIES, RULE_ONCE)
            and "*" in title
            and len(pattern_text(title).replace(" ", "")) < MIN_PATTERN_CHARS
        ):
            raise HomeAssistantError(
                f"A title pattern needs at least {MIN_PATTERN_CHARS} letters"
            )
        if rule_type in (RULE_SERIES, RULE_ONCE) and self.dvr is None:
            raise HomeAssistantError("No Tvheadend server with recordings configured")
        # A single recording by title: the next airing, or wait for one.
        if rule_type == RULE_ONCE and item is None:
            found = self.next_airing(title, channel)
            if found is not None:
                channel, item = found
                start = item.start

        if existing := self.find_rule(rule_type, title, channel, start):
            return existing
        rule = Rule(
            type=rule_type,
            title=title,
            channel=channel,
            start=start,
            stop=item.stop if item else None,
        )
        if rule_type == RULE_SERIES and self.dvr is not None:
            rule.dedup = dedup or self.default_dedup(title)
        if rule_type == RULE_SERIES or (rule_type == RULE_ONCE and item is not None):
            await self._async_create_timer(rule, item)
        self.rules[rule.id] = rule
        self._save_rules()
        self._notify("rules")
        if rule_type in (RULE_SERIES, RULE_ONCE):
            self._dvr_poll = 0
            dvr = self.dvr
            if dvr is not None:
                self._spawn(self._async_poll_dvr(dvr), "tv_planner dvr poll")
        return rule

    async def _async_create_timer(self, rule: Rule, item: Programme | None) -> None:
        dvr = self.dvr
        assert dvr is not None
        rule.dvr_source = dvr.id
        try:
            if rule.type == RULE_SERIES:
                rule.dvr_uuid = await dvr.async_create_autorec(
                    tvheadend_regex(rule.title),
                    self.tvh_uuid(rule.channel),
                    rule.id,
                    rule.dedup,
                    # "Tatort*" becomes the series "Tatort" on the recorder.
                    name=pattern_text(rule.title),
                )
            else:
                assert item is not None and rule.channel is not None
                event_id = item.event_id or self._tvh_event_id(rule.channel, item)
                if event_id:
                    rule.dvr_uuid = await dvr.async_create_by_event(event_id, rule.id)
                else:
                    uuid = self.tvh_uuid(rule.channel)
                    if uuid is None:
                        raise HomeAssistantError(
                            "This channel is not available on the Tvheadend server"
                        )
                    rule.dvr_uuid = await dvr.async_create_timer(
                        uuid, item.start, item.stop, item.title, rule.id
                    )
        except SourceError as err:
            raise HomeAssistantError(f"Tvheadend: {err}") from err
        rule.error = None

    def _tvh_event_id(self, key: str, item: Programme) -> int | None:
        """Look up the Tvheadend EPG event for a programme from another source."""
        dvr = self.dvr
        uuid = self.tvh_uuid(key)
        if dvr is None or uuid is None or dvr.data is None:
            return None
        for candidate in dvr.data.programmes.get(uuid, []):
            if (
                candidate.event_id
                and abs(candidate.start - item.start) <= 15 * 60
                and candidate.title.lower() == item.title.lower()
            ):
                return candidate.event_id
        return None

    async def async_set_dedup(self, rule_id: str, dedup: str) -> Rule:
        """Change how a series recording treats repeats."""
        rule = self.rules.get(rule_id)
        if rule is None or rule.type != RULE_SERIES:
            raise HomeAssistantError("Unknown series recording")
        if dedup not in DEDUP_MODES:
            raise HomeAssistantError(f"Unknown duplicate handling {dedup}")
        dvr = self.dvr
        if rule.dvr_uuid and dvr is not None:
            try:
                await dvr.async_set_autorec_dedup(rule.dvr_uuid, dedup)
            except SourceError as err:
                raise HomeAssistantError(f"Tvheadend: {err}") from err
        rule.dedup = dedup
        self._save_rules()
        self._notify("rules")
        return rule

    async def async_remove_rule(self, rule_id: str) -> None:
        """Remove a rule and its timer on Tvheadend."""
        rule = self.rules.get(rule_id)
        if rule is None:
            raise HomeAssistantError("Unknown rule")
        if rule.dvr_uuid:
            source = self.sources.get(rule.dvr_source or "")
            if isinstance(source, TvheadendSource):
                try:
                    if rule.type == RULE_SERIES:
                        await source.async_delete_autorec(rule.dvr_uuid)
                    else:
                        await self._async_end_timer(source, rule.dvr_uuid)
                except SourceError as err:
                    raise HomeAssistantError(f"Tvheadend: {err}") from err
        self.rules.pop(rule_id, None)
        self._save_rules()
        self._notify("rules")
        self._dvr_poll = 0

    async def _async_end_timer(self, dvr: TvheadendSource, uuid: str) -> None:
        """Stop a running recording or cancel a timer; files are kept."""
        if any(
            e["uuid"] == uuid and e["status"] == "recording" for e in self.dvr_entries
        ):
            await dvr.async_stop(uuid)
        else:
            await dvr.async_cancel(uuid)

    async def async_remove_timer(self, uuid: str) -> None:
        """Remove a Tvheadend timer that has no rule (e.g. made elsewhere)."""
        dvr = self.dvr
        if dvr is None:
            raise HomeAssistantError("No recorder configured")
        try:
            await self._async_end_timer(dvr, uuid)
        except SourceError as err:
            raise HomeAssistantError(f"Tvheadend: {err}") from err
        await self._async_poll_dvr(dvr)

    # ----------------------------------------------------------- library

    async def async_library(self, force: bool = False) -> dict[str, Any]:
        """Finished recordings on the media server, with their programme data."""
        uri = self.library_uri
        if not uri:
            return {"configured": False, "items": [], "series": [], "failed": []}
        async with self._library_lock:
            fresh = time.time() - self._library_time < LIBRARY_TTL
            if force or self._library is None or not fresh:
                self._library = await self._async_read_library(uri)
                self._library_time = time.time()
        data = self._library
        items = [
            {**item, "watched": self.watched.get(item["id"], item["watched"])}
            for item in data["items"]
        ]
        return {**data, "items": items}

    async def async_set_watched(self, keys: list[str], watched: bool) -> None:
        """Mark recordings as seen or new."""
        for key in keys:
            self.watched[key] = watched
        self._save_watched()
        self._notify("library")

    def _save_watched(self) -> None:
        self._library_store.async_delay_save(lambda: {"watched": self.watched}, 2)

    async def async_stop_recording(self, uuid: str) -> None:
        """Stop a running recording; what was recorded so far is kept."""
        dvr = self.dvr
        if dvr is None:
            raise HomeAssistantError("No recorder configured")
        try:
            await dvr.async_stop(uuid)
        except SourceError as err:
            raise HomeAssistantError(f"Tvheadend: {err}") from err
        await self._async_poll_dvr(dvr)

    async def _async_read_library(self, uri: str) -> dict[str, Any]:
        dvr = self.dvr
        log: list[dict[str, Any]] = []
        autorecs: list[dict[str, Any]] = []
        log_error: str | None = None
        try:
            files = await async_scan(self.hass, uri)
        except LibraryError as err:
            return {
                "configured": True,
                "error": str(err),
                "items": [],
                "series": [],
                "failed": [],
            }
        if dvr is not None:
            try:
                log, autorecs = await asyncio.gather(
                    dvr.async_recorded(), dvr.async_autorecs()
                )
            except SourceError as err:
                log_error = str(err)
        tz = dt_util.get_default_time_zone()
        keys = self._tvh_channel_keys(dvr) if dvr else {}
        rules_by_dvr = {r.dvr_uuid: r for r in self.rules.values() if r.dvr_uuid}
        titles = {a["uuid"]: _autorec_title(a) for a in autorecs}
        items: list[dict[str, Any]] = []
        for file, entry in match_files(files, log, tz):
            title, start, channel_name = parse_name(file.title, tz)
            item: dict[str, Any] = {
                "id": file.key,
                "uri": file.uri,
                "type": file.media_type,
                "folder": list(file.folder),
                "title": title,
                "start": start,
                "channel_name": channel_name,
                "image": file.thumbnail,
                "watched": False,
            }
            if entry is not None:
                rule = rules_by_dvr.get(entry["autorec"] or "")
                item.update(
                    title=entry["title"] or title,
                    subtitle=entry["subtitle"],
                    episode=entry["episode"],
                    description=entry["description"],
                    start=entry["start"],
                    stop=entry["stop"],
                    channel=keys.get(entry["channel"] or ""),
                    channel_name=entry["channel_name"] or channel_name,
                    image=entry["image"] or file.thumbnail,
                    genre=entry["genre"],
                    year=entry["year"],
                    series=entry["autorec"],
                    series_title=rule.title
                    if rule
                    else titles.get(entry["autorec"] or "") or entry["autorec_caption"],
                    watched=entry["watched"],
                )
            items.append(item)
        if files:
            # Forget marks of files that are gone.
            present = {item["id"] for item in items}
            if any(key not in present for key in self.watched):
                self.watched = {k: v for k, v in self.watched.items() if k in present}
                self._save_watched()
        since = time.time() - 14 * 86400
        failed = [
            {
                "title": e["title"],
                "subtitle": e["subtitle"],
                "start": e["start"],
                "stop": e["stop"],
                "channel": keys.get(e["channel"] or ""),
                "channel_name": e["channel_name"],
                "status": e["status"],
            }
            for e in log
            if e["failed"] and e["start"] >= since
        ]
        return {
            "configured": True,
            "error": None,
            "log_error": log_error,
            "items": items,
            "series": self._series_overview(autorecs, keys),
            "failed": failed,
        }

    def _series_overview(
        self, autorecs: list[dict[str, Any]], keys: dict[str, str]
    ) -> list[dict[str, Any]]:
        """Series recordings on the recorder, ours editable, others read-only."""
        modes = {number: name for name, number in DEDUP_MODES.items()}
        ours = {r.dvr_uuid: r for r in self.rules.values() if r.type == RULE_SERIES}
        out: list[dict[str, Any]] = []
        for autorec in autorecs:
            rule = ours.pop(autorec["uuid"], None)
            out.append(
                {
                    "id": autorec["uuid"],
                    "rule": rule.id if rule else None,
                    "title": rule.title if rule else _autorec_title(autorec),
                    "channel": keys.get(autorec["channel"] or ""),
                    "enabled": autorec["enabled"],
                    "dedup": rule.dedup
                    if rule and rule.dedup
                    else modes.get(autorec["record"]),
                    "error": None,
                }
            )
        # Series rules of TV Planner that the recorder does not have (yet).
        for rule in ours.values():
            out.append(
                {
                    "id": rule.id,
                    "rule": rule.id,
                    "title": rule.title,
                    "channel": rule.channel,
                    "enabled": True,
                    "dedup": rule.dedup,
                    "error": rule.error or "not_on_recorder",
                }
            )
        return sorted(out, key=lambda s: s["title"].casefold())

    def _tvh_channel_keys(self, dvr: TvheadendSource) -> dict[str, str]:
        """Tvheadend channel uuid → channel key."""
        out: dict[str, str] = {}
        for key, channel in self.all_channels.items():
            for source_id, ref in channel.members:
                if source_id == dvr.id:
                    out[ref] = key
        return out

    # --------------------------------------------------------------- DVR

    async def _async_poll_dvr(self, dvr: TvheadendSource) -> None:
        try:
            entries = await dvr.async_upcoming()
        except SourceError as err:
            if self.dvr_error != str(err):
                _LOGGER.debug("Cannot read recordings: %s", err)
                self.dvr_error = str(err)
                self._notify("dvr")
            return
        self.dvr_error = None
        by_uuid = self._tvh_channel_keys(dvr)
        for entry in entries:
            entry["key"] = by_uuid.get(entry.get("channel") or "")
            entry["rule"] = _rule_from_comment(entry.get("comment", ""), dvr.tag)
        signature = [
            (e["uuid"], e["status"], e["start"], e["stop"], e["key"], e["enabled"])
            for e in entries
        ]
        tuners_changed = False
        if time.time() - self._tuner_check >= TUNER_CHECK_SECONDS:
            self._tuner_check = time.time()
            tuners_changed = await self._async_check_tuners(dvr)
        if signature != self._dvr_signature or tuners_changed:
            if signature != self._dvr_signature:
                self._library_time = 0
            self._dvr_signature = signature
            self.dvr_entries = entries
            self._update_conflicts()
            self._notify("dvr")
        self._update_login_issue(dvr)
        await self._async_retry_rules(dvr)
        await self._async_migrate_dedup(dvr)
        if time.time() - self._profile_check >= PROFILE_CHECK_SECONDS:
            self._profile_check = time.time()
            await self._async_check_profile(dvr)

    # ---------------------------------------------------------- conflicts

    @property
    def tuners(self) -> int | None:
        """Tuners of the recorder: set in the options or read from Tvheadend."""
        manual = int(self.options.get(OPT_TUNERS) or 0)
        if manual > 0:
            return manual
        return self.tuner_info.tuners if self.tuner_info else None

    async def _async_check_tuners(self, dvr: TvheadendSource) -> bool:
        """Read tuners and transponders; True if they changed."""
        try:
            info = await dvr.async_tuner_info()
        except SourceError as err:
            _LOGGER.debug("Cannot read the tuners: %s", err)
            self._tuner_check -= TUNER_CHECK_SECONDS - 600
            return False
        _LOGGER.debug(
            "Tvheadend: %s tuners of %s inputs, %s services, %s channels on a "
            "known transponder%s",
            info.tuners,
            sum(info.inputs.values()),
            info.services,
            len(info.channel_mux),
            " (access denied, admin rights needed)" if info.denied else "",
        )
        if info == self.tuner_info:
            return False
        self.tuner_info = info
        return True

    def transponder_of(self, entry: dict[str, Any]) -> str:
        """Transponder a recording needs; unknown ones count on their own."""
        channel = entry.get("channel") or ""
        info = self.tuner_info
        if info is not None and channel in info.channel_mux:
            return info.channel_mux[channel]
        return f"channel:{channel}" if channel else f"entry:{entry.get('uuid')}"

    @callback
    def _update_conflicts(self) -> None:
        tuners = self.tuners
        if tuners is None:
            self.conflicts = []
            return
        entries = [e for e in self.dvr_entries if e.get("enabled", True)]
        self.conflicts = find_conflicts(entries, tuners, self.transponder_of)
        keys = {c.key for c in self.conflicts}
        if self._conflict_keys is not None and self.conflict_callback is not None:
            for conflict in self.conflicts:
                if conflict.key not in self._conflict_keys:
                    self.conflict_callback(self.conflict_info(conflict))
        self._conflict_keys = keys

    def conflict_info(self, conflict: Conflict) -> dict[str, Any]:
        """Readable description of a conflict (entity attributes, events)."""
        entries = {e["uuid"]: e for e in self.dvr_entries}
        titles: list[str] = []
        channels: list[str] = []
        for uuid in conflict.uuids:
            entry = entries.get(uuid)
            if entry is None:
                continue
            titles.append(entry["title"])
            channel = self.channel(entry["key"] or "") if entry.get("key") else None
            channels.append(
                channel.name if channel else entry.get("channel_name") or ""
            )
        return {
            "start": dt_util.utc_from_timestamp(conflict.start).isoformat(),
            "end": dt_util.utc_from_timestamp(conflict.stop).isoformat(),
            "titles": titles,
            "channels": channels,
            "transponders": conflict.transponders,
            "tuners": self.tuners,
        }

    async def _async_migrate_dedup(self, dvr: TvheadendSource) -> None:
        """Give series rules made before duplicate handling existed the default."""
        changed = False
        for rule in self.rules.values():
            if rule.type != RULE_SERIES or rule.dedup or not rule.dvr_uuid:
                continue
            if rule.dvr_source not in (None, dvr.id):
                continue
            dedup = self.default_dedup(rule.title)
            try:
                await dvr.async_set_autorec_dedup(rule.dvr_uuid, dedup)
            except SourceError as err:
                _LOGGER.debug("Cannot update series rule %s: %s", rule.title, err)
                return
            rule.dedup = dedup
            changed = True
        if changed:
            self._save_rules()
            self._notify("rules")

    async def _async_check_profile(self, dvr: TvheadendSource) -> None:
        """Warn when Tvheadend forgets old recordings (breaks repeat detection)."""
        try:
            profile = await dvr.async_dvr_profile()
        except SourceError as err:
            _LOGGER.debug("Cannot read the recording profile: %s", err)
            return
        issue_id = _retention_issue_id(dvr.id)
        retention = profile.get("retention") if profile else None
        if retention is None or retention == TVH_RETENTION_FOREVER:
            ir.async_delete_issue(self.hass, DOMAIN, issue_id)
            return
        name = (profile or {}).get("name") or "(Default profile)"
        if retention == TVH_RETENTION_ON_REMOVE:
            key, placeholders = "dvr_log_on_remove", {"profile": name}
        else:
            key = "dvr_log_retention"
            placeholders = {"profile": name, "days": str(retention)}
        ir.async_create_issue(
            self.hass,
            DOMAIN,
            issue_id,
            is_fixable=False,
            is_persistent=False,
            severity=ir.IssueSeverity.WARNING,
            translation_key=key,
            translation_placeholders={"server": dvr.title, **placeholders},
        )

    async def _async_retry_rules(self, dvr: TvheadendSource) -> None:
        """Create timers that failed earlier (e.g. Tvheadend was offline).

        Single recordings that wait for their programme look for it again
        whenever the guide changed.
        """
        search = self._waiting_checked != self._guide_version
        self._waiting_checked = self._guide_version
        changed = False
        for rule in list(self.rules.values()):
            if rule.type not in (RULE_SERIES, RULE_ONCE) or rule.dvr_uuid:
                continue
            if rule.is_waiting:
                if search:
                    changed |= await self._async_schedule_waiting(rule)
                continue
            item = None
            if rule.type == RULE_ONCE and rule.channel and rule.start:
                item = self.programme(rule.channel, rule.start)
                if item is None:
                    continue
            error = rule.error
            try:
                await self._async_create_timer(rule, item)
            except HomeAssistantError as err:
                rule.error = str(err)
            changed |= rule.dvr_uuid is not None or rule.error != error
        if changed:
            self._save_rules()
            self._notify("rules")

    async def _async_schedule_waiting(self, rule: Rule) -> bool:
        """Record the next airing of a waiting single recording, if any."""
        found = self.next_airing(rule.title, rule.channel)
        if found is None:
            return False
        key, item = found
        channel = rule.channel
        rule.channel, rule.start, rule.stop = key, item.start, item.stop
        try:
            await self._async_create_timer(rule, item)
        except HomeAssistantError as err:
            # Stay waiting; the next guide update tries again.
            rule.channel, rule.start, rule.stop = channel, None, None
            rule.error = str(err)
            return True
        _LOGGER.debug("Scheduled waiting recording %s", rule.id)
        return True

    # ------------------------------------------------------------ events

    @callback
    def _check_events(self, now: float) -> None:
        """Fire reminder and favorite events shortly before the start."""
        if self.event_callback is None:
            return
        lead = self.reminder_lead * 60
        horizon = int(now) + lead
        favorites = [r for r in self.rules.values() if r.type == RULE_FAVORITE]
        for rule in self.rules.values():
            if rule.type != RULE_REMINDER or rule.start is None or not rule.channel:
                continue
            fire_id = f"rem:{rule.id}"
            if (
                fire_id in self._fired
                or not rule.start - lead <= now < rule.start + 300
            ):
                continue
            self._fired[fire_id] = now
            self._save_fired()
            item = self.programme(rule.channel, rule.start)
            self._fire(EVENT_TYPE_REMINDER, rule.channel, item, rule)
        if not favorites:
            return
        for channel in self.channels:
            for item in self.programmes_between(channel.key, int(now), horizon + 1):
                if not now <= item.start <= horizon:
                    continue
                fire_id = f"fav:{programme_id(channel.key, item.start)}"
                if fire_id in self._fired:
                    continue
                rule = next(
                    (
                        r
                        for r in favorites
                        if r.matches(channel.key, item.start, item.title)
                    ),
                    None,
                )
                if rule is not None:
                    self._fired[fire_id] = now
                    self._save_fired()
                    self._fire(EVENT_TYPE_FAVORITE, channel.key, item, rule)

    def _save_fired(self) -> None:
        self._events_store.async_delay_save(lambda: {"fired": self._fired}, 1)

    def _fire(
        self, event_type: str, key: str, item: Programme | None, rule: Rule
    ) -> None:
        channel = self.all_channels.get(key)
        data: dict[str, Any] = {
            "title": item.title if item else rule.title,
            "subtitle": item.subtitle if item else None,
            "channel": channel.name if channel else key,
            "channel_key": key,
            "channel_number": channel.number if channel else None,
            "start": item.start if item else rule.start,
            "stop": item.stop if item else rule.stop,
            "programme_id": programme_id(key, item.start if item else rule.start or 0),
            "rule_id": rule.id,
        }
        assert self.event_callback is not None
        self.event_callback(event_type, data)

    # ------------------------------------------------------------ status

    def status(self) -> dict[str, Any]:
        """Overall status for the status sensor and diagnostics."""
        return {
            "channels": len(self.channels),
            "programmes": sum(len(v) for v in self.programmes.values()),
            "sources": {s.title: s.status() for s in self.sources.values()},
            "dvr_error": self.dvr_error,
        }


def _fill_gaps(base: list[Programme], extra: Iterable[Programme]) -> list[Programme]:
    """Add programmes of a lower-priority source where ``base`` has gaps."""
    merged = list(base)
    starts = [p.start for p in merged]
    for item in extra:
        index = bisect_left(starts, item.start)
        before = merged[index - 1] if index > 0 else None
        after = merged[index] if index < len(merged) else None
        if before and before.stop - OVERLAP_TOLERANCE > item.start:
            continue
        if after and after.start + OVERLAP_TOLERANCE < item.stop:
            continue
        merged.insert(index, item)
        starts.insert(index, item.start)
    return merged


def _number_key(channel: Channel) -> tuple[int, float, str]:
    """Sort by channel number, channels without one last."""
    try:
        return (0, float(channel.number or ""), channel.name.casefold())
    except ValueError:
        return (1, 0.0, channel.name.casefold())


def _autorec_title(autorec: dict[str, Any]) -> str:
    """Readable title of a Tvheadend series rule (its title is a regex)."""
    return (
        pattern_from_regex(str(autorec.get("title") or ""))
        or str(autorec.get("name") or "").strip()
        or "?"
    )


def _rule_from_comment(comment: str, tag: str) -> str | None:
    prefix = f"{tag}:"
    if comment.startswith(prefix):
        return comment[len(prefix) :].strip() or None
    return None


def _fingerprint(data: Any) -> str:
    """Identify the configuration a cache was made with."""
    import hashlib
    import json

    return hashlib.sha1(
        json.dumps(dict(data), sort_keys=True, default=str).encode(),
        usedforsecurity=False,
    ).hexdigest()


__all__ = ["DOMAIN", "TvPlannerConfigEntry", "TvPlannerHub"]


def _retention_issue_id(source_id: str) -> str:
    return f"dvr_log_retention_{source_id}"


def _login_issue_id(source_id: str) -> str:
    return f"tvh_cleartext_login_{source_id}"
