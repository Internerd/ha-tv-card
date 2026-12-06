"""XMLTV source: one or more URLs, tried in order until one works."""

from __future__ import annotations

import calendar
from collections.abc import Iterable
import gzip
import hashlib
import io
import logging
import lzma
from pathlib import Path
import re
import time
from typing import Any
import xml.etree.ElementTree as ET

import aiohttp
from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from ..const import (
    CONF_PLACEHOLDERS,
    CONF_URLS,
    DEFAULT_PLACEHOLDERS,
    DEFAULT_REFRESH_HOURS_XMLTV,
    MAX_DESCRIPTION,
    SOURCE_XMLTV,
)
from ..models import Programme, SourceChannel, SourceData, normalize_name
from . import EpgSource, SourceError

_LOGGER = logging.getLogger(__name__)

MAX_DOWNLOAD = 300 * 1024 * 1024
DOWNLOAD_TIMEOUT = aiohttp.ClientTimeout(total=300, sock_connect=30)
_TIME_RE = re.compile(
    r"^(\d{4})(\d{2})(\d{2})(\d{2})?(\d{2})?(\d{2})?\s*([+-]\d{2}:?\d{2}|Z|UTC|GMT)?"
)


def parse_xmltv_time(value: str | None) -> int | None:
    """Parse an XMLTV timestamp ("20260101201500 +0100") to epoch seconds."""
    if not value:
        return None
    match = _TIME_RE.match(value.strip())
    if not match:
        return None
    year, month, day, hour, minute, second, tz = match.groups()
    epoch = calendar.timegm(
        (
            int(year),
            int(month),
            int(day),
            int(hour or 0),
            int(minute or 0),
            int(second or 0),
            0,
            0,
            0,
        )
    )
    if tz and tz[0] in "+-":
        digits = tz[1:].replace(":", "")
        offset = int(digits[:2]) * 3600 + int(digits[2:]) * 60
        epoch -= offset if tz[0] == "+" else -offset
    return epoch


def decompress(data: bytes) -> bytes:
    """Unpack gzip or xz compressed data, pass anything else through."""
    if data[:2] == b"\x1f\x8b":
        with gzip.GzipFile(fileobj=io.BytesIO(data)) as handle:
            return handle.read(MAX_DOWNLOAD)
    if data[:6] == b"\xfd7zXZ\x00":
        return lzma.decompress(data)
    return data


def _pick_text(elements: list[ET.Element], language: str) -> str | None:
    """Pick the text in the preferred language, else the first one."""
    if not elements:
        return None
    for element in elements:
        if (element.get("lang") or "").lower().startswith(language):
            return (element.text or "").strip() or None
    return (elements[0].text or "").strip() or None


def _episode(element: ET.Element) -> str | None:
    """Return a readable episode label ("S2 E5") from episode-num elements."""
    onscreen = None
    xmltv_ns = None
    for item in element.findall("episode-num"):
        system = item.get("system", "")
        text = (item.text or "").strip()
        if not text:
            continue
        if system == "onscreen":
            onscreen = text
        elif system == "xmltv_ns":
            xmltv_ns = text
    if onscreen:
        return onscreen
    if not xmltv_ns:
        return None
    parts = [p.split("/")[0].strip() for p in xmltv_ns.split(".")]
    labels = []
    for prefix, value in zip(("S", "E"), parts[:2], strict=False):
        if value.isdigit():
            labels.append(f"{prefix}{int(value) + 1}")
    return " ".join(labels) or None


