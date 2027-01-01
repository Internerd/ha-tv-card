"""Tests for the XMLTV and M3U parsers and the rule matcher."""

from __future__ import annotations

import gzip
import time

from custom_components.tv_planner.conflicts import Conflict, find_conflicts
from custom_components.tv_planner.models import display_name, normalize_name
from custom_components.tv_planner.rules import (
    Rule,
    pattern_from_regex,
    pattern_text,
    pattern_to_regex,
    tvheadend_regex,
)
from custom_components.tv_planner.sources.m3u import parse_m3u
from custom_components.tv_planner.sources.xmltv import parse_xmltv, parse_xmltv_time

from .conftest import make_xmltv


def test_xmltv_time() -> None:
    """Offsets are applied."""
    assert parse_xmltv_time("20260101200000 +0100") == parse_xmltv_time(
        "20260101190000 +0000"
    )
    assert parse_xmltv_time("20260101190000") == parse_xmltv_time("20260101190000 Z")
    assert parse_xmltv_time("garbage") is None


def test_normalize_name() -> None:
    """Channel names from different sources meet."""
    assert normalize_name("Das Erste HD") == "daserste"
    assert normalize_name("DasErste.de") == "daserste"
    assert normalize_name("DE - Das Erste") == "daserste"
    assert normalize_name("SAT.1 HD") == normalize_name("Sat.1")
    assert normalize_name("ProSieben MAXX") == "prosiebenmaxx"
    assert normalize_name("Welt") == normalize_name("WELT HD")


def test_display_name() -> None:
    """Country prefixes of IPTV guides are not shown."""
    assert display_name("DE - Das Erste") == "Das Erste"
    assert display_name("AT: ORF 1") == "ORF 1"
    assert display_name("n-tv") == "n-tv"
    assert display_name("ZDF") == "ZDF"


def test_parse_xmltv_filters() -> None:
    """Placeholders are dropped, unwanted channels skipped, gzip works."""
    now = int(time.time())
    raw = gzip.compress(make_xmltv(now).encode())
    data = parse_xmltv(raw, now - 3 * 3600, now + 20 * 3600, wanted_keys={"zdf"})
    assert set(data.channels) == {"DasErste.de", "ZDF.de"}
    assert set(data.programmes) == {"ZDF.de"}
    titles = [p.title for p in data.programmes["ZDF.de"]]
    assert "No Data" not in titles
    first = data.programmes["ZDF.de"][0]
    assert first.episode == "S2 E5"
    assert first.categories == ("Krimi",)
    assert data.channels["ZDF.de"].logo.endswith("ZDF.de.png")
    all_data = parse_xmltv(raw, now - 3 * 3600, now + 20 * 3600)
    assert set(all_data.programmes) == {"DasErste.de", "ZDF.de"}


def test_parse_m3u() -> None:
    """Header guide URL and channel attributes."""
    text = (
        '#EXTM3U url-tvg="https://example.invalid/a.xml.gz,https://example.invalid/b.xml"\n'
        '#EXTINF:-1 tvg-id="DasErste.de" tvg-logo="https://example.invalid/1.png" '
        'tvg-chno="1" group-title="TV",Das Erste HD\n'
        "http://example.invalid/stream/1\n"
        "#EXTINF:-1,ZDF\nhttp://example.invalid/stream/2\n"
    )
    channels, urls = parse_m3u(text)
    assert urls == ["https://example.invalid/a.xml.gz", "https://example.invalid/b.xml"]
    assert [c.ref for c in channels] == ["DasErste.de", "ZDF"]
    assert channels[0].number == "1"
    assert "daserste" in channels[0].match_keys()


def test_patterns() -> None:
    """Wildcards."""
    assert pattern_to_regex("Tatort") == "^Tatort$"
    assert pattern_to_regex("Tatort*") == "^Tatort"
    assert pattern_to_regex("*Tatort*") == "Tatort"
    assert tvheadend_regex("C.S.I. *") == "^C\\.S\\.I\\. "
    assert pattern_to_regex("Tatort**") == "^Tatort"
    assert tvheadend_regex("a***b") == "^a.*b$"
    # Back from Tvheadend: anchors say where the title may continue.
    for pattern in ("Tatort", "Tatort*", "*Tatort*", "Dr. *Who", "C.S.I. *"):
        assert pattern_from_regex(tvheadend_regex(pattern)) == pattern.strip()
    assert pattern_from_regex("Tatort") == "*Tatort*"
    assert pattern_from_regex("") == ""
    assert pattern_text(" *Tatort* ") == "Tatort"
    assert pattern_text("Dr.*Who") == "Dr. Who"
    rule = Rule(type="favorite", title="tatort*")
    assert rule.matches("daserste", 0, "Tatort: Der Fall")
    assert not rule.matches("daserste", 0, "Polizeiruf 110")
    exact = Rule(type="series", title="Tatort", channel="daserste")
    assert exact.matches("daserste", 0, "Tatort")
    assert not exact.matches("zdf", 0, "Tatort")
    once = Rule(type="once", title="Tatort", channel="daserste", start=1000, stop=2000)
    assert once.matches("daserste", 1000, "Anything")
    assert once.matches("daserste", 1300, "tatort")
    assert not once.matches("daserste", 1300, "Other")
    assert once.expired(10_000)
    assert not exact.expired(10_000)


def test_find_conflicts() -> None:
    """Recordings on one transponder share a tuner; spans merge."""
    hour = 3600
    entries = [
        {"uuid": "a", "start": 20 * hour, "stop": 22 * hour, "mux": "m1"},
        {"uuid": "b", "start": 20 * hour, "stop": 21 * hour, "mux": "m1"},
        {"uuid": "c", "start": 21 * hour, "stop": 23 * hour, "mux": "m2"},
    ]

    def mux(entry):
        return entry["mux"]

    assert find_conflicts(entries, 2, mux) == []
    entries.append(
        {"uuid": "d", "start": 21 * hour + 1800, "stop": 23 * hour, "mux": "m3"}
    )
    assert find_conflicts(entries, 2, mux) == [
        Conflict(21 * hour + 1800, 22 * hour, ["a", "c", "d"], 3)
    ]
    # One tuner: a and b fit together; from c on two or three transponders
    # are needed until c and d end.
    assert find_conflicts(entries, 1, mux) == [
        Conflict(21 * hour, 23 * hour, ["a", "c", "d"], 3)
    ]
    assert find_conflicts(entries, 3, mux) == []
