"""Event entities: reminders, favorites starting soon, recording conflicts."""

from __future__ import annotations

from typing import Any

from homeassistant.components.event import EventEntity
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import EVENT_TYPE_CONFLICT, EVENT_TYPE_FAVORITE, EVENT_TYPE_REMINDER
from .entity import TvPlannerEntity
from .hub import TvPlannerConfigEntry, TvPlannerHub


async def async_setup_entry(
    hass: HomeAssistant,
    entry: TvPlannerConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the event entities."""
    hub = entry.runtime_data
    entities: list[EventEntity] = [ProgrammeEvent(hub)]
    if hub.dvr is not None:
        entities.append(ConflictEvent(hub))
    async_add_entities(entities)


class ProgrammeEvent(TvPlannerEntity, EventEntity):
    """Fires shortly before reminded or favorite programmes start."""

    listen_to = frozenset()

    def __init__(self, hub: TvPlannerHub) -> None:
        """Initialize."""
        super().__init__(hub, "programme")
        self._attr_event_types = [EVENT_TYPE_REMINDER, EVENT_TYPE_FAVORITE]

    async def async_added_to_hass(self) -> None:
        """Receive events from the hub."""
        await super().async_added_to_hass()
        self.hub.event_callback = self._fire

        def _detach() -> None:
            if self.hub.event_callback == self._fire:
                self.hub.event_callback = None

        self.async_on_remove(_detach)

    @callback
    def _fire(self, event_type: str, data: dict[str, Any]) -> None:
        self._trigger_event(event_type, data)
        self.async_write_ha_state()


class ConflictEvent(TvPlannerEntity, EventEntity):
    """Fires once for every new recording conflict."""

    listen_to = frozenset()

    def __init__(self, hub: TvPlannerHub) -> None:
        """Initialize."""
        super().__init__(hub, "recording_conflict")
        self._attr_event_types = [EVENT_TYPE_CONFLICT]

    async def async_added_to_hass(self) -> None:
        """Receive conflicts from the hub."""
        await super().async_added_to_hass()
        self.hub.conflict_callback = self._fire

        def _detach() -> None:
            if self.hub.conflict_callback == self._fire:
                self.hub.conflict_callback = None

        self.async_on_remove(_detach)

    @callback
    def _fire(self, data: dict[str, Any]) -> None:
        self._trigger_event(EVENT_TYPE_CONFLICT, data)
        self.async_write_ha_state()
