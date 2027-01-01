"""Tests for the config flow and the source subentry flows."""

from __future__ import annotations

from unittest.mock import patch

from homeassistant import config_entries
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from pytest_homeassistant_custom_component.common import MockConfigEntry
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from custom_components.tv_planner.const import DOMAIN

from .conftest import make_xmltv

TVH = "http://tvh.local:9981"


async def _entry(hass: HomeAssistant) -> MockConfigEntry:
    entry = MockConfigEntry(domain=DOMAIN, title="TV Planner", data={})
    entry.add_to_hass(hass)
    return entry


async def test_user_flow_single_instance(hass: HomeAssistant) -> None:
    """The entry is created once."""
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    assert result["type"] is FlowResultType.FORM
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "single_instance_allowed"


async def test_xmltv_subentry(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    """XMLTV source is validated and stored."""
    entry = await _entry(hass)
    aioclient_mock.get("https://bad.invalid/guide.xml", status=404)
    aioclient_mock.get("https://good.invalid/guide.xml", text=make_xmltv())
    with patch("custom_components.tv_planner.async_setup_entry", return_value=True):
        result = await hass.config_entries.subentries.async_init(
            (entry.entry_id, "xmltv"), context={"source": config_entries.SOURCE_USER}
        )
        assert result["type"] is FlowResultType.FORM
        result = await hass.config_entries.subentries.async_configure(
            result["flow_id"],
            {
                "name": "Guide",
                "urls": ["https://bad.invalid/guide.xml"],
                "refresh_hours": 6,
                "priority": 50,
            },
        )
        assert result["errors"] == {"base": "cannot_connect"}
        result = await hass.config_entries.subentries.async_configure(
            result["flow_id"],
            {
                "name": "Guide",
                "urls": [
                    "https://bad.invalid/guide.xml",
                    "https://good.invalid/guide.xml",
                ],
                "refresh_hours": 6,
                "priority": 50,
            },
        )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    subentry = next(iter(entry.subentries.values()))
    assert subentry.title == "Guide"
    assert subentry.data["urls"][1] == "https://good.invalid/guide.xml"
    assert "name" not in subentry.data


async def test_tvheadend_subentry(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    """Tvheadend: credentials, then the recording profile."""
    entry = await _entry(hass)
    aioclient_mock.get(f"{TVH}/comet/poll", status=401)
    aioclient_mock.get(f"{TVH}/api/serverinfo", status=401)
    result = await hass.config_entries.subentries.async_init(
        (entry.entry_id, "tvheadend"), context={"source": config_entries.SOURCE_USER}
    )
    user_input = {
        "name": "Tvheadend",
        "host": "tvh.local",
        "username": "ha",
        "password": "secret",
        "verify_ssl": True,
        "use_epg": True,
        "use_dvr": True,
        "refresh_hours": 1,
        "priority": 20,
    }
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"], user_input
    )
    assert result["errors"] == {"base": "invalid_auth"}

    aioclient_mock.clear_requests()
    aioclient_mock.get(
        f"{TVH}/comet/poll",
        json={"messages": [{"notificationClass": "accessUpdate", "username": "ha"}]},
    )
    aioclient_mock.get(f"{TVH}/api/serverinfo", json={"sw_version": "4.3"})
    aioclient_mock.get(
        f"{TVH}/api/dvr/config/grid",
        json={"entries": [{"uuid": "profile-1", "name": "Serien"}]},
    )
    with patch("custom_components.tv_planner.async_setup_entry", return_value=True):
        result = await hass.config_entries.subentries.async_configure(
            result["flow_id"], user_input
        )
        assert result["step_id"] == "dvr"
        result = await hass.config_entries.subentries.async_configure(
            result["flow_id"], {"dvr_profile": "profile-1", "comment_tag": "tv_planner"}
        )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    data = next(iter(entry.subentries.values())).data
    assert data["dvr_profile"] == "profile-1"
    assert "dedup" not in data
    assert data["password"] == "secret"


async def test_satip_subentry_validation(hass: HomeAssistant) -> None:
    """Invalid transponder lines are rejected before connecting."""
    entry = await _entry(hass)
    with patch(
        "custom_components.tv_planner.config_flow.async_discover",
        return_value=[{"host": "192.0.2.10", "server": "SAT>IP", "location": ""}],
    ):
        result = await hass.config_entries.subentries.async_init(
            (entry.entry_id, "satip"), context={"source": config_entries.SOURCE_USER}
        )
    assert result["type"] is FlowResultType.FORM
    user_input = {
        "name": "SAT>IP",
        "host": "192.0.2.10",
        "port": 554,
        "transport": "udp",
        "transponders": "11494,x,dvbs2,22000",
        "dwell_seconds": 30,
        "scan_window_start": 3,
        "scan_window_end": 5,
        "refresh_hours": 24,
        "skip_while_recording": True,
        "priority": 30,
    }
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"], user_input
    )
    assert result["errors"] == {"transponders": "invalid_transponders"}
    with (
        patch(
            "custom_components.tv_planner.sources.satip.SatIpSource.async_test",
            return_value=0,
        ),
        patch("custom_components.tv_planner.async_setup_entry", return_value=True),
    ):
        result = await hass.config_entries.subentries.async_configure(
            result["flow_id"], {**user_input, "transponders": "11494,h,dvbs2,22000"}
        )
    assert result["type"] is FlowResultType.CREATE_ENTRY
