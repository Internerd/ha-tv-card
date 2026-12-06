"""Websocket API used by the dashboard cards."""

from __future__ import annotations

import time
from typing import Any

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
import voluptuous as vol

from .const import DEDUP_MODES, DOMAIN, RULE_TYPES, VERSION
from .hub import TvPlannerHub
from .models import Programme, programme_id, split_programme_id

MAX_RANGE = 15 * 86400


def get_hub(hass: HomeAssistant) -> TvPlannerHub | None:
    """Return the hub of the loaded config entry."""
    for entry in hass.config_entries.async_loaded_entries(DOMAIN):
        return entry.runtime_data
    return None


@callback
def async_register(hass: HomeAssistant) -> None:
    """Register all commands."""
    for command in (
        ws_info,
        ws_programmes,
        ws_programme,
        ws_search,
        ws_rules,
        ws_add_rule,
        ws_preview_rule,
        ws_update_rule,
        ws_remove_rule,
        ws_remove_timer,
        ws_stop_timer,
        ws_recordings,
        ws_set_watched,
        ws_subscribe,
    ):
        websocket_api.async_register_command(hass, command)


def _short(key: str, item: Programme, hub: TvPlannerHub) -> dict[str, Any]:
    data: dict[str, Any] = {
        "id": programme_id(key, item.start),
        "s": item.start,
        "e": item.stop,
        "t": item.title,
    }
    if item.subtitle:
        data["st"] = item.subtitle
    if item.episode:
        data["ep"] = item.episode
    if item.categories:
        data["c"] = list(item.categories)
    if item.image:
        data["img"] = item.image
    if flags := hub.flags(key, item):
        data["f"] = flags
    return data


