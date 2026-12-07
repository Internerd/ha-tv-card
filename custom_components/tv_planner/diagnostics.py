"""Diagnostics: state of the sources and of the Tvheadend recorder, without secrets."""

from __future__ import annotations

from collections import Counter
import re
from typing import Any

from homeassistant.core import HomeAssistant

from .const import OPT_TUNERS, VERSION
from .hub import TvPlannerConfigEntry, TvPlannerHub
from .sources import SourceError
from .sources.tvheadend import TvheadendSource

_ADDRESS = re.compile(r"(?:[a-z]+://)?[\w.-]+:\d+(?:/\S*)?|\b\d{1,3}(?:\.\d{1,3}){3}\b")


def _scrub(text: str | None) -> str | None:
    """Remove addresses from error messages."""
    return _ADDRESS.sub("**REDACTED**", text) if text else text


async def async_get_config_entry_diagnostics(
    hass: HomeAssistant, entry: TvPlannerConfigEntry
) -> dict[str, Any]:
    """Return diagnostics for the config entry."""
    hub = entry.runtime_data
    sources = []
    for source in hub.sources.values():
        status = source.status()
        status.pop("title", None)  # free text chosen by the user
        status["last_error"] = _scrub(status.get("last_error"))
        sources.append(status)
    rules = Counter(rule.type for rule in hub.rules.values())
    data: dict[str, Any] = {
        "version": VERSION,
        "channels": len(hub.channels),
        "sources": sources,
        "rules": dict(rules),
        "series_dedup": dict(
            Counter(
                rule.dedup or "unset"
                for rule in hub.rules.values()
                if rule.type == "series"
            )
        ),
        "dvr_entries": len(hub.dvr_entries),
        "dvr_error": _scrub(hub.dvr_error),
    }
    dvr = hub.dvr
    if dvr is not None:
        data["recorder"] = await _recorder(dvr)
        data["conflicts"] = _conflicts(hub)
    if hub.library_uri:
        data["library"] = await _library(hub)
    return data


async def _library(hub: TvPlannerHub) -> dict[str, Any]:
    """How many files the media server has and how many the log describes."""
    uri = hub.library_uri or ""
    # Only the kind of media source ("dlna_dms"), not the server's name.
    kind = uri.removeprefix("media-source://").split("/", 1)[0]
    library = await hub.async_library()
    items = library["items"]
    return {
        "source": kind,
        "error": _scrub(library.get("error")),
        "log_error": _scrub(library.get("log_error")),
        "files": len(items),
        "described": sum(1 for item in items if "stop" in item),
        "in_folders": sum(1 for item in items if item["folder"]),
        "series": len(library["series"]),
        "failed": len(library["failed"]),
    }


def _conflicts(hub: TvPlannerHub) -> dict[str, Any]:
    """Where the tuner count comes from and what the conflict check sees."""
    info = hub.tuner_info
    manual = bool(hub.options.get(OPT_TUNERS))
    return {
        "tuners": hub.tuners,
        "tuners_from": "options" if manual else ("tvheadend" if hub.tuners else None),
        "tuners_detected": info.tuners if info else None,
        "channels_with_transponder": len(info.channel_mux) if info else 0,
        "transponders": len(set(info.channel_mux.values())) if info else 0,
        "recordings_on_known_transponder": sum(
            1
            for e in hub.dvr_entries
            if info is not None and e.get("channel") in info.channel_mux
        ),
        "conflicts": len(hub.conflicts),
        # Tvheadend answers these only to admin accounts.
        "access_denied": info.denied if info else None,
        "inputs_by_class": dict(info.inputs) if info else None,
        "services": info.services if info else None,
    }


async def _recorder(dvr: TvheadendSource) -> dict[str, Any]:
    """Settings of the Tvheadend recorder that matter for series recordings."""
    out: dict[str, Any] = {"dedup_default": dvr.dedup}
    try:
        info = await dvr.async_server_info()
        out["server_version"] = info.get("sw_version")
        out["api_version"] = info.get("api_version")
        if profile := await dvr.async_dvr_profile():
            # Name and id are left out: users name their profiles themselves.
            out["profile"] = {
                "default": not profile["name"],
                "retention": profile["retention"],
                "removal": profile["removal"],
            }
        tag = f"{dvr.tag}:"
        out["series_rules"] = [
            {
                "record": a["record"],
                "enabled": a["enabled"],
                "tv_planner": a["comment"].startswith(tag),
            }
            for a in await dvr.async_autorecs()
        ]
    except SourceError as err:
        out["error"] = _scrub(str(err))
    return out
