"""EPG sources: each config subentry becomes one source."""

from __future__ import annotations

from collections.abc import Mapping
import time
from typing import TYPE_CHECKING, Any, ClassVar

from ..const import CONF_PRIORITY, CONF_REFRESH_HOURS, RETRY_MINUTES
from ..models import SourceData

if TYPE_CHECKING:
    from homeassistant.core import HomeAssistant


class SourceError(Exception):
    """Raised when a source cannot deliver data."""


class EpgSource:
    """Base class of all sources."""

    kind: ClassVar[str] = ""
    default_refresh_hours: ClassVar[float] = 6
    supports_dvr: ClassVar[bool] = False

    def __init__(
        self,
        hass: HomeAssistant,
        source_id: str,
        title: str,
        config: Mapping[str, Any],
    ) -> None:
        """Initialize the source."""
        self.hass = hass
        self.id = source_id
        self.title = title
        self.config = config
        self.data: SourceData | None = None
        self.last_attempt: float = 0.0
        self.last_success: float | None = None
        self.last_error: str | None = None
        self.busy = False

    @property
    def priority(self) -> int:
        """Lower numbers win when two sources describe the same channel."""
        return int(self.config.get(CONF_PRIORITY, 50))

    @property
    def refresh_interval(self) -> float:
        """Seconds between regular refreshes."""
        hours = float(self.config.get(CONF_REFRESH_HOURS, self.default_refresh_hours))
        return max(hours, 0.25) * 3600

    def can_run_now(self, now: float) -> bool:
        """Return True if the source may fetch now (time windows, pause)."""
        return True

    def is_due(self, now: float) -> bool:
        """Return True if a refresh should start now."""
        if self.busy or not self.can_run_now(now):
            return False
        if self.last_error is not None and self.last_attempt:
            retry = min(RETRY_MINUTES * 60, self.refresh_interval)
            return now - self.last_attempt >= retry
        if self.data is None:
            return True
        return now - self.data.fetched_at >= self.refresh_interval

    async def async_fetch(
        self, earliest: int, latest: int, wanted: set[str] | None
    ) -> SourceData:
        """Fetch channels and programmes.

        ``wanted`` holds normalized channel keys; programmes of other channels
        may be dropped to save memory. ``None`` means keep everything.
        """
        raise NotImplementedError

    async def async_test(self) -> int:
        """Check the connection, return the number of channels found."""
        data = await self.async_fetch(
            int(time.time()), int(time.time()) + 3600, wanted=set()
        )
        return len(data.channels)

    async def async_shutdown(self) -> None:
        """Release resources."""

    def status(self) -> dict[str, Any]:
        """Return diagnostic information (no secrets)."""
        return {
            "kind": self.kind,
            "title": self.title,
            "busy": self.busy,
            "last_success": self.last_success,
            "last_error": self.last_error,
            "channels": len(self.data.channels) if self.data else 0,
            "programmes": self.data.programme_count() if self.data else 0,
        }


def create_source(
    hass: HomeAssistant,
    source_id: str,
    kind: str,
    title: str,
    config: Mapping[str, Any],
) -> EpgSource:
    """Create a source object for a subentry."""
    # Imported lazily to keep start-up light.
    from .m3u import M3uSource
    from .satip import SatIpSource
    from .tvheadend import TvheadendSource
    from .xmltv import XmltvSource

    classes: dict[str, type[EpgSource]] = {
        cls.kind: cls for cls in (XmltvSource, TvheadendSource, M3uSource, SatIpSource)
    }
    if kind not in classes:
        raise SourceError(f"Unknown source type {kind}")
    return classes[kind](hass, source_id, title, config)
