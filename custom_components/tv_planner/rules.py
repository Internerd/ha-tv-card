"""Rules: favorites, series and single recordings, reminders."""

from __future__ import annotations

from dataclasses import asdict, dataclass, field
import re
import time
from typing import Any
import uuid

from .const import RULE_FAVORITE, RULE_ONCE, RULE_REMINDER, RULE_SERIES

ONCE_TOLERANCE = 15 * 60


def _clean(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip()


def _clean_pattern(pattern: str) -> str:
    """Normalize a pattern; ``**`` means the same as ``*``."""
    return re.sub(r"\*{2,}", "*", _clean(pattern))


def pattern_to_regex(pattern: str) -> str:
    """Translate a title pattern to a (case-insensitive) regex.

    ``*`` is the only wildcard: ``Tatort`` matches exactly, ``Tatort*``
    matches titles starting with it, ``*Tatort*`` anything containing it.
    """
    pattern = _clean_pattern(pattern)
    prefix = "" if pattern.startswith("*") else "^"
    suffix = "" if pattern.endswith("*") else "$"
    first, *rest = [re.escape(p) for p in pattern.strip("*").split("*")]
    last = f".*{rest.pop()}" if rest and suffix else ""
    # Atomic groups: the earliest hit of each part is enough, and without
    # backtracking many wildcards cannot block the event loop.
    middle = "".join(f"(?>.*?{p})" for p in rest)
    return f"{prefix}{first}{middle}{last}{suffix}"


_ERE_SPECIAL = re.compile(r"([.^$+?()\[\]{}|\\])")


def tvheadend_regex(pattern: str) -> str:
    """Regex for Tvheadend autorec titles (extended regex, case-insensitive)."""
    pattern = _clean_pattern(pattern)
    body = ".*".join(_ERE_SPECIAL.sub(r"\\\1", p) for p in pattern.split("*"))
    body = body.removeprefix(".*").removesuffix(".*")
    prefix = "" if pattern.startswith("*") else "^"
    suffix = "" if pattern.endswith("*") else "$"
    return f"{prefix}{body}{suffix}"


# A series pattern must say this much, or it would record half the guide.
MIN_PATTERN_CHARS = 3


def pattern_text(pattern: str) -> str:
    """The words of a pattern without its wildcards ("Tatort*" -> "Tatort")."""
    return _clean(pattern.replace("*", " "))


def pattern_from_regex(regex: str) -> str:
    """Readable pattern for a Tvheadend title regex ("^Tatort" -> "Tatort*").

    Tvheadend searches titles, so a regex without anchors matches anywhere.
    """
    if not regex.strip():
        return ""
    body = regex.removeprefix("^").removesuffix("$").replace(".*", "*")
    text = re.sub(r"\\(.)", r"\1", body)
    if not regex.startswith("^"):
        text = f"*{text}"
    if not regex.endswith("$"):
        text = f"{text}*"
    return re.sub(r"\*{2,}", "*", text)


@dataclass(slots=True)
class Rule:
    """A user rule."""

    type: str
    title: str
    channel: str | None = None
    start: int | None = None
    stop: int | None = None
    id: str = field(default_factory=lambda: uuid.uuid4().hex)
    created: float = field(default_factory=time.time)
    dvr_source: str | None = None
    dvr_uuid: str | None = None
    error: str | None = None
    # Duplicate handling of a series rule (key of DEDUP_MODES).
    dedup: str | None = None
    _regex: re.Pattern[str] | None = field(
        default=None, init=False, repr=False, compare=False
    )

    def __post_init__(self) -> None:
        """Normalize."""
        self.title = _clean(self.title)

    @property
    def regex(self) -> re.Pattern[str]:
        """Compiled title matcher."""
        if self._regex is None:
            self._regex = re.compile(pattern_to_regex(self.title), re.IGNORECASE)
        return self._regex

    @property
    def is_pattern(self) -> bool:
        """True for rules that match many airings."""
        return self.type in (RULE_FAVORITE, RULE_SERIES)

    @property
    def is_waiting(self) -> bool:
        """A single recording whose programme is not in the guide yet."""
        return self.type == RULE_ONCE and self.start is None

    def matches(self, channel: str, start: int, title: str) -> bool:
        """Return True if a programme matches this rule."""
        if self.channel and self.channel != channel:
            return False
        if self.is_pattern:
            return bool(self.regex.search(_clean(title)))
        if self.start is None:
            return False
        if start == self.start:
            return True
        return (
            abs(start - self.start) <= ONCE_TOLERANCE
            and _clean(title).lower() == self.title.lower()
        )

    def expired(self, now: float) -> bool:
        """Single rules end after their programme."""
        if self.is_pattern or self.is_waiting:
            return False
        end = self.stop or ((self.start or 0) + 4 * 3600)
        return end < now - 3600

    def as_dict(self) -> dict[str, Any]:
        """Serialize."""
        data = asdict(self)
        data.pop("_regex", None)
        return data

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> Rule:
        """Deserialize."""
        known = {k: data[k] for k in cls.__dataclass_fields__ if k in data}
        return cls(**known)


__all__ = [
    "MIN_PATTERN_CHARS",
    "RULE_FAVORITE",
    "RULE_ONCE",
    "RULE_REMINDER",
    "RULE_SERIES",
    "Rule",
    "pattern_from_regex",
    "pattern_text",
    "pattern_to_regex",
    "tvheadend_regex",
]
