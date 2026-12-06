"""To-do lists mirroring favorites and series recordings (two-way)."""

from __future__ import annotations

from homeassistant.components.todo import (
    TodoItem,
    TodoItemStatus,
    TodoListEntity,
    TodoListEntityFeature,
)
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import RULE_FAVORITE, RULE_SERIES
from .entity import TvPlannerEntity
from .hub import TvPlannerConfigEntry, TvPlannerHub


async def async_setup_entry(
    hass: HomeAssistant,
    entry: TvPlannerConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the lists."""
    hub = entry.runtime_data
    entities = [RuleList(hub, RULE_FAVORITE, "favorites")]
    if hub.dvr is not None:
        entities.append(RuleList(hub, RULE_SERIES, "series"))
    async_add_entities(entities)


class RuleList(TvPlannerEntity, TodoListEntity):
    """One list item per rule; the description holds the channel."""

    listen_to = frozenset({"rules"})
    _attr_supported_features = (
        TodoListEntityFeature.CREATE_TODO_ITEM
        | TodoListEntityFeature.DELETE_TODO_ITEM
        | TodoListEntityFeature.UPDATE_TODO_ITEM
        | TodoListEntityFeature.SET_DESCRIPTION_ON_ITEM
    )

    def __init__(self, hub: TvPlannerHub, rule_type: str, key: str) -> None:
        """Initialize."""
        super().__init__(hub, key)
        self.rule_type = rule_type

    @callback
    def _update_from_hub(self) -> None:
        items = []
        for rule in sorted(self.hub.rules.values(), key=lambda r: r.created):
            if rule.type != self.rule_type:
                continue
            channel = self.hub.channel(rule.channel) if rule.channel else None
            description = channel.name if channel else (rule.channel or None)
            if rule.error:
                description = f"{description or ''} ⚠ {rule.error}".strip()
            items.append(
                TodoItem(
                    uid=rule.id,
                    summary=rule.title,
                    description=description,
                    status=TodoItemStatus.NEEDS_ACTION,
                )
            )
        self._attr_todo_items = items

    async def _check(self) -> None:
        await self.hub.async_check_user(
            self._context.user_id if self._context else None
        )

    def _channel(self, description: str | None) -> str | None:
        if not description or "⚠" in description:
            text = (description or "").split("⚠")[0].strip()
        else:
            text = description.strip()
        if not text:
            return None
        channel = self.hub.find_channel(text)
        if channel is None:
            raise HomeAssistantError(f"Unknown channel: {text}")
        return channel.key

    async def async_create_todo_item(self, item: TodoItem) -> None:
        """Add a rule."""
        await self._check()
        await self.hub.async_add_rule(
            self.rule_type, item.summary or "", self._channel(item.description)
        )

    async def async_update_todo_item(self, item: TodoItem) -> None:
        """Change a rule (completing an item removes it)."""
        await self._check()
        rule = self.hub.rules.get(item.uid or "")
        if rule is None:
            raise HomeAssistantError("Unknown item")
        if item.status == TodoItemStatus.COMPLETED:
            await self.hub.async_remove_rule(rule.id)
            return
        channel = self._channel(item.description)
        if (item.summary or "").strip() == rule.title and channel == rule.channel:
            return
        await self.hub.async_remove_rule(rule.id)
        await self.hub.async_add_rule(
            self.rule_type, item.summary or rule.title, channel
        )

    async def async_delete_todo_items(self, uids: list[str]) -> None:
        """Remove rules."""
        await self._check()
        for uid in uids:
            if uid in self.hub.rules:
                await self.hub.async_remove_rule(uid)