def parse_xmltv(
    raw: bytes,
    earliest: int,
    latest: int,
    wanted_keys: set[str] | None = None,
    wanted_ids: set[str] | None = None,
    placeholders: Iterable[str] = DEFAULT_PLACEHOLDERS,
    language: str = "de",
) -> SourceData:
    """Parse XMLTV data.

    Channels are always returned completely, programmes only for wanted
    channels (matched by normalized name/id or by exact XMLTV id).
    """
    data = SourceData(fetched_at=time.time())
    skip_titles = {p.strip().lower() for p in placeholders if p.strip()}
    keep: dict[str, bool] = {}

    def wanted(channel_id: str) -> bool:
        if channel_id in keep:
            return keep[channel_id]
        if wanted_keys is None and wanted_ids is None:
            result = True
        else:
            channel = data.channels.get(channel_id)
            keys = channel.match_keys() if channel else [normalize_name(channel_id)]
            result = bool(
                (wanted_ids and channel_id in wanted_ids)
                or (wanted_keys and wanted_keys.intersection(keys))
            )
        keep[channel_id] = result
        return result

    try:
        for _event, element in ET.iterparse(io.BytesIO(decompress(raw))):
            tag = element.tag
            if tag == "channel":
                channel_id = element.get("id")
                if channel_id:
                    names = [
                        (n.text or "").strip()
                        for n in element.findall("display-name")
                        if (n.text or "").strip()
                    ]
                    icon = element.find("icon")
                    lcn = element.find("lcn")
                    data.channels[channel_id] = SourceChannel(
                        ref=channel_id,
                        name=names[0] if names else channel_id,
                        names=(*names[1:], channel_id),
                        logo=icon.get("src") if icon is not None else None,
                        number=(lcn.text or "").strip() or None
                        if lcn is not None
                        else None,
                    )
                element.clear()
            elif tag == "programme":
                _parse_programme(
                    element, data, earliest, latest, wanted, skip_titles, language
                )
                element.clear()
    except ET.ParseError as err:
        if not data.programmes and not data.channels:
            raise SourceError(f"Invalid XMLTV data: {err}") from err
        _LOGGER.warning("XMLTV data is truncated or broken, using what was read")

    for ref, items in data.programmes.items():
        items.sort(key=lambda p: p.start)
        _fill_missing_stops(items)
        data.programmes[ref] = [p for p in items if p.stop > p.start]
        if ref not in data.channels:
            data.channels[ref] = SourceChannel(ref=ref, name=ref)
    return data


def _parse_programme(
    element: ET.Element,
    data: SourceData,
    earliest: int,
    latest: int,
    wanted: Any,
    skip_titles: set[str],
    language: str,
) -> None:
    channel_id = element.get("channel")
    start = parse_xmltv_time(element.get("start"))
    if not channel_id or start is None or start >= latest:
        return
    stop = parse_xmltv_time(element.get("stop"))
    if stop is not None and stop <= earliest:
        return
    if not wanted(channel_id):
        return
    title = _pick_text(element.findall("title"), language)
    if not title or title.lower() in skip_titles:
        return
    description = _pick_text(element.findall("desc"), language)
    if description and len(description) > MAX_DESCRIPTION:
        description = description[: MAX_DESCRIPTION - 1] + "…"
    image = None
    for tag in ("image", "icon"):
        found = element.find(tag)
        if found is not None:
            image = found.get("src") or (found.text or "").strip() or None
            if image:
                break
    categories = tuple(
        dict.fromkeys(
            (c.text or "").strip()
            for c in element.findall("category")
            if (c.text or "").strip()
        )
    )
    data.programmes.setdefault(channel_id, []).append(
        Programme(
            start=start,
            stop=stop if stop is not None else 0,
            title=title,
            subtitle=_pick_text(element.findall("sub-title"), language),
            description=description,
            categories=categories,
            episode=_episode(element),
            image=image,
        )
    )


def _fill_missing_stops(items: list[Programme]) -> None:
    """Use the next start as stop where the feed omitted it."""
    for index, item in enumerate(items):
        if item.stop:
            continue
        if index + 1 < len(items):
            item.stop = items[index + 1].start
        else:
            item.stop = item.start + 3600


async def async_download(
    hass: HomeAssistant,
    url: str,
    etag: str | None = None,
) -> tuple[bytes | None, str | None]:
    """Download a URL (or read a file below the config directory).

    Returns (data, etag); data is None when the server answered 304.
    """
    if url.startswith(("/", "file://")):
        path = Path(url.removeprefix("file://"))
        if not hass.config.is_allowed_path(str(path)):
            raise SourceError(f"Path not allowed: {path}")
        try:
            return await hass.async_add_executor_job(path.read_bytes), None
        except OSError as err:
            raise SourceError(f"Cannot read {path}: {err}") from err

    session = async_get_clientsession(hass)
    headers = {"Accept-Encoding": "gzip"}
    if etag:
        headers["If-None-Match"] = etag
    try:
        async with session.get(
            url, headers=headers, timeout=DOWNLOAD_TIMEOUT
        ) as response:
            if response.status == 304:
                return None, etag
            if response.status != 200:
                raise SourceError(f"HTTP {response.status} from {_safe_url(url)}")
            chunks = []
            size = 0
            async for chunk in response.content.iter_chunked(1 << 16):
                size += len(chunk)
                if size > MAX_DOWNLOAD:
                    raise SourceError(f"Download too large: {_safe_url(url)}")
                chunks.append(chunk)
            return b"".join(chunks), response.headers.get("ETag")
    except (TimeoutError, aiohttp.ClientError) as err:
        raise SourceError(f"Cannot download {_safe_url(url)}: {err}") from err


