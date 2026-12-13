"""Recordings library: media server files described by the recording log."""

from __future__ import annotations

from datetime import UTC, datetime
import json
import time
from typing import Any
from unittest.mock import patch

from homeassistant.components.media_player import BrowseError, BrowseMedia
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import MockConfigEntry
from pytest_homeassistant_custom_component.test_util.aiohttp import (
    AiohttpClientMocker,
)

from custom_components.tv_planner.const import OPT_LIBRARY
from custom_components.tv_planner.diagnostics import (
    async_get_config_entry_diagnostics,
)
from custom_components.tv_planner.library import (
    LibraryFile,
    match_files,
    normalize,
    parse_name,
)

from .conftest import make_xmltv
from .test_init import (
    XMLTV_URL,
    FakeTvheadend,
    receive_result,
    setup_entry,
    tvh_subentry,
    xmltv_subentry,
)

ROOT = "media-source://dlna_dms/recordings"
BROWSE = "custom_components.tv_planner.library.async_browse_media"


def folder(uri: str, title: str, children: list[BrowseMedia]) -> BrowseMedia:
    """A media server folder."""
    return BrowseMedia(
        media_class="directory",
        media_content_id=uri,
        media_content_type="object.container.storageFolder",
        title=title,
        can_play=False,
        can_expand=True,
        children=children,
    )


def video(uri: str, title: str) -> BrowseMedia:
    """A playable file."""
    return BrowseMedia(
        media_class="video",
        media_content_id=uri,
        media_content_type="video/mpeg",
        title=title,
        can_play=True,
        can_expand=False,
    )


def local(*args: int) -> int:
    """Epoch of a wall-clock time in Home Assistant's time zone."""
    return int(datetime(*args, tzinfo=dt_util.get_default_time_zone()).timestamp())


TREE = {
    ROOT: folder(
        ROOT,
        "Recordings",
        [folder(f"{ROOT}/:1", "Filme", []), folder(f"{ROOT}/:2", "Serien", [])],
    ),
    f"{ROOT}/:1": folder(
        f"{ROOT}/:1",
        "Filme",
        [
            video(f"{ROOT}/:1$1", "Der Film - 2026-12-01 2015 - arte"),
            video(f"{ROOT}/:1$2", "Urlaubsvideo"),
        ],
    ),
    f"{ROOT}/:2": folder(
        f"{ROOT}/:2", "Serien", [folder(f"{ROOT}/:2$1", "Tatort", [])]
    ),
    f"{ROOT}/:2$1": folder(
        f"{ROOT}/:2$1",
        "Tatort",
        [
            video(f"{ROOT}/:2$1$1", "Tatort - 2026-11-29 2015 - Das Erste HD"),
            # Cut by a script and renamed: found by title and start time.
            video(f"{ROOT}/:2$1$2", "Tatort (geschnitten) 2026-11-22 20.15"),
        ],
    ),
}


async def fake_browse(hass: HomeAssistant, uri: str, **kwargs: Any) -> BrowseMedia:
    """Answer like the media source integration."""
    if uri not in TREE:
        raise BrowseError("Unknown folder")
    return TREE[uri]


def log_entry(**kwargs: Any) -> dict[str, Any]:
    """A Tvheadend recording log entry."""
    start = kwargs.pop("start")
    entry = {
        "uuid": kwargs.pop("uuid"),
        "channel": "uuid-ard",
        "channelname": "Das Erste HD",
        "start": start,
        "stop": start + 5400,
        "disp_title": "Tatort",
        "genre": [16],
        "sched_status": "completed",
    }
    entry.update(kwargs)
    return entry


def test_parse_name_and_normalize() -> None:
    """File names carry title, start and channel."""
    tz = UTC
    title, start, channel = parse_name("Der Film - 2026-12-01 2015 - arte", tz)
    assert (title, channel) == ("Der Film", "arte")
    assert start == int(datetime(2026, 12, 1, 20, 15, tzinfo=tz).timestamp())
    assert parse_name("Urlaubsvideo", tz) == ("Urlaubsvideo", None, None)
    assert parse_name("Show 2026-13-40 2599", tz)[1] is None
    assert normalize("Tatort: Lucys  Geburtstag!") == "tatort lucys geburtstag"


