"""Integration tests: set-up, entities, websocket API, rules and recorder."""

from __future__ import annotations

import json
import time
from typing import Any
from urllib.parse import parse_qs

from homeassistant.config_entries import ConfigSubentryData
from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr, issue_registry as ir
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry
from pytest_homeassistant_custom_component.test_util.aiohttp import (
    AiohttpClientMocker,
    AiohttpClientMockResponse,
)

from custom_components.tv_planner.const import (
    DOMAIN,
    OPT_RULES_ADMIN_ONLY,
    TVH_RETENTION_FOREVER,
    TVH_RETENTION_ON_REMOVE,
)
from custom_components.tv_planner.diagnostics import (
    async_get_config_entry_diagnostics,
)

from .conftest import make_xmltv

XMLTV_URL = "https://epg.example.invalid/guide.xml"
TVH = "http://tvh.local:9981"


def xmltv_subentry(priority: int = 50) -> ConfigSubentryData:
    """XMLTV source."""
    return ConfigSubentryData(
        data={"urls": [XMLTV_URL], "priority": priority, "refresh_hours": 6},
        subentry_type="xmltv",
        title="Online guide",
        unique_id=None,
    )


def tvh_subentry() -> ConfigSubentryData:
    """Tvheadend source with recorder."""
    return ConfigSubentryData(
        data={
            "host": "tvh.local",
            "username": "",
            "password": "",
            "use_epg": True,
            "use_dvr": True,
            "priority": 20,
            "comment_tag": "tv_planner",
        },
        subentry_type="tvheadend",
        title="Tvheadend",
        unique_id=None,
    )


async def setup_entry(
    hass: HomeAssistant,
    subentries: list[ConfigSubentryData],
    options: dict[str, Any] | None = None,
) -> MockConfigEntry:
    """Create and set up the entry, wait for the first refresh."""
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="TV Planner",
        data={},
        options=options or {},
        subentries_data=subentries,
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    return entry


async def receive_result(client) -> tuple[list[dict[str, Any]], dict[str, Any]]:
    """Read messages until a result arrives; return (events, result)."""
    events = []
    while True:
        message = await client.receive_json()
        if message["type"] == "result":
            return events, message
        events.append(message)


