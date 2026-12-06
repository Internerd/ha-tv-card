"""M3U playlist source: channel list, logos and numbers, EPG via tvg-url."""

from __future__ import annotations

import re
import time

from ..const import (
    CONF_EXTRA_EPG_URLS,
    CONF_PLACEHOLDERS,
    CONF_URL,
    CONF_USE_PLAYLIST_EPG,
    DEFAULT_PLACEHOLDERS,
    DEFAULT_REFRESH_HOURS_XMLTV,
    SOURCE_M3U,
)
from ..models import SourceChannel, SourceData
from . import EpgSource, SourceError
from .xmltv import async_download, async_fetch_first, decompress

_ATTR_RE = re.compile(r'([\w-]+)="([^"]*)"')


def parse_m3u(text: str) -> tuple[list[SourceChannel], list[str]]:
    """Parse an extended M3U playlist.

    Returns the channels and the EPG URLs announced in the header.
    """
    channels: list[SourceChannel] = []
    epg_urls: list[str] = []
    seen: set[str] = set()
    for raw_line in text.splitlines():
        line = raw_line.strip()
        if line.startswith("#EXTM3U"):
            attrs = dict(_ATTR_RE.findall(line))
            for key in ("url-tvg", "x-tvg-url", "tvg-url"):
                for url in attrs.get(key, "").split(","):
                    if url.strip() and url.strip() not in epg_urls:
                        epg_urls.append(url.strip())
        elif line.startswith("#EXTINF"):
            header, _, display = line.partition(",")
            attrs = dict(_ATTR_RE.findall(header))
            name = display.strip() or attrs.get("tvg-name", "").strip()
            tvg_id = attrs.get("tvg-id", "").strip()
            ref = tvg_id or name
            if not ref or ref in seen:
                continue
            seen.add(ref)
            names = tuple(
                n
                for n in (attrs.get("tvg-name", "").strip(), tvg_id)
                if n and n != name
            )
            channels.append(
                SourceChannel(
                    ref=ref,
                    name=name or ref,
                    names=names,
                    logo=attrs.get("tvg-logo") or None,
                    number=attrs.get("tvg-chno") or None,
                )
            )
    return channels, epg_urls


class M3uSource(EpgSource):
    """Channels from an M3U playlist, programmes from its XMLTV guide."""

    kind = SOURCE_M3U
    default_refresh_hours = DEFAULT_REFRESH_HOURS_XMLTV

    async def async_fetch(
        self, earliest: int, latest: int, wanted: set[str] | None
    ) -> SourceData:
        """Download the playlist and the guide it points to."""
        raw, _etag = await async_download(self.hass, self.config[CONF_URL])
        if raw is None:
            raise SourceError("Empty playlist")
        text = decompress(raw).decode("utf-8", errors="replace")
        channels, epg_urls = parse_m3u(text)
        if not channels:
            raise SourceError("No channels in playlist")
        data = SourceData(fetched_at=time.time())
        data.channels = {c.ref: c for c in channels}

        urls = [
            u.strip() for u in self.config.get(CONF_EXTRA_EPG_URLS, []) if u.strip()
        ]
        if self.config.get(CONF_USE_PLAYLIST_EPG, True):
            urls += [u for u in epg_urls if u not in urls]
        if not urls or wanted == set():
            return data

        selected = [
            c for c in channels if wanted is None or wanted.intersection(c.match_keys())
        ]
        if not selected:
            return data
        wanted_keys = {k for c in selected for k in c.match_keys()}
        wanted_ids = {c.ref for c in selected}
        guide = await async_fetch_first(
            self.hass,
            urls,
            earliest,
            latest,
            wanted_keys,
            wanted_ids,
            self.config.get(CONF_PLACEHOLDERS, list(DEFAULT_PLACEHOLDERS)),
        )
        _attach_guide(data, guide, selected)
        return data

    async def async_test(self) -> int:
        """Load the playlist only."""
        now = int(time.time())
        data = await self.async_fetch(now, now + 1, wanted=set())
        return len(data.channels)


def _attach_guide(
    data: SourceData, guide: SourceData, selected: list[SourceChannel]
) -> None:
    """Map guide programmes onto playlist channels (by id, then by name)."""
    by_key: dict[str, str] = {}
    for ref, channel in guide.channels.items():
        for key in channel.match_keys():
            by_key.setdefault(key, ref)
    for channel in selected:
        guide_ref: str | None = channel.ref if channel.ref in guide.programmes else None
        if guide_ref is None:
            guide_ref = next(
                (by_key[k] for k in channel.match_keys() if k in by_key), None
            )
        if guide_ref and guide_ref in guide.programmes:
            data.programmes[channel.ref] = guide.programmes[guide_ref]
            if not channel.logo and guide_ref in guide.channels:
                channel.logo = guide.channels[guide_ref].logo


__all__ = ["M3uSource", "parse_m3u"]