def test_match_files() -> None:
    """By file name first, then title and time, then a unique title."""
    tz = UTC
    start = int(datetime(2026, 11, 29, 20, 15, tzinfo=tz).timestamp())
    log = [
        {"basename": "Tatort - 2026-11-29 2015 - ARD", "title": "Tatort", "start": 1},
        {"basename": "x", "title": "Tatort", "start": start + 60},
        {"basename": "y", "title": "Polizeiruf 110", "start": 5},
        {"basename": "z", "title": "Kaputt", "start": 7, "failed": True},
    ]
    files = [
        LibraryFile("a", "Tatort - 2026-11-29 2015 - ARD", (), "video/mpeg", None),
        LibraryFile("b", "Tatort 2026-11-29 20-15", (), "video/mpeg", None),
        LibraryFile("c", "polizeiruf 110", (), "video/mpeg", None),
        LibraryFile("d", "Kaputt", (), "video/mpeg", None),
        LibraryFile("e", "Tatort 2026-10-01 20-15", (), "video/mpeg", None),
    ]
    found = {file.uri: entry for file, entry in match_files(files, log, tz)}
    assert found["a"] is log[0]
    assert found["b"] is log[1]
    assert found["c"] is log[2]
    assert found["d"] is None
    assert found["e"] is None