def _safe_url(url: str) -> str:
    """Strip credentials and query strings before logging a URL."""
    url = re.sub(r"//[^/@]+@", "//", url)
    return url.split("?", 1)[0]


class XmltvSource(EpgSource):
    """Programme data from XMLTV files."""

    kind = SOURCE_XMLTV
    default_refresh_hours = DEFAULT_REFRESH_HOURS_XMLTV

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        """Initialize."""
        super().__init__(*args, **kwargs)
        self._etags: dict[str, str | None] = {}
        self._hash: str | None = None
        self._wanted: set[str] | None = None

    @property
    def urls(self) -> list[str]:
        """Configured URLs in priority order."""
        return [u.strip() for u in self.config.get(CONF_URLS, []) if u.strip()]

    async def async_fetch(
        self, earliest: int, latest: int, wanted: set[str] | None
    ) -> SourceData:
        """Try all URLs in order, return the first usable result."""
        errors: list[str] = []
        fallback: SourceData | None = None
        for url in self.urls:
            try:
                raw, etag = await async_download(
                    self.hass,
                    url,
                    self._etags.get(url) if wanted == self._wanted else None,
                )
            except SourceError as err:
                errors.append(str(err))
                continue
            if raw is None and self.data is not None:
                self.data.fetched_at = time.time()
                return self.data
            if raw is None:
                continue
            digest = hashlib.sha1(raw, usedforsecurity=False).hexdigest()
            if (
                digest == self._hash
                and wanted == self._wanted
                and self.data is not None
            ):
                self.data.fetched_at = time.time()
                self.data.trim(earliest, latest)
                return self.data
            data = await self.hass.async_add_executor_job(
                lambda raw=raw: parse_xmltv(
                    raw,
                    earliest,
                    latest,
                    wanted_keys=wanted,
                    placeholders=self.config.get(
                        CONF_PLACEHOLDERS, list(DEFAULT_PLACEHOLDERS)
                    ),
                    language=self.hass.config.language[:2],
                )
            )
            if not data.channels:
                errors.append(f"No channels in {_safe_url(url)}")
                continue
            if wanted and not data.programmes and url != self.urls[-1]:
                # Only placeholders or other channels: try the next URL.
                fallback = fallback or data
                errors.append(f"No programmes in {_safe_url(url)}")
                continue
            self._etags[url] = etag
            self._hash = digest
            self._wanted = set(wanted) if wanted is not None else None
            return data
        if fallback is not None:
            return fallback
        raise SourceError("; ".join(errors) or "No URL configured")

    async def async_test(self) -> int:
        """Download and parse without keeping programmes."""
        now = int(time.time())
        data = await self.async_fetch(now, now + 1, wanted=None)
        return len(data.channels)


async def async_fetch_first(
    hass: HomeAssistant,
    urls: list[str],
    earliest: int,
    latest: int,
    wanted_keys: set[str] | None,
    wanted_ids: set[str] | None,
    placeholders: list[str],
) -> SourceData:
    """Download the first working XMLTV URL of a list (used by M3U)."""
    errors = []
    for url in urls:
        try:
            raw, _etag = await async_download(hass, url)
        except SourceError as err:
            errors.append(str(err))
            continue
        if raw is None:
            continue
        try:
            return await hass.async_add_executor_job(
                lambda raw=raw: parse_xmltv(
                    raw,
                    earliest,
                    latest,
                    wanted_keys=wanted_keys,
                    wanted_ids=wanted_ids,
                    placeholders=placeholders,
                    language=hass.config.language[:2],
                )
            )
        except SourceError as err:
            errors.append(str(err))
    raise SourceError("; ".join(errors) or "No EPG URL")


__all__ = ["XmltvSource", "async_download", "async_fetch_first", "parse_xmltv"]
