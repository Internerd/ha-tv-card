"""Button: refresh one source now."""

from __future__ import annotations

from homeassistant.components.button import ButtonEntity
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .entity import SourceEntity
from .hub import TvPlannerConfigEntry


async def async_setup_entry(
    hass: HomeAssistant,
    entry: TvPlannerConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up one refresh button per source."""
    hub = entry.runtime_data
    for source in hub.sources.values():
        async_add_entities(
            [RefreshButton(hub, source, "refresh")], config_subentry_id=source.id
        )


class RefreshButton(SourceEntity, ButtonEntity):
    """Load the source again."""

    _attr_entity_category = EntityCategory.CONFIG

    async def async_press(self) -> None:
        """Refresh."""
        await self.hub.async_refresh(self.source.id)