class FakeTvheadend:
    """Answers the Tvheadend API calls used by the integration."""

    def __init__(self, now: int) -> None:
        self.now = now
        self.hour = now - now % 3600
        self.upcoming: list[dict[str, Any]] = []
        self.posts: list[tuple[str, dict[str, Any]]] = []
        self.retention = TVH_RETENTION_ON_REMOVE
        self.autorecs: list[dict[str, Any]] = []
        self.log: dict[str, list[dict[str, Any]]] = {
            "grid_finished": [],
            "grid_removed": [],
            "grid_failed": [],
        }

    def register(self, mock: AiohttpClientMocker) -> None:
        mock.get(f"{TVH}/api/serverinfo", json={"sw_version": "4.3"})
        mock.get(
            f"{TVH}/api/channel/grid",
            json={
                "entries": [
                    {
                        "uuid": "uuid-ard",
                        "name": "Das Erste HD",
                        "number": 1,
                        "enabled": True,
                    },
                    {
                        "uuid": "uuid-arte",
                        "name": "arte HD",
                        "number": 7,
                        "enabled": True,
                    },
                ]
            },
        )
        mock.get(f"{TVH}/api/epg/events/grid", side_effect=self._events)
        mock.get(f"{TVH}/api/dvr/config/grid", side_effect=self._profiles)
        mock.get(f"{TVH}/api/dvr/autorec/grid", side_effect=self._autorecs)
        mock.get(f"{TVH}/api/dvr/entry/grid_upcoming", side_effect=self._upcoming)
        for grid in self.log:
            mock.get(f"{TVH}/api/dvr/entry/{grid}", side_effect=self._log)
        for path in (
            "api/dvr/autorec/create",
            "api/dvr/entry/create_by_event",
            "api/dvr/entry/create",
            "api/idnode/delete",
            "api/idnode/save",
            "api/dvr/entry/stop",
        ):
            mock.post(f"{TVH}/{path}", side_effect=self._post)

    async def _events(self, method, url, data):
        channel = url.query.get("channel")
        entries = []
        if channel in (None, "uuid-ard") and int(url.query.get("start", 0)) == 0:
            for index in range(-1, 6):
                start = self.hour + index * 3600
                entries.append(
                    {
                        "eventId": 1000 + index,
                        "channelUuid": "uuid-ard",
                        "start": start,
                        "stop": start + 3600,
                        "title": "Tatort" if index == 1 else f"TVH {index}",
                        "subtitle": "Folge",
                        "description": "Beschreibung",
                        "genre": [16],
                    }
                )
        return AiohttpClientMockResponse(
            method, url, json={"entries": entries, "totalCount": len(entries)}
        )

    async def _profiles(self, method, url, data):
        entries = [
            {"uuid": "profile-default", "name": "", "retention-days": self.retention},
            {"uuid": "profile-other", "name": "Other", "retention-days": 31},
        ]
        return AiohttpClientMockResponse(method, url, json={"entries": entries})

    async def _autorecs(self, method, url, data):
        return AiohttpClientMockResponse(method, url, json={"entries": self.autorecs})

    async def _log(self, method, url, data):
        entries = self.log[url.path.rsplit("/", 1)[-1]]
        return AiohttpClientMockResponse(method, url, json={"entries": entries})

    async def _upcoming(self, method, url, data):
        return AiohttpClientMockResponse(method, url, json={"entries": self.upcoming})

    async def _post(self, method, url, data):
        data = dict(data or {})
        self.posts.append((url.path, data))
        # Like Tvheadend: a single event needs both fields, even an empty profile.
        if url.path.endswith("create_by_event") and not (
            "config_uuid" in data and data.get("event_id")
        ):
            return AiohttpClientMockResponse(method, url, status=400)
        if url.path.endswith("create") and "conf" not in data:
            return AiohttpClientMockResponse(method, url, status=400)
        if url.path.endswith("create_by_event"):
            return AiohttpClientMockResponse(method, url, json={"uuid": ["dvr-1"]})
        if url.path.endswith("create"):
            return AiohttpClientMockResponse(method, url, json={"uuid": "auto-1"})
        return AiohttpClientMockResponse(method, url, json={})


async def test_xmltv_setup_and_websocket(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, hass_ws_client
) -> None:
    """Programmes from XMLTV reach entities and the websocket API."""
    now = int(time.time())
    aioclient_mock.get(XMLTV_URL, text=make_xmltv(now))
    entry = await setup_entry(hass, [xmltv_subentry()])

    registry = dr.async_get(hass)
    hub_device = registry.async_get_device(identifiers={(DOMAIN, entry.entry_id)})
    source_id = next(iter(entry.subentries))
    source_device = registry.async_get_device(identifiers={(DOMAIN, source_id)})
    assert hub_device is not None
    assert source_device is not None
    assert source_device.via_device_id == hub_device.id
    assert source_device.config_entries_subentries[entry.entry_id] == {source_id}

    state = hass.states.get("sensor.tv_planner_programme_data")
    assert state is not None
    assert state.state == "ok"
    assert state.attributes["channels"] == 2
    assert hass.states.get("todo.tv_planner_favorites") is not None
    assert hass.states.get("calendar.tv_planner_favorites") is not None
    assert hass.states.get("event.tv_planner_programme") is not None
    assert hass.states.get("binary_sensor.tv_planner_recording") is None

    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "tv_planner/info"})
    info = (await client.receive_json())["result"]
    assert [c["key"] for c in info["channels"]] == ["daserste", "zdf"]
    assert info["dvr"] is False
    assert info["can_edit"] is True

    await client.send_json_auto_id({"type": "tv_planner/subscribe"})
    assert (await client.receive_json())["success"]

    await client.send_json_auto_id(
        {"type": "tv_planner/programmes", "start": now, "end": now + 3 * 3600}
    )
    result = (await client.receive_json())["result"]
    tatort = next(p for p in result["channels"]["daserste"] if p["t"] == "Tatort")
    assert "f" not in tatort

    await client.send_json_auto_id(
        {
            "type": "tv_planner/rule/add",
            "rule_type": "favorite",
            "programme_id": tatort["id"],
            "channel": None,
        }
    )
    events, added = await receive_result(client)
    assert added["success"], added
    assert any("rules" in e["event"]["what"] for e in events)

    await client.send_json_auto_id(
        {"type": "tv_planner/programme", "programme_id": tatort["id"]}
    )
    detail = (await receive_result(client))[1]["result"]
    assert detail["f"]["fav"]
    assert detail["d"].startswith("Beschreibung")
    assert detail["can_record"] is False

    await hass.async_block_till_done()
    todo = hass.states.get("todo.tv_planner_favorites")
    assert todo.state == "1"

    await client.send_json_auto_id({"type": "tv_planner/search", "query": "tatort"})
    found = (await receive_result(client))[1]["result"]
    assert {f["ch"] for f in found} == {"daserste", "zdf"}

    response = await hass.services.async_call(
        DOMAIN,
        "get_programmes",
        {"channels": ["ZDF"], "query": "Tatort"},
        blocking=True,
        return_response=True,
    )
    assert [p["channel"] for p in response["programmes"]] == ["ZDF"]
    assert response["programmes"][0]["fav"]

    # Recording without a recorder is refused.
    await client.send_json_auto_id(
        {"type": "tv_planner/rule/add", "rule_type": "series", "title": "Tatort"}
    )
    refused = (await receive_result(client))[1]
    assert not refused["success"]


