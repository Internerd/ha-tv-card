"""Binary sensor: Tvheadend is recording."""

from __future__ import annotations

from homeassistant.components.binary_sensor import (
    BinarySensorDeviceClass,
    BinarySensorEntity,
)
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .entity import TvPlannerEntity
from .hub import TvPlannerConfigEntry, TvPlannerHub


async def async_setup_entry(
    hass: HomeAssistant,
    entry: TvPlannerConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the recording sensor if a recorder is configured."""
    hub = entry.runtime_data
    if hub.dvr is not None:
        async_add_entities([RecordingSensor(hub)])


class RecordingSensor(TvPlannerEntity, BinarySensorEntity):
    """On while a recording runs."""

    _attr_device_class = BinarySensorDeviceClass.RUNNING
    listen_to = frozenset({"dvr"})

    def __init__(self, hub: TvPlannerHub) -> None:
        """Initialize."""
        super().__init__(hub, "recording")

    @property
    def available(self) -> bool:
        """Unavailable while Tvheadend cannot be reached."""
        return self.hub.dvr_error is None

    @callback
    def _update_from_hub(self) -> None:
        running = [e for e in self.hub.dvr_entries if e["status"] == "recording"]
        self._attr_is_on = bool(running)
        self._attr_extra_state_attributes = {
            "titles": [e["title"] for e in running],
            "channels": [
                (
                    c.name
                    if (c := self.hub.channel(e["key"] or ""))
                    else e.get("channel_name")
                )
                for e in running
            ],
        }
