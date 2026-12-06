"""Recording conflicts: more transponders at the same time than tuners.

A tuner receives one transponder (mux) at a time, but every channel on it:
recordings on channels of the same transponder need only one tuner.
"""

from __future__ import annotations

from collections.abc import Callable, Iterable
from dataclasses import dataclass
from typing import Any


@dataclass(slots=True)
class Conflict:
    """A time span in which the recordings need more tuners than there are."""

    start: int
    stop: int
    # Recorder entries involved, sorted.
    uuids: list[str]
    # Most transponders needed at once within the span.
    transponders: int

    @property
    def key(self) -> str:
        """Identity of the conflict (its recordings)."""
        return ",".join(self.uuids)


def find_conflicts(
    entries: Iterable[dict[str, Any]],
    tuners: int,
    transponder_of: Callable[[dict[str, Any]], str],
) -> list[Conflict]:
    """Spans in which ``entries`` need more than ``tuners`` transponders."""
    items = [
        (int(e["start"]), int(e["stop"]), str(e["uuid"]), transponder_of(e))
        for e in entries
        if e.get("uuid") and int(e["stop"]) > int(e["start"])
    ]
    bounds = sorted({t for start, stop, _u, _t in items for t in (start, stop)})
    found: list[Conflict] = []
    for index, at in enumerate(bounds[:-1]):
        active = [i for i in items if i[0] <= at < i[1]]
        needed = len({i[3] for i in active})
        if needed <= tuners:
            continue
        until = bounds[index + 1]
        uuids = {i[2] for i in active}
        last = found[-1] if found else None
        if last is not None and last.stop == at:
            last.stop = until
            last.uuids = sorted(uuids | set(last.uuids))
            last.transponders = max(last.transponders, needed)
        else:
            found.append(Conflict(at, until, sorted(uuids), needed))
    return found