async def test_recordings_library(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, hass_ws_client
) -> None:
    """The card gets files with their programme data, schedule and series."""
    now = int(time.time())
    hour = now - now % 3600
    tvh = FakeTvheadend(now)
    tvh.register(aioclient_mock)
    tvh.log["grid_removed"] = [
        log_entry(
            uuid="log-1",
            start=local(2026, 11, 29, 20, 15),
            filename="/rec/roh/Tatort - 2026-11-29 2015 - Das Erste HD.ts",
            disp_subtitle="Folge A",
            episode_disp="Season 1.Episode 2",
            disp_description="Ein Fall.",
            autorec="auto-1",
            image="https://img.example.invalid/a.jpg",
        ),
        log_entry(
            uuid="log-2",
            start=local(2026, 11, 22, 20, 14),
            filename="/rec/roh/Tatort - 2026-11-22 2014 - Das Erste HD.ts",
            disp_subtitle="Folge B",
            autorec="auto-1",
            image="imagecache/12",
            watched=now - 100,
        ),
    ]
    tvh.log["grid_failed"] = [
        log_entry(uuid="log-3", start=now - 86400, status="Time missed"),
        log_entry(uuid="log-4", start=now - 40 * 86400, status="Time missed"),
    ]
    tvh.autorecs = [
        {
            "uuid": "auto-2",
            "title": "^Polizeiruf 110$",
            "comment": "",
            "enabled": True,
            "record": 9,
        }
    ]
    tvh.upcoming = [
        {
            "uuid": "dvr-9",
            "channel": "uuid-ard",
            "channelname": "Das Erste HD",
            "start": hour + 3600,
            "stop": hour + 7200,
            "disp_title": "Tatort",
            "sched_status": "recording",
            "autorec": "auto-1",
        }
    ]
    aioclient_mock.get(XMLTV_URL, text=make_xmltv(now))
    with patch(BROWSE, side_effect=fake_browse):
        entry = await setup_entry(
            hass, [xmltv_subentry(), tvh_subentry()], options={OPT_LIBRARY: ROOT}
        )
        hub = entry.runtime_data
        result = await hass.services.async_call(
            "tv_planner",
            "add_rule",
            {"type": "series", "title": "Tatort"},
            blocking=True,
            return_response=True,
        )
        rule_id = result["rule_id"]
        tvh.autorecs.append(
            {
                "uuid": "auto-1",
                "title": "^Tatort$",
                "comment": f"tv_planner:{rule_id}",
                "enabled": True,
                "record": 8,
            }
        )
        await hub.async_refresh()
        await hass.async_block_till_done()

        client = await hass_ws_client(hass)
        await client.send_json_auto_id({"type": "tv_planner/recordings"})
        _events, msg = await receive_result(client)
        assert msg["success"], msg
        data = msg["result"]

    assert data["configured"] is True
    assert data["error"] is None
    items = {item["id"]: item for item in data["items"]}
    assert set(items) == {
        "Filme/Der Film - 2026-12-01 2015 - arte",
        "Filme/Urlaubsvideo",
        "Serien/Tatort/Tatort - 2026-11-29 2015 - Das Erste HD",
        "Serien/Tatort/Tatort (geschnitten) 2026-11-22 20.15",
    }
    first = items["Serien/Tatort/Tatort - 2026-11-29 2015 - Das Erste HD"]
    assert first["subtitle"] == "Folge A"
    assert first["episode"] == "Season 1.Episode 2"
    assert first["description"] == "Ein Fall."
    assert first["channel"] == "daserste"
    assert first["series"] == "auto-1"
    assert first["series_title"] == "Tatort"
    assert first["image"] == "https://img.example.invalid/a.jpg"
    assert first["folder"] == ["Serien", "Tatort"]
    assert first["uri"] == f"{ROOT}/:2$1$1"
    assert first["watched"] is False
    cut = items["Serien/Tatort/Tatort (geschnitten) 2026-11-22 20.15"]
    assert cut["subtitle"] == "Folge B"
    assert cut["image"] is None
    assert cut["watched"] is True
    film = items["Filme/Der Film - 2026-12-01 2015 - arte"]
    assert (film["title"], film["channel_name"]) == ("Der Film", "arte")
    assert film["start"] == local(2026, 12, 1, 20, 15)
    assert "subtitle" not in film
    assert items["Filme/Urlaubsvideo"]["start"] is None
    assert "/rec/" not in str(data)

    assert [f["status"] for f in data["failed"]] == ["Time missed"]

    # Diagnostics count the files, without names or server addresses.
    with patch(BROWSE, side_effect=fake_browse):
        diag = await async_get_config_entry_diagnostics(hass, entry)
    recorded = diag["library"].pop("recorded_by_series")
    assert recorded["status"] == {"unknown": 2, "Time missed": 2}
    tatort = recorded["rules"]["auto-1"]
    assert (tatort["log"], tatort["failed"], tatort["files"]) == (2, 0, 2)
    assert tatort["first_days_ago"] >= 0
    # Log entries without a rule are counted together.
    assert recorded["rules"]["none"]["failed"] == 2
    assert diag["library"] == {
        "source": "dlna_dms",
        "error": None,
        "log_error": None,
        "files": 4,
        "described": 2,
        "in_folders": 4,
        "series": 2,
        "failed": 1,
    }
    assert "Tatort" not in str(diag)
    series = {s["title"]: s for s in data["series"]}
    assert series["Tatort"]["rule"] == rule_id
    assert series["Tatort"]["dedup"] == "subtitle"
    assert series["Polizeiruf 110"]["rule"] is None
    assert series["Polizeiruf 110"]["dedup"] == "description"

    (upcoming,) = data["upcoming"]
    assert upcoming["status"] == "recording"
    assert upcoming["channel"] == "daserste"
    assert upcoming["series"] == "auto-1"
    assert upcoming["programme_id"] == f"daserste:{hour + 3600}"
    assert data["can_edit"] is True

    # Seen/new marks are kept in Home Assistant.
    with patch(BROWSE, side_effect=fake_browse):
        await client.send_json_auto_id(
            {
                "type": "tv_planner/recording/watched",
                "ids": [first["id"], cut["id"]],
                "watched": True,
            }
        )
        _events, msg = await receive_result(client)
        assert msg["success"]
        await client.send_json_auto_id(
            {
                "type": "tv_planner/recording/watched",
                "ids": [cut["id"]],
                "watched": False,
            }
        )
        _events, msg = await receive_result(client)
        await client.send_json_auto_id({"type": "tv_planner/recordings"})
        _events, msg = await receive_result(client)
    items = {item["id"]: item for item in msg["result"]["items"]}
    assert items[first["id"]]["watched"] is True
    assert items[cut["id"]]["watched"] is False

    # Stop the running recording.
    await client.send_json_auto_id({"type": "tv_planner/timer/stop", "uuid": "dvr-9"})
    _events, msg = await receive_result(client)
    assert msg["success"], msg
    assert tvh.posts[-1][0] == "/api/dvr/entry/stop"
    await client.send_json_auto_id({"type": "tv_planner/timer/stop", "uuid": "nope"})
    _events, msg = await receive_result(client)
    assert msg["error"]["code"] == "not_found"


