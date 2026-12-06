"""Calendars: recordings (Tvheadend) and favorites/reminders."""

from __future__ import annotations

from datetime import datetime
import time

from homeassistant.components.calendar import CalendarEntity, CalendarEvent
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.util import dt as dt_util

from .entity import TvPlannerEntity
from .hub import TvPlannerConfigEntry, TvPlannerHub
from .models import programme_id

MAX_EVENTS = 1000


async def async_setup_entry(
    hass: HomeAssistant,
    entry: TvPlannerConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up calendars."""
    hub = entry.runtime_data
    entities: list[CalendarEntity] = [FavoritesCalendar(hub)]
    if hub.dvr is not None:
        entities.append(RecordingsCalendar(hub))
    async_add_entities(entities)


def _dt(value: int) -> datetime:
    return dt_util.utc_from_timestamp(value)


class RecordingsCalendar(TvPlannerEntity, CalendarEntity):
    """Scheduled and running recordings."""

    listen_to = frozenset({"dvr"})

    def __init__(self, hub: TvPlannerHub) -> None:
        """Initialize."""
        super().__init__(hub, "recordings")
        self._event: CalendarEvent | None = None

    def _events(self, start: float, end: float) -> list[CalendarEvent]:
        events = []
        for entry in self.hub.dvr_entries:
            if entry["stop"] <= start or entry["start"] >= end:
                continue
            channel = self.hub.channel(entry["key"]) if entry.get("key") else None
            channel_name = channel.name if channel else entry.get("channel_name") or ""
            summary = entry["title"]
            if entry.get("subtitle"):
                summary = f"{summary} - {entry['subtitle']}"
            events.append(
                CalendarEvent(
                    start=_dt(entry["start"]),
                    end=_dt(entry["stop"]),
                    summary=summary,
                    location=channel_name,
                    description=entry["status"],
                    uid=entry.get("uuid"),
                )
            )
        events.sort(key=lambda e: e.start)
        return events

    @callback
    def _update_from_hub(self) -> None:
        now = time.time()
        upcoming = self._events(now, now + 365 * 86400)
        self._event = upcoming[0] if upcoming else None

    @property
    def event(self) -> CalendarEvent | None:
        """Current or next recording."""
        return self._event

    async def async_get_events(
        self, hass: HomeAssistant, start_date: datetime, end_date: datetime
    ) -> list[CalendarEvent]:
        """Recordings in a range."""
        return self._events(start_date.timestamp(), end_date.timestamp())[:MAX_EVENTS]


class FavoritesCalendar(TvPlannerEntity, CalendarEntity):
    """Airings of favorites and programmes with a reminder."""

    listen_to = frozenset({"epg", "rules"})

    def __init__(self, hub: TvPlannerHub) -> None:
        """Initialize."""
        super().__init__(hub, "favorites")
        self._event: CalendarEvent | None = None

    def _events(self, start: int, end: int) -> list[CalendarEvent]:
        events = []
        for channel in self.hub.channels:
            for item in self.hub.programmes_between(channel.key, start, end):
                flags = self.hub.flags(channel.key, item)
                if not flags.get("fav") and not flags.get("rem"):
                    continue
                events.append(
                    CalendarEvent(
                        start=_dt(item.start),
                        end=_dt(item.stop),
                        summary=item.title,
                        location=channel.name,
                        description=item.subtitle or item.description,
                        uid=programme_id(channel.key, item.start),
                    )
                )
                if len(events) >= MAX_EVENTS:
                    break
        events.sort(key=lambda e: e.start)
        return events

    @callback
    def _update_from_hub(self) -> None:
        now = int(time.time())
        upcoming = self._events(now, now + 14 * 86400)
        self._event = upcoming[0] if upcoming else None

    @property
    def event(self) -> CalendarEvent | None:
        """Current or next favorite."""
        return self._event

    async def async_get_events(
        self, hass: HomeAssistant, start_date: datetime, end_date: datetime
    ) -> list[CalendarEvent]:
        """Favorites in a range."""
        return self._events(int(start_date.timestamp()), int(end_date.timestamp()))
