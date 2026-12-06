"""Recorded programmes: files on a media server, described by the recorder's log.

The files are what exists (a script may have moved or cut them); the
recording log of Tvheadend knows what they are (episode, description,
channel, series rule). Both are matched by file name, or by title and the
start time that Tvheadend writes into file names.
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, tzinfo
import logging
import re
from typing import Any

from homeassistant.components.media_source import async_browse_media
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError

_LOGGER = logging.getLogger(__name__)

MAX_DEPTH = 4
MAX_FOLDERS = 500
MAX_FILES = 5000
VIDEO_CLASSES = {"video", "movie", "episode", "tv_show"}
# Start times in file names, e.g. "2026-12-06 1442", "2026-12-06_14-42".
_DATE = re.compile(r"(\d{4})-(\d{2})-(\d{2})[ T_.-]*(\d{2})[:.h-]?(\d{2})")
_SEPARATORS = " -_.,;|"
MATCH_SECONDS = 20 * 60


class LibraryError(HomeAssistantError):
    """The media server cannot be read."""


@dataclass(slots=True)
class LibraryFile:
    """A playable file on the media server."""

    uri: str
    title: str
    folder: tuple[str, ...]
    media_type: str
    thumbnail: str | None

    @property
    def key(self) -> str:
        """Stable id: folder names and title (object ids change on rescans)."""
        return "/".join((*self.folder, self.title))


async def async_scan(hass: HomeAssistant, root: str) -> list[LibraryFile]:
    """Collect the video files below a media source folder."""
    files: list[LibraryFile] = []
    folders = 0

    async def walk(uri: str, path: tuple[str, ...]) -> None:
        nonlocal folders
        try:
            node = await async_browse_media(hass, uri)
        except HomeAssistantError as err:
            if not path:
                raise LibraryError(str(err) or "Media server not available") from err
            _LOGGER.debug("Cannot read folder %s: %s", "/".join(path), err)
            return
        for child in node.children or []:
            if len(files) >= MAX_FILES:
                return
            if child.can_expand and not child.can_play:
                if len(path) >= MAX_DEPTH or folders >= MAX_FOLDERS:
                    continue
                folders += 1
                await walk(child.media_content_id, (*path, child.title))
            elif child.can_play and (
                child.media_class in VIDEO_CLASSES
                or str(child.media_content_type).startswith("video")
            ):
                files.append(
                    LibraryFile(
                        uri=child.media_content_id,
                        title=child.title,
                        folder=path,
                        media_type=str(child.media_content_type),
                        thumbnail=child.thumbnail,
                    )
                )

    await walk(root, ())
    return files


def normalize(text: str) -> str:
    """Compare titles without case, punctuation and repeated spaces."""
    return " ".join(re.sub(r"[\W_]+", " ", text.casefold()).split())


def parse_name(title: str, tz: tzinfo) -> tuple[str, int | None, str | None]:
    """Title, start and channel from a name like "Title - 2026-12-06 1442 - RTL"."""
    match = _DATE.search(title)
    if match is None:
        return title.strip(), None, None
    year, month, day, hour, minute = (int(v) for v in match.groups())
    try:
        start = int(datetime(year, month, day, hour, minute, tzinfo=tz).timestamp())
    except ValueError:
        return title.strip(), None, None
    name = title[: match.start()].strip(_SEPARATORS) or title.strip()
    channel = title[match.end() :].strip(_SEPARATORS) or None
    return name, start, channel


def match_files(
    files: list[LibraryFile], log: list[dict[str, Any]], tz: tzinfo
) -> list[tuple[LibraryFile, dict[str, Any] | None]]:
    """Pair each file with the log entry that describes it."""
    usable = [e for e in log if not e.get("failed")]
    by_name: dict[str, dict[str, Any]] = {}
    by_title: dict[str, list[dict[str, Any]]] = {}
    for entry in usable:
        if entry.get("basename"):
            by_name.setdefault(normalize(entry["basename"]), entry)
        by_title.setdefault(normalize(entry.get("title") or ""), []).append(entry)

    out: list[tuple[LibraryFile, dict[str, Any] | None]] = []
    for file in files:
        name = normalize(file.title)
        entry = by_name.get(name)
        if entry is None:
            title, start, _channel = parse_name(file.title, tz)
            if start is not None:
                entry = _closest(usable, normalize(title), start)
            else:
                same = by_title.get(name, [])
                entry = same[0] if len(same) == 1 else None
        out.append((file, entry))
    return out


def _closest(
    entries: list[dict[str, Any]], title: str, start: int
) -> dict[str, Any] | None:
    best: dict[str, Any] | None = None
    best_diff = MATCH_SECONDS + 1
    for entry in entries:
        entry_title = normalize(entry.get("title") or "")
        if not entry_title or not (
            title.startswith(entry_title) or entry_title.startswith(title)
        ):
            continue
        diff = abs(entry["start"] - start)
        if diff < best_diff:
            best, best_diff = entry, diff
    return best