async def test_rules_admin_only(
    hass: HomeAssistant,
    aioclient_mock: AiohttpClientMocker,
    hass_ws_client,
    hass_read_only_access_token,
) -> None:
    """Non-admins cannot change rules when the option is set."""
    aioclient_mock.get(XMLTV_URL, text=make_xmltv())
    await setup_entry(hass, [xmltv_subentry()], {OPT_RULES_ADMIN_ONLY: True})
    client = await hass_ws_client(hass, hass_read_only_access_token)
    await client.send_json_auto_id({"type": "tv_planner/info"})
    assert (await client.receive_json())["result"]["can_edit"] is False
    await client.send_json_auto_id(
        {"type": "tv_planner/rule/add", "rule_type": "favorite", "title": "Tatort"}
    )
    result = await client.receive_json()
    assert result["error"]["code"] == "unauthorized"


async def test_tvheadend_recorder(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, hass_ws_client
) -> None:
    """Series and single recordings are created on Tvheadend."""
    now = int(time.time())
    tvh = FakeTvheadend(now)
    tvh.register(aioclient_mock)
    aioclient_mock.get(XMLTV_URL, text=make_xmltv(now))
    entry = await setup_entry(hass, [xmltv_subentry(), tvh_subentry()])
    hub = entry.runtime_data

    # Das Erste is merged from both sources; Tvheadend (priority 20) wins.
    channel = hub.channel("daserste")
    assert {m[0] for m in channel.members} == set(entry.subentries)
    current = hub.programme_at("daserste", now)
    assert current.title.startswith("TVH") or current.title == "Tatort"
    assert hub.channel("arte") is not None

    # Series recording for all channels.
    result = await hass.services.async_call(
        DOMAIN,
        "add_rule",
        {"type": "series", "title": "Tatort*"},
        blocking=True,
        return_response=True,
    )
    rule_id = result["rule_id"]
    path, data = tvh.posts[-1]
    assert path == "/api/dvr/autorec/create"
    conf = json.loads(data["conf"])
    assert conf["title"] == "^Tatort"
    assert conf["name"] == "Tatort"
    assert conf["comment"] == f"tv_planner:{rule_id}"
    assert "channel" not in conf

    # Single recording of a Tvheadend EPG event.
    hour = now - now % 3600
    client = await hass_ws_client(hass)
    await client.send_json_auto_id(
        {
            "type": "tv_planner/rule/add",
            "rule_type": "once",
            "programme_id": f"daserste:{hour + 3600}",
        }
    )
    assert (await client.receive_json())["success"]
    path, data = tvh.posts[-1]
    assert path == "/api/dvr/entry/create_by_event"
    assert int(data["event_id"]) == 1001
    assert data["config_uuid"] == ""

    # Tvheadend reports the timer as scheduled.
    tvh.upcoming = [
        {
            "uuid": "dvr-1",
            "channel": "uuid-ard",
            "channelname": "Das Erste HD",
            "start": hour + 3600,
            "stop": hour + 7200,
            "disp_title": "Tatort",
            "sched_status": "scheduled",
            "comment": "tv_planner:x",
        }
    ]
    await hub.async_refresh()
    await hass.async_block_till_done()
    item = hub.programme("daserste", hour + 3600)
    flags = hub.flags("daserste", item)
    assert flags["rec"] == "scheduled"
    assert flags["series"] == rule_id
    assert flags["once"]
    assert hass.states.get("binary_sensor.tv_planner_recording").state == "off"
    assert (
        hass.states.get("sensor.tv_planner_next_recording").attributes["title"]
        == "Tatort"
    )
    assert hass.states.get("todo.tv_planner_series_recordings").state == "1"

    # Removing the series rule deletes the autorec.
    await hass.services.async_call(
        DOMAIN, "remove_rule", {"rule_id": rule_id}, blocking=True
    )
    path, data = tvh.posts[-1]
    assert path == "/api/idnode/delete"
    assert json.loads(data["uuid"]) == ["auto-1"]
    assert rule_id not in hub.rules


