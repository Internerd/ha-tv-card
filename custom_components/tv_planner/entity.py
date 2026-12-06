"""Base entities."""

from __future__ import annotations

from homeassistant.core import callback
from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.entity import Entity

from .const import DOMAIN, NAME, VERSION
from .hub import TvPlannerHub
from .sources import EpgSource


class TvPlannerEntity(Entity):
    """Entity of the TV Planner hub device."""

    _attr_has_entity_name = True
    _attr_should_poll = False
    listen_to: frozenset[str] = frozenset({"epg", "rules", "dvr", "status"})

    def __init__(self, hub: TvPlannerHub, key: str) -> None:
        """Initialize."""
        self.hub = hub
        self._attr_translation_key = key
        self._attr_unique_id = f"{hub.entry.entry_id}_{key}"
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, hub.entry.entry_id)},
            name=NAME,
            entry_type=DeviceEntryType.SERVICE,
            sw_version=VERSION,
        )

    async def async_added_to_hass(self) -> None:
        """Follow hub changes."""
        self.async_on_remove(self.hub.async_add_listener(self._handle_change))
        self._update_from_hub()

    @callback
    def _handle_change(self, what: set[str]) -> None:
        if what & self.listen_to:
            self._update_from_hub()
            self.async_write_ha_state()

    @callback
    def _update_from_hub(self) -> None:
        """Update attributes from the hub."""


class SourceEntity(TvPlannerEntity):
    """Entity of one source (shown as its own device)."""

    listen_to = frozenset({"status", "epg"})

    def __init__(self, hub: TvPlannerHub, source: EpgSource, key: str) -> None:
        """Initialize."""
        super().__init__(hub, key)
        self.source = source
        self._attr_unique_id = f"{source.id}_{key}"
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, source.id)},
            name=source.title,
            entry_type=DeviceEntryType.SERVICE,
            via_device=(DOMAIN, hub.entry.entry_id),
            model=source.kind,
        )