async def test_library_not_configured_and_errors(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, hass_ws_client
) -> None:
    """Without a media server the card says so; a broken one reports an error."""
    now = int(time.time())
    aioclient_mock.get(XMLTV_URL, text=make_xmltv(now))
    entry = await setup_entry(hass, [xmltv_subentry()])
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "tv_planner/recordings"})
    _events, msg = await receive_result(client)
    assert msg["result"]["configured"] is False
    assert msg["result"]["dvr"] is False

    hass.config_entries.async_update_entry(
        entry, options={OPT_LIBRARY: "media-source://dlna_dms/gone"}
    )
    await hass.async_block_till_done()
    with patch(BROWSE, side_effect=BrowseError("Server offline")):
        await client.send_json_auto_id({"type": "tv_planner/recordings"})
        _events, msg = await receive_result(client)
    assert msg["result"]["configured"] is True
    assert msg["result"]["error"] == "Server offline"


async def test_options_recordings_step(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    """The media server is chosen in the integration options."""
    aioclient_mock.get(XMLTV_URL, text=make_xmltv())
    MockConfigEntry(
        domain="dlna_dms", title="Recordings", data={"source_id": "recordings"}
    ).add_to_hass(hass)
    entry = await setup_entry(hass, [xmltv_subentry()])

    result = await hass.config_entries.options.async_init(entry.entry_id)
    assert "recordings" in result["menu_options"]
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {"next_step_id": "recordings"}
    )
    assert result["type"] is FlowResultType.FORM
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {OPT_LIBRARY: "/media/recordings"}
    )
    assert result["errors"] == {OPT_LIBRARY: "invalid_library"}
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {OPT_LIBRARY: ROOT + "/"}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert entry.options[OPT_LIBRARY] == ROOT


async def test_series_pattern_preview(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, hass_ws_client
) -> None:
    """The card shows what a title with wildcards would record."""
    now = int(time.time())
    tvh = FakeTvheadend(now)
    tvh.register(aioclient_mock)
    aioclient_mock.get(XMLTV_URL, text=make_xmltv(now))
    await setup_entry(hass, [xmltv_subentry(), tvh_subentry()])
    client = await hass_ws_client(hass)

    await client.send_json_auto_id(
        {"type": "tv_planner/rule/preview", "title": "tatort*"}
    )
    _events, msg = await receive_result(client)
    assert msg["success"], msg
    preview = msg["result"]
    assert preview["name"] == "tatort"
    assert preview["too_short"] is False
    assert preview["total"] >= 1
    assert all(item["t"].lower().startswith("tatort") for item in preview["items"])
    assert {t["title"] for t in preview["titles"]} == {"Tatort"}

    await client.send_json_auto_id(
        {"type": "tv_planner/rule/preview", "title": "Tatort*", "channel": "zdf"}
    )
    _events, msg = await receive_result(client)
    assert {item["ch"] for item in msg["result"]["items"]} == {"zdf"}

    await client.send_json_auto_id({"type": "tv_planner/rule/preview", "title": "ta*"})
    _events, msg = await receive_result(client)
    assert msg["result"]["too_short"] is True

    # Two letters and a star would record half the guide.
    posts = len(tvh.posts)
    await client.send_json_auto_id(
        {"type": "tv_planner/rule/add", "rule_type": "series", "title": "ta*"}
    )
    _events, msg = await receive_result(client)
    assert msg["error"]["code"] == "failed"
    assert len(tvh.posts) == posts

    await client.send_json_auto_id(
        {
            "type": "tv_planner/rule/add",
            "rule_type": "series",
            "title": "Tatort*",
            "channel": None,
        }
    )
    _events, msg = await receive_result(client)
    assert msg["success"], msg
    path, data = tvh.posts[-1]
    assert path == "/api/dvr/autorec/create"
    conf = json.loads(data["conf"])
    assert (conf["title"], conf["name"]) == ("^Tatort", "Tatort")
