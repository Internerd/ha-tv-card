"""Switch: allow/pause the SAT>IP EPG scan (it occupies a tuner)."""

from __future__ import annotations

from typing import Any

from homeassistant.components.switch import SwitchEntity
from homeassistant.const import STATE_OFF, EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.restore_state import RestoreEntity

from .entity import SourceEntity
from .hub import TvPlannerConfigEntry
from .sources.satip import SatIpSource


async def async_setup_entry(
    hass: HomeAssistant,
    entry: TvPlannerConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up one switch per SAT>IP source."""
    hub = entry.runtime_data
    for source in hub.sources.values():
        if isinstance(source, SatIpSource):
            async_add_entities(
                [ScanSwitch(hub, source, "scan_enabled")],
                config_subentry_id=source.id,
            )


class ScanSwitch(SourceEntity, SwitchEntity, RestoreEntity):
    """When off, no scan starts and a running scan stops."""

    _attr_entity_category = EntityCategory.CONFIG
    source: SatIpSource

    async def async_added_to_hass(self) -> None:
        """Restore the last state."""
        await super().async_added_to_hass()
        if (last := await self.async_get_last_state()) is not None:
            self.source.scan_enabled = last.state != STATE_OFF

    @property
    def is_on(self) -> bool:
        """Scanning allowed."""
        return self.source.scan_enabled

    async def async_turn_on(self, **kwargs: Any) -> None:
        """Allow scans."""
        self.source.scan_enabled = True
        self.async_write_ha_state()

    async def async_turn_off(self, **kwargs: Any) -> None:
        """Pause scans and stop a running one."""
        self.source.scan_enabled = False
        self.source.cancel()
        self.async_write_ha_state()