async def test_series_dedup(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, hass_ws_client
) -> None:
    """Series rules carry the duplicate handling and can change it later."""
    now = int(time.time())
    tvh = FakeTvheadend(now)
    tvh.register(aioclient_mock)
    entry = await setup_entry(hass, [tvh_subentry()])
    hub = entry.runtime_data
    dvr = hub.dvr
    assert dvr is not None and dvr.dedup == "subtitle"

    # Default of the source: same episode title, compared within the rule.
    result = await hass.services.async_call(
        DOMAIN,
        "add_rule",
        {"type": "series", "title": "Tatort"},
        blocking=True,
        return_response=True,
    )
    first = hub.rules[result["rule_id"]]
    path, data = tvh.posts[-1]
    assert path == "/api/dvr/autorec/create"
    assert json.loads(data["conf"])["record"] == 8
    assert first.dedup == "subtitle"

    # Another mode for one series.
    client = await hass_ws_client(hass)
    hour = now - now % 3600
    await client.send_json_auto_id(
        {
            "type": "tv_planner/rule/add",
            "rule_type": "series",
            "programme_id": f"daserste:{hour}",
            "dedup": "description",
        }
    )
    response = await client.receive_json()
    assert response["success"]
    second = hub.rules[response["result"]["id"]]
    assert json.loads(tvh.posts[-1][1]["conf"])["record"] == 9
    assert second.dedup == "description"

    # The programme details show the mode of the series.
    await client.send_json_auto_id(
        {"type": "tv_planner/programme", "programme_id": f"daserste:{hour}"}
    )
    detail = (await client.receive_json())["result"]
    assert detail["f"]["series"] == second.id
    assert detail["dedup"] == "description"

    # Changing it updates the autorec on Tvheadend.
    await client.send_json_auto_id(
        {"type": "tv_planner/rule/update", "rule_id": second.id, "dedup": "off"}
    )
    assert (await client.receive_json())["success"]
    path, data = tvh.posts[-1]
    assert path == "/api/idnode/save"
    assert json.loads(data["node"]) == {"uuid": "auto-1", "record": 0}
    assert second.dedup == "off"

    # Series rules from before 0.1.4 get the default once.
    first.dedup = None
    tvh.posts.clear()
    await hub._async_poll_dvr(dvr)
    assert (
        "/api/idnode/save",
        {"node": json.dumps({"uuid": "auto-1", "record": 8})},
    ) in [(path, dict(data)) for path, data in tvh.posts]
    assert first.dedup == "subtitle"
    tvh.posts.clear()
    await hub._async_poll_dvr(dvr)
    assert not [p for p, _ in tvh.posts if p == "/api/idnode/save"]


