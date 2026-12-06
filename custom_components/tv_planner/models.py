"""Data model shared by sources, the hub, entities and the websocket API."""

from __future__ import annotations

from dataclasses import dataclass, field
import re
from typing import Any
import unicodedata

_UMLAUTS = str.maketrans({"ä": "ae", "ö": "oe", "ü": "ue", "ß": "ss"})
_PREFIX_RE = re.compile(r"^[a-z]{2}\s*[-:|]\s+")
_TLD_RE = re.compile(r"\.(de|at|ch|tv|com)\b")
_QUALITY_RE = re.compile(r"\b(uhd|fhd|hd|sd|4k|hevc)\b")
_NON_ALNUM_RE = re.compile(r"[^a-z0-9+]")
_DISPLAY_PREFIX_RE = re.compile(r"^[A-Z]{2}\s*[-:|]\s+")


def normalize_name(name: str) -> str:
    """Return a key that matches the same channel across sources.

    Case, dots, blanks, quality suffixes ("HD"), country domains (".de") and
    country prefixes ("DE - ") are ignored, so "Das Erste HD", "DasErste.de"
    and "DE - Das Erste" all map to "daserste".
    """
    text = unicodedata.normalize("NFKC", name).strip().lower().translate(_UMLAUTS)
    text = _PREFIX_RE.sub("", text)
    text = _TLD_RE.sub("", text)
    text = _QUALITY_RE.sub("", text)
    text = unicodedata.normalize("NFKD", text)
    text = "".join(c for c in text if not unicodedata.combining(c))
    key = _NON_ALNUM_RE.sub("", text)
    return key or _NON_ALNUM_RE.sub("", name.lower()) or name


def display_name(name: str) -> str:
    """Drop a country prefix such as "DE - " that IPTV guides put in front."""
    return _DISPLAY_PREFIX_RE.sub("", name.strip()) or name


@dataclass(slots=True)
class SourceChannel:
    """A channel as delivered by one source."""

    ref: str
    name: str
    names: tuple[str, ...] = ()
    logo: str | None = None
    number: str | None = None

    def match_keys(self) -> list[str]:
        """Return all normalized keys this channel could be known by."""
        out: list[str] = []
        for value in (self.name, *self.names):
            key = normalize_name(value)
            if key and key not in out:
                out.append(key)
        return out

    def as_list(self) -> list[Any]:
        """Serialize compactly for the cache."""
        return [self.ref, self.name, list(self.names), self.logo, self.number]

    @classmethod
    def from_list(cls, data: list[Any]) -> SourceChannel:
        """Deserialize from the cache."""
        return cls(data[0], data[1], tuple(data[2]), data[3], data[4])


@dataclass(slots=True)
class Programme:
    """A single broadcast."""

    start: int
    stop: int
    title: str
    subtitle: str | None = None
    description: str | None = None
    categories: tuple[str, ...] = ()
    episode: str | None = None
    image: str | None = None
    event_id: int | None = None

    def as_list(self) -> list[Any]:
        """Serialize compactly for the cache."""
        return [
            self.start,
            self.stop,
            self.title,
            self.subtitle,
            self.description,
            list(self.categories),
            self.episode,
            self.image,
            self.event_id,
        ]

    @classmethod
    def from_list(cls, data: list[Any]) -> Programme:
        """Deserialize from the cache."""
        return cls(
            data[0],
            data[1],
            data[2],
            data[3],
            data[4],
            tuple(data[5]),
            data[6],
            data[7],
            data[8],
        )

    def shifted(self, minutes: int) -> Programme:
        """Return a copy moved by the given number of minutes."""
        if not minutes:
            return self
        delta = minutes * 60
        return Programme(
            self.start + delta,
            self.stop + delta,
            self.title,
            self.subtitle,
            self.description,
            self.categories,
            self.episode,
            self.image,
            self.event_id,
        )


@dataclass(slots=True)
class SourceData:
    """Everything one source delivered in its last successful update."""

    channels: dict[str, SourceChannel] = field(default_factory=dict)
    programmes: dict[str, list[Programme]] = field(default_factory=dict)
    fetched_at: float = 0.0

    def programme_count(self) -> int:
        """Return the number of programmes held."""
        return sum(len(items) for items in self.programmes.values())

    def trim(self, earliest: int, latest: int) -> None:
        """Drop programmes outside the window and sort the rest."""
        for ref, items in list(self.programmes.items()):
            kept = sorted(
                (p for p in items if p.stop > earliest and p.start < latest),
                key=lambda p: p.start,
            )
            if kept:
                self.programmes[ref] = kept
            else:
                del self.programmes[ref]

    def as_dict(self) -> dict[str, Any]:
        """Serialize for the cache."""
        return {
            "fetched_at": self.fetched_at,
            "channels": [c.as_list() for c in self.channels.values()],
            "programmes": {
                ref: [p.as_list() for p in items]
                for ref, items in self.programmes.items()
            },
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> SourceData:
        """Deserialize from the cache."""
        channels = {}
        for raw in data.get("channels", []):
            channel = SourceChannel.from_list(raw)
            channels[channel.ref] = channel
        programmes = {
            ref: [Programme.from_list(p) for p in items]
            for ref, items in data.get("programmes", {}).items()
        }
        return cls(channels, programmes, float(data.get("fetched_at", 0.0)))


@dataclass(slots=True)
class Channel:
    """A channel as shown to the user, merged from all sources."""

    key: str
    name: str
    logo: str | None = None
    number: str | None = None
    offset: int = 0
    members: list[tuple[str, str]] = field(default_factory=list)

    def as_dict(self) -> dict[str, Any]:
        """Serialize for the websocket API."""
        return {
            "key": self.key,
            "name": self.name,
            "logo": self.logo,
            "number": self.number,
        }


def programme_id(channel_key: str, start: int) -> str:
    """Return the stable id of a programme."""
    return f"{channel_key}:{start}"


def split_programme_id(value: str) -> tuple[str, int]:
    """Split a programme id into channel key and start."""
    key, _, start = value.rpartition(":")
    return key, int(start)
