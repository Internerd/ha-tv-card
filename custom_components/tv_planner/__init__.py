"""TV Planner: EPG, favorites and recordings with dashboard cards."""

from __future__ import annotations

import hashlib
from pathlib import Path

from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.start import async_at_started
from homeassistant.helpers.typing import ConfigType

from . import services, websocket
from .const import DOMAIN, FRONTEND_SCRIPT, FRONTEND_URL_BASE
from .hub import TvPlannerConfigEntry, TvPlannerHub

PLATFORMS: list[Platform] = [
    Platform.BINARY_SENSOR,
    Platform.BUTTON,
    Platform.CALENDAR,
    Platform.EVENT,
    Platform.SENSOR,
    Platform.SWITCH,
    Platform.TODO,
]

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)
FRONTEND_DIR = Path(__file__).parent / "frontend"


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Register the websocket API, actions and the dashboard cards."""
    websocket.async_register(hass)
    services.async_register(hass)
    await _async_register_frontend(hass)
    return True


async def _async_register_frontend(hass: HomeAssistant) -> None:
    """Serve the card bundle and load it on every dashboard."""
    script = FRONTEND_DIR / FRONTEND_SCRIPT
    if "frontend" not in hass.config.components:
        return
    if not await hass.async_add_executor_job(script.is_file):
        return
    content = await hass.async_add_executor_job(script.read_bytes)
    digest = hashlib.sha1(content, usedforsecurity=False).hexdigest()[:10]
    await hass.http.async_register_static_paths(
        [StaticPathConfig(FRONTEND_URL_BASE, str(FRONTEND_DIR), cache_headers=False)]
    )
    add_extra_js_url(hass, f"{FRONTEND_URL_BASE}/{FRONTEND_SCRIPT}?v={digest}")


async def async_setup_entry(hass: HomeAssistant, entry: TvPlannerConfigEntry) -> bool:
    """Set up from a config entry."""
    hub = TvPlannerHub(hass, entry)
    await hub.async_setup()
    entry.runtime_data = hub
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    entry.async_on_unload(entry.add_update_listener(_async_update_listener))

    @callback
    def _started(_hass: HomeAssistant) -> None:
        hub.async_start()

    entry.async_on_unload(async_at_started(hass, _started))
    return True


async def _async_update_listener(
    hass: HomeAssistant, entry: TvPlannerConfigEntry
) -> None:
    """Reload when options or sources change."""
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: TvPlannerConfigEntry) -> bool:
    """Unload."""
    unloaded = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unloaded:
        await entry.runtime_data.async_shutdown()
    return unloaded
