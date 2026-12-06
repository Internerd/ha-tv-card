"""Shared fixtures."""

from __future__ import annotations

import time

import pytest

pytest_plugins = ["pytest_homeassistant_custom_component"]


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations):
    """Enable custom integrations in all tests."""
    return


def xmltv_time(epoch: int) -> str:
    """Format epoch seconds as XMLTV time (UTC)."""
    return time.strftime("%Y%m%d%H%M%S +0000", time.gmtime(epoch))


def make_xmltv(base: int | None = None) -> str:
    """A small XMLTV guide around ``base`` (default: now)."""
    base = base or int(time.time())
    hour = base - base % 3600
    rows = []
    channels = (("DasErste.de", "Das Erste HD"), ("ZDF.de", "ZDF"))
    for channel_id, _name in channels:
        for index in range(-2, 10):
            start = hour + index * 3600
            title = "Tatort" if index == 1 else f"Show {index}"
            if channel_id == "ZDF.de" and index == 5:
                title = "No Data"
            rows.append(
                f'<programme start="{xmltv_time(start)}" stop="{xmltv_time(start + 3600)}" '
                f'channel="{channel_id}"><title lang="de">{title}</title>'
                f"<sub-title>Folge {index}</sub-title><desc>Beschreibung {index}</desc>"
                f'<category>Krimi</category><episode-num system="xmltv_ns">1.4.</episode-num>'
                "</programme>"
            )
    head = "".join(
        f'<channel id="{cid}"><display-name>{name}</display-name>'
        f'<icon src="https://example.invalid/{cid}.png"/></channel>'
        for cid, name in channels
    )
    return f'<?xml version="1.0" encoding="UTF-8"?><tv>{head}{"".join(rows)}</tv>'