async def test_retention_issue_and_diagnostics(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    """A recording profile that forgets old recordings raises a repair issue."""
    tvh = FakeTvheadend(int(time.time()))
    tvh.register(aioclient_mock)
    entry = await setup_entry(hass, [tvh_subentry()])
    hub = entry.runtime_data
    dvr = hub.dvr
    issues = ir.async_get(hass)
    issue_id = f"dvr_log_retention_{dvr.id}"

    async def check() -> ir.IssueEntry | None:
        hub._profile_check = 0
        await hub._async_poll_dvr(dvr)
        return issues.async_get_issue(DOMAIN, issue_id)

    issue = await check()
    assert issue is not None
    assert issue.translation_key == "dvr_log_on_remove"

    tvh.retention = 31
    issue = await check()
    assert issue.translation_key == "dvr_log_retention"
    assert issue.translation_placeholders["days"] == "31"

    tvh.retention = TVH_RETENTION_FOREVER
    assert await check() is None

    tvh.autorecs = [
        {"uuid": "a", "title": "^X$", "comment": "ha:123", "record": 8},
        {"uuid": "b", "title": "^Y$", "comment": "tv_planner:abc", "record": "8"},
    ]
    diag = await async_get_config_entry_diagnostics(hass, entry)
    recorder = diag["recorder"]
    assert recorder["dedup_default"] == "subtitle"
    assert recorder["profile"] == {
        "default": True,
        "retention": TVH_RETENTION_FOREVER,
        "removal": None,
    }
    assert [r["tv_planner"] for r in recorder["series_rules"]] == [False, True]
    assert [r["record"] for r in recorder["series_rules"]] == [8, 8]
    dump = json.dumps(diag)
    assert all("title" not in source for source in diag["sources"])
    for private in ("tvh.local", "profile-default", "^X$", "ha:123", "abc"):
        assert private not in dump


async def test_options_channels(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    """Choosing channels changes order and the source filter."""
    aioclient_mock.get(XMLTV_URL, text=make_xmltv())
    entry = await setup_entry(hass, [xmltv_subentry()])

    result = await hass.config_entries.options.async_init(entry.entry_id)
    assert result["type"] == "menu"
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {"next_step_id": "channels"}
    )
    assert result["step_id"] == "channels"
    result = await hass.config_entries.options.async_configure(
        result["flow_id"],
        {"channels": ["zdf", "daserste"], "channel_sort": "selection"},
    )
    assert result["type"] == "create_entry"
    await hass.async_block_till_done(wait_background_tasks=True)
    hub = entry.runtime_data
    assert [c.key for c in hub.channels] == ["zdf", "daserste"]
    assert hub.wanted_keys() >= {"zdf", "daserste"}

    result = await hass.config_entries.options.async_init(entry.entry_id)
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {"next_step_id": "channel"}
    )
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {"channel": "zdf"}
    )
    assert result["step_id"] == "channel_edit"
    result = await hass.config_entries.options.async_configure(
        result["flow_id"],
        {"name": "ZDF HD", "aliases": [], "offset": 5, "number": "2", "logo": ""},
    )
    assert result["type"] == "create_entry"
    await hass.async_block_till_done(wait_background_tasks=True)
    hub = entry.runtime_data
    zdf = hub.channel("zdf")
    assert (zdf.name, zdf.number, zdf.offset) == ("ZDF HD", "2", 5)
    assert all(p.start % 3600 == 300 for p in hub.programmes["zdf"])


@pytest.mark.parametrize("status", [500])
async def test_source_error_keeps_cache(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, status: int
) -> None:
    """A failing source is reported but does not break set-up."""
    aioclient_mock.get(XMLTV_URL, status=status)
    entry = await setup_entry(hass, [xmltv_subentry()])
    state = hass.states.get("sensor.tv_planner_programme_data")
    assert state.state == "error"
    source = next(iter(entry.runtime_data.sources.values()))
    assert "HTTP 500" in source.last_error
    assert parse_qs("") == {}
