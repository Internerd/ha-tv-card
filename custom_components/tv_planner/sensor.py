"""Sensors: overall status, next recording, last update per source."""

from __future__ import annotations

from datetime import datetime
import time
from typing import Any

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.util import dt as dt_util

from .entity import SourceEntity, TvPlannerEntity
from .hub import TvPlannerConfigEntry, TvPlannerHub
from .sources.satip import SatIpSource

STATUS_OPTIONS = ["ok", "updating", "partial", "error", "no_sources"]


async def async_setup_entry(
    hass: HomeAssistant,
    entry: TvPlannerConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up sensors."""
    hub = entry.runtime_data
    entities: list[SensorEntity] = [StatusSensor(hub)]
    if hub.dvr is not None:
        entities.append(NextRecordingSensor(hub))
    async_add_entities(entities)
    for source in hub.sources.values():
        async_add_entities(
            [LastUpdateSensor(hub, source)], config_subentry_id=source.id
        )


class StatusSensor(TvPlannerEntity, SensorEntity):
    """Overall EPG status."""

    _attr_device_class = SensorDeviceClass.ENUM
    _attr_options = STATUS_OPTIONS
    _attr_entity_category = EntityCategory.DIAGNOSTIC
    listen_to = frozenset({"epg", "status"})

    def __init__(self, hub: TvPlannerHub) -> None:
        """Initialize."""
        super().__init__(hub, "status")

    @callback
    def _update_from_hub(self) -> None:
        sources = list(self.hub.sources.values())
        if not sources:
            state = "no_sources"
        elif any(s.busy for s in sources):
            state = "updating"
        elif all(s.last_error and not s.data for s in sources):
            state = "error"
        elif any(s.last_error for s in sources):
            state = "partial"
        else:
            state = "ok"
        self._attr_native_value = state
        status = self.hub.status()
        self._attr_extra_state_attributes = {
            "channels": status["channels"],
            "programmes": status["programmes"],
        }


class NextRecordingSensor(TvPlannerEntity, SensorEntity):
    """Start of the next scheduled recording."""

    _attr_device_class = SensorDeviceClass.TIMESTAMP
    listen_to = frozenset({"dvr"})

    def __init__(self, hub: TvPlannerHub) -> None:
        """Initialize."""
        super().__init__(hub, "next_recording")

    @callback
    def _update_from_hub(self) -> None:
        now = time.time()
        upcoming = sorted(
            (e for e in self.hub.dvr_entries if e["stop"] > now),
            key=lambda e: e["start"],
        )
        if not upcoming:
            self._attr_native_value = None
            self._attr_extra_state_attributes = {}
            return
        entry = upcoming[0]
        self._attr_native_value = dt_util.utc_from_timestamp(entry["start"])
        channel = self.hub.channel(entry["key"]) if entry.get("key") else None
        self._attr_extra_state_attributes = {
            "title": entry["title"],
            "subtitle": entry.get("subtitle"),
            "channel": channel.name if channel else entry.get("channel_name"),
            "end": dt_util.utc_from_timestamp(entry["stop"]).isoformat(),
            "status": entry["status"],
            "count": len(upcoming),
        }


class LastUpdateSensor(SourceEntity, SensorEntity):
    """Time of the last successful update of a source."""

    _attr_device_class = SensorDeviceClass.TIMESTAMP
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(self, hub: TvPlannerHub, source: Any) -> None:
        """Initialize."""
        super().__init__(hub, source, "last_update")

    @callback
    def _update_from_hub(self) -> None:
        source = self.source
        value: datetime | None = None
        if source.last_success:
            value = dt_util.utc_from_timestamp(source.last_success)
        self._attr_native_value = value
        attrs: dict[str, Any] = {
            "channels": len(source.data.channels) if source.data else 0,
            "programmes": source.data.programme_count() if source.data else 0,
            "updating": source.busy,
            "error": source.last_error,
        }
        if isinstance(source, SatIpSource):
            attrs["scan_progress"] = source.progress
        self._attr_extra_state_attributes = attrs