def _no_hub(connection: websocket_api.ActiveConnection, msg_id: int) -> None:
    connection.send_error(msg_id, "not_loaded", "TV Planner is not set up")


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/info"})
@callback
def ws_info(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Channels and capabilities."""
    hub = get_hub(hass)
    if hub is None:
        _no_hub(connection, msg["id"])
        return
    connection.send_result(
        msg["id"],
        {
            "version": VERSION,
            "channels": [c.as_dict() for c in hub.channels],
            "dvr": hub.dvr is not None,
            "reminder_lead": hub.reminder_lead,
            "can_edit": hub.can_edit_rules(connection.user.is_admin),
            "days_ahead": hub.days_ahead,
        },
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/programmes",
        vol.Required("start"): vol.Coerce(int),
        vol.Required("end"): vol.Coerce(int),
        vol.Optional("channels"): [str],
    }
)
@callback
def ws_programmes(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Programmes per channel in a time range."""
    hub = get_hub(hass)
    if hub is None:
        _no_hub(connection, msg["id"])
        return
    start = msg["start"]
    end = min(msg["end"], start + MAX_RANGE)
    wanted = set(msg.get("channels") or [])
    result: dict[str, list[dict[str, Any]]] = {}
    for channel in hub.channels:
        if wanted and channel.key not in wanted:
            continue
        result[channel.key] = [
            _short(channel.key, item, hub)
            for item in hub.programmes_between(channel.key, start, end)
        ]
    connection.send_result(msg["id"], {"channels": result, "now": int(time.time())})


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/programme", vol.Required("programme_id"): str}
)
@callback
def ws_programme(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Full details of one programme."""
    hub = get_hub(hass)
    if hub is None:
        _no_hub(connection, msg["id"])
        return
    try:
        key, start = split_programme_id(msg["programme_id"])
    except ValueError:
        connection.send_error(msg["id"], "invalid_format", "Invalid programme id")
        return
    item = hub.programme(key, start)
    channel = hub.channel(key)
    if item is None or channel is None:
        connection.send_error(msg["id"], "not_found", "Programme not found")
        return
    data = _short(key, item, hub)
    data["d"] = item.description
    data["channel"] = channel.as_dict()
    data["can_record"] = hub.dvr is not None and (
        hub.tvh_uuid(key) is not None or item.event_id is not None
    )
    if (series := data.get("f", {}).get("series")) and (rule := hub.rules.get(series)):
        data["dedup"] = rule.dedup
    connection.send_result(msg["id"], data)


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/search",
        vol.Required("query"): str,
        vol.Optional("limit", default=50): vol.All(int, vol.Range(min=1, max=200)),
    }
)
@callback
def ws_search(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Upcoming programmes matching a text."""
    hub = get_hub(hass)
    if hub is None:
        _no_hub(connection, msg["id"])
        return
    found = hub.search(msg["query"], msg["limit"])
    connection.send_result(
        msg["id"],
        [{**_short(key, item, hub), "ch": key} for key, item in found],
    )


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/rules"})
@callback
def ws_rules(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """All rules."""
    hub = get_hub(hass)
    if hub is None:
        _no_hub(connection, msg["id"])
        return
    connection.send_result(
        msg["id"],
        [
            {
                "id": r.id,
                "type": r.type,
                "title": r.title,
                "channel": r.channel,
                "start": r.start,
                "stop": r.stop,
                "error": r.error,
                "recording": bool(r.dvr_uuid),
                "dedup": r.dedup,
                "waiting": r.is_waiting,
            }
            for r in sorted(hub.rules.values(), key=lambda r: (r.type, r.title.lower()))
        ],
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/rule/add",
        vol.Required("rule_type"): vol.In(RULE_TYPES),
        vol.Optional("programme_id"): str,
        vol.Optional("title"): str,
        vol.Optional("channel"): vol.Any(str, None),
        vol.Optional("dedup"): vol.In(DEDUP_MODES),
    }
)
@websocket_api.async_response
async def ws_add_rule(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Add a favorite/series/once/reminder rule."""
    hub = get_hub(hass)
    if hub is None:
        _no_hub(connection, msg["id"])
        return
    if not hub.can_edit_rules(connection.user.is_admin):
        connection.send_error(msg["id"], "unauthorized", "Not allowed")
        return
    channel = msg.get("channel")
    start = None
    channel_from_id: str | None = None
    if pid := msg.get("programme_id"):
        try:
            channel_from_id, start = split_programme_id(pid)
        except ValueError:
            connection.send_error(msg["id"], "invalid_format", "Invalid programme id")
            return
        if "channel" not in msg:
            channel = channel_from_id
        if msg["rule_type"] in ("once", "reminder"):
            channel = channel_from_id
    title = msg.get("title")
    if title is None and start is not None and channel_from_id:
        item = hub.programme(channel_from_id, start)
        title = item.title if item else None
    try:
        rule = await hub.async_add_rule(
            msg["rule_type"], title, channel, start, msg.get("dedup")
        )
    except HomeAssistantError as err:
        connection.send_error(msg["id"], "failed", str(err))
        return
    connection.send_result(
        msg["id"],
        {
            "id": rule.id,
            "waiting": rule.is_waiting,
            "channel": rule.channel,
            "start": rule.start,
        },
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/rule/preview",
        vol.Required("title"): vol.All(str, vol.Length(max=200)),
        vol.Optional("channel"): vol.Any(str, None),
    }
)
@callback
def ws_preview_rule(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """What a series title (with * wildcards) would record in the guide."""
    hub = get_hub(hass)
    if hub is None:
        _no_hub(connection, msg["id"])
        return
    preview = hub.preview_rule(msg["title"], msg.get("channel"))
    preview["items"] = [
        {**_short(key, item, hub), "ch": key} for key, item in preview["items"]
    ]
    connection.send_result(msg["id"], preview)


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/rule/update",
        vol.Required("rule_id"): str,
        vol.Required("dedup"): vol.In(DEDUP_MODES),
    }
)
@websocket_api.async_response
async def ws_update_rule(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Change how a series recording treats repeats."""
    hub = get_hub(hass)
    if hub is None:
        _no_hub(connection, msg["id"])
        return
    if not hub.can_edit_rules(connection.user.is_admin):
        connection.send_error(msg["id"], "unauthorized", "Not allowed")
        return
    try:
        await hub.async_set_dedup(msg["rule_id"], msg["dedup"])
    except HomeAssistantError as err:
        connection.send_error(msg["id"], "failed", str(err))
        return
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/rule/remove", vol.Required("rule_id"): str}
)
@websocket_api.async_response
async def ws_remove_rule(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Remove a rule."""
    hub = get_hub(hass)
    if hub is None:
        _no_hub(connection, msg["id"])
        return
    if not hub.can_edit_rules(connection.user.is_admin):
        connection.send_error(msg["id"], "unauthorized", "Not allowed")
        return
    try:
        await hub.async_remove_rule(msg["rule_id"])
    except HomeAssistantError as err:
        connection.send_error(msg["id"], "failed", str(err))
        return
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/timer/remove", vol.Required("uuid"): str}
)
@websocket_api.async_response
async def ws_remove_timer(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Remove a Tvheadend timer that was not created by a rule."""
    hub = get_hub(hass)
    if hub is None:
        _no_hub(connection, msg["id"])
        return
    if not hub.can_edit_rules(connection.user.is_admin):
        connection.send_error(msg["id"], "unauthorized", "Not allowed")
        return
    known = {e["uuid"] for e in hub.dvr_entries}
    if msg["uuid"] not in known:
        connection.send_error(msg["id"], "not_found", "Unknown recording")
        return
    try:
        await hub.async_remove_timer(msg["uuid"])
    except HomeAssistantError as err:
        connection.send_error(msg["id"], "failed", str(err))
        return
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/timer/stop", vol.Required("uuid"): str}
)
@websocket_api.async_response
async def ws_stop_timer(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Stop a running recording."""
    hub = get_hub(hass)
    if hub is None:
        _no_hub(connection, msg["id"])
        return
    if not hub.can_edit_rules(connection.user.is_admin):
        connection.send_error(msg["id"], "unauthorized", "Not allowed")
        return
    if not any(
        e["uuid"] == msg["uuid"] and e["status"] == "recording" for e in hub.dvr_entries
    ):
        connection.send_error(msg["id"], "not_found", "Not recording")
        return
    try:
        await hub.async_stop_recording(msg["uuid"])
    except HomeAssistantError as err:
        connection.send_error(msg["id"], "failed", str(err))
        return
    connection.send_result(msg["id"])


def _upcoming(hub: TvPlannerHub) -> list[dict[str, Any]]:
    """Scheduled and running recordings, linked to the guide where possible."""
    out = []
    for entry in hub.dvr_entries:
        key = entry.get("key")
        programme = None
        if key:
            best = 0
            for item in hub.programmes_between(key, entry["start"], entry["stop"]):
                overlap = min(item.stop, entry["stop"]) - max(
                    item.start, entry["start"]
                )
                if overlap > best:
                    best, programme = overlap, item
        out.append(
            {
                "uuid": entry["uuid"],
                "title": entry["title"],
                "subtitle": entry.get("subtitle"),
                "start": entry["start"],
                "stop": entry["stop"],
                "status": entry["status"],
                "channel": key,
                "channel_name": entry.get("channel_name"),
                "rule": entry.get("rule"),
                "series": entry.get("autorec"),
                "programme_id": programme_id(key, programme.start)
                if key and programme
                else None,
            }
        )
    return out


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/recordings",
        vol.Optional("refresh", default=False): bool,
    }
)
@websocket_api.async_response
async def ws_recordings(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Finished recordings on the media server, scheduled ones and series rules."""
    hub = get_hub(hass)
    if hub is None:
        _no_hub(connection, msg["id"])
        return
    library = await hub.async_library(msg["refresh"])
    connection.send_result(
        msg["id"],
        {
            **library,
            "dvr": hub.dvr is not None,
            "dvr_error": hub.dvr_error,
            "upcoming": _upcoming(hub),
            "waiting": [
                {
                    "id": r.id,
                    "title": r.title,
                    "channel": r.channel,
                    "created": int(r.created),
                    "error": r.error,
                }
                for r in sorted(hub.rules.values(), key=lambda r: r.created)
                if r.is_waiting
            ],
            "tuners": hub.tuners,
            "conflicts": [
                {
                    "start": c.start,
                    "stop": c.stop,
                    "uuids": c.uuids,
                    "transponders": c.transponders,
                }
                for c in hub.conflicts
            ],
            "can_edit": hub.can_edit_rules(connection.user.is_admin),
        },
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/recording/watched",
        vol.Required("ids"): vol.All([str], vol.Length(min=1, max=2000)),
        vol.Required("watched"): bool,
    }
)
@websocket_api.async_response
async def ws_set_watched(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Mark recordings as seen or new (any user may)."""
    hub = get_hub(hass)
    if hub is None:
        _no_hub(connection, msg["id"])
        return
    await hub.async_set_watched(msg["ids"], msg["watched"])
    connection.send_result(msg["id"])


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/subscribe"})
@callback
def ws_subscribe(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Notify the cards when data changes."""
    hub = get_hub(hass)
    if hub is None:
        _no_hub(connection, msg["id"])
        return

    @callback
    def forward(what: set[str]) -> None:
        if what & {"epg", "rules", "dvr", "library", "reload"}:
            connection.send_message(
                websocket_api.event_message(msg["id"], {"what": sorted(what)})
            )

    connection.subscriptions[msg["id"]] = hub.async_add_listener(forward)
    connection.send_result(msg["id"])
