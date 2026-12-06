"""Actions (services)."""

from __future__ import annotations

from datetime import datetime
import time
from typing import Any

from homeassistant.core import (
    HomeAssistant,
    ServiceCall,
    ServiceResponse,
    SupportsResponse,
    callback,
)
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import config_validation as cv
from homeassistant.util import dt as dt_util
import voluptuous as vol

from .const import DEDUP_MODES, DOMAIN, RULE_TYPES
from .hub import TvPlannerHub
from .models import programme_id
from .websocket import get_hub

SERVICE_REFRESH = "refresh"
SERVICE_ADD_RULE = "add_rule"
SERVICE_REMOVE_RULE = "remove_rule"
SERVICE_GET_PROGRAMMES = "get_programmes"

ADD_SCHEMA = vol.Schema(
    {
        vol.Required("type"): vol.In(RULE_TYPES),
        vol.Optional("title"): cv.string,
        vol.Optional("channel"): cv.string,
        vol.Optional("start"): cv.datetime,
        vol.Optional("dedup"): vol.In(DEDUP_MODES),
    }
)
REMOVE_SCHEMA = vol.Schema(
    {
        vol.Optional("rule_id"): cv.string,
        vol.Optional("type"): vol.In(RULE_TYPES),
        vol.Optional("title"): cv.string,
    }
)
GET_SCHEMA = vol.Schema(
    {
        vol.Optional("channels"): vol.All(cv.ensure_list, [cv.string]),
        vol.Optional("start"): cv.datetime,
        vol.Optional("end"): cv.datetime,
        vol.Optional("query"): cv.string,
        vol.Optional("limit", default=100): vol.All(
            vol.Coerce(int), vol.Range(min=1, max=1000)
        ),
    }
)


def _hub(hass: HomeAssistant) -> TvPlannerHub:
    hub = get_hub(hass)
    if hub is None:
        raise ServiceValidationError(
            translation_domain=DOMAIN, translation_key="not_loaded"
        )
    return hub


def _ts(value: datetime) -> int:
    if value.tzinfo is None:
        value = value.replace(tzinfo=dt_util.get_default_time_zone())
    return int(value.timestamp())


@callback
def async_register(hass: HomeAssistant) -> None:
    """Register the actions."""

    async def refresh(call: ServiceCall) -> None:
        await _hub(hass).async_refresh()

    async def add_rule(call: ServiceCall) -> ServiceResponse:
        hub = _hub(hass)
        await hub.async_check_user(call.context.user_id)
        start = call.data.get("start")
        rule = await hub.async_add_rule(
            call.data["type"],
            call.data.get("title"),
            call.data.get("channel"),
            _ts(start) if start else None,
            call.data.get("dedup"),
        )
        return {"rule_id": rule.id}

    async def remove_rule(call: ServiceCall) -> None:
        hub = _hub(hass)
        await hub.async_check_user(call.context.user_id)
        rule_id = call.data.get("rule_id")
        if not rule_id and call.data.get("type") and call.data.get("title"):
            rule = next(
                (
                    r
                    for r in hub.rules.values()
                    if r.type == call.data["type"]
                    and r.title.lower() == call.data["title"].strip().lower()
                ),
                None,
            )
            rule_id = rule.id if rule else None
        if not rule_id:
            raise ServiceValidationError(
                translation_domain=DOMAIN, translation_key="rule_not_found"
            )
        await hub.async_remove_rule(rule_id)

    async def get_programmes(call: ServiceCall) -> ServiceResponse:
        hub = _hub(hass)
        now = int(time.time())
        start = _ts(call.data["start"]) if "start" in call.data else now
        end = _ts(call.data["end"]) if "end" in call.data else start + 6 * 3600
        query = (call.data.get("query") or "").casefold()
        wanted = {
            channel.key
            for value in call.data.get("channels", [])
            if (channel := hub.find_channel(value))
        }
        out: list[dict[str, Any]] = []
        for channel in hub.channels:
            if wanted and channel.key not in wanted:
                continue
            for item in hub.programmes_between(channel.key, start, end):
                if (
                    query
                    and query not in f"{item.title} {item.subtitle or ''}".casefold()
                ):
                    continue
                out.append(
                    {
                        "id": programme_id(channel.key, item.start),
                        "channel": channel.name,
                        "channel_key": channel.key,
                        "channel_number": channel.number,
                        "title": item.title,
                        "subtitle": item.subtitle,
                        "description": item.description,
                        "categories": list(item.categories),
                        "episode": item.episode,
                        "start": dt_util.as_local(
                            dt_util.utc_from_timestamp(item.start)
                        ).isoformat(),
                        "end": dt_util.as_local(
                            dt_util.utc_from_timestamp(item.stop)
                        ).isoformat(),
                        **hub.flags(channel.key, item),
                    }
                )
        out.sort(key=lambda p: (p["start"], p["channel"]))
        return {"programmes": out[: call.data["limit"]]}

    hass.services.async_register(DOMAIN, SERVICE_REFRESH, refresh)
    hass.services.async_register(
        DOMAIN,
        SERVICE_ADD_RULE,
        add_rule,
        schema=ADD_SCHEMA,
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN, SERVICE_REMOVE_RULE, remove_rule, schema=REMOVE_SCHEMA
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_GET_PROGRAMMES,
        get_programmes,
        schema=GET_SCHEMA,
        supports_response=SupportsResponse.ONLY,
    )
