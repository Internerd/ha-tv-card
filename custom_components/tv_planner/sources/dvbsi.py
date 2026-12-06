"""Minimal DVB service information parser (EN 300 468): SDT and EIT.

Pure Python, no I/O. Fed with MPEG transport stream packets, it collects
service names (SDT) and programme events (EIT present/following and
schedule, actual and other transport streams).
"""

from __future__ import annotations

from collections.abc import Iterable
from dataclasses import dataclass, field
import time
import unicodedata

from ..const import MAX_DESCRIPTION
from ..models import Programme, SourceChannel, SourceData

TS_PACKET = 188
PID_SDT = 0x11
PID_EIT = 0x12
TV_SERVICE_TYPES = {0x01, 0x11, 0x16, 0x19, 0x1F, 0x20}

_GENRES = {
    "en": {
        0x1: "Movie",
        0x2: "News",
        0x3: "Show",
        0x4: "Sports",
        0x5: "Children",
        0x6: "Music",
        0x7: "Arts",
        0x8: "Society",
        0x9: "Education",
        0xA: "Leisure",
    },
    "de": {
        0x1: "Film",
        0x2: "Nachrichten",
        0x3: "Show",
        0x4: "Sport",
        0x5: "Kinder",
        0x6: "Musik",
        0x7: "Kultur",
        0x8: "Gesellschaft",
        0x9: "Bildung",
        0xA: "Freizeit",
    },
}


def genre_names(values: Iterable[int], language: str = "en") -> tuple[str, ...]:
    """Map DVB content codes ((level1 << 4) | level2) to readable genres."""
    table = _GENRES.get(language[:2], _GENRES["en"])
    names: dict[str, None] = {}
    for value in values:
        try:
            name = table.get((int(value) >> 4) & 0xF)
        except (TypeError, ValueError):
            continue
        if name:
            names[name] = None
    return tuple(names)


# ------------------------------------------------------------------ CRC


def _crc_table() -> list[int]:
    table = []
    for i in range(256):
        crc = i << 24
        for _ in range(8):
            crc = ((crc << 1) ^ 0x04C11DB7) if crc & 0x80000000 else crc << 1
            crc &= 0xFFFFFFFF
        table.append(crc)
    return table


_CRC_TABLE = _crc_table()


def crc32_mpeg(data: bytes) -> int:
    """CRC-32/MPEG-2 as used by PSI/SI sections (0 for a valid section)."""
    crc = 0xFFFFFFFF
    table = _CRC_TABLE
    for byte in data:
        crc = ((crc << 8) & 0xFFFFFFFF) ^ table[((crc >> 24) ^ byte) & 0xFF]
    return crc


# ---------------------------------------------------------------- text

_DIACRITICS = {
    0xC1: "̀",
    0xC2: "́",
    0xC3: "̂",
    0xC4: "̃",
    0xC5: "̄",
    0xC6: "̆",
    0xC7: "̇",
    0xC8: "̈",
    0xCA: "̊",
    0xCB: "̧",
    0xCD: "̋",
    0xCE: "̨",
    0xCF: "̌",
}
_ISO6937_HIGH = dict(
    zip(
        range(0xA1, 0xC0),
        "¡¢£$¥#§¤‘“«←↑→↓°±²³×µ¶·÷’”»¼½¾¿",
        strict=True,
    )
)
_ISO6937_HIGH.update(zip(range(0xD0, 0xD8), "―¹®©™♪¬¦", strict=True))
_ISO6937_HIGH.update({0xDC: "⅛", 0xDD: "⅜", 0xDE: "⅝", 0xDF: "⅞"})
_ISO6937_HIGH.update(
    zip(
        range(0xE0, 0x100),
        "ΩÆĐªĦ\u0000ĲĿŁØŒºÞŦŊŉĸæđðħıĳŀłøœßþŧŋ­",
        strict=True,
    )
)


def _decode_iso6937(data: bytes) -> str:
    out: list[str] = []
    pending = ""
    for byte in data:
        if byte in _DIACRITICS:
            pending = _DIACRITICS[byte]
            continue
        char = chr(byte) if byte < 0x80 else _ISO6937_HIGH.get(byte, "")
        if char and char != "\u0000":
            out.append(char + pending)
        pending = ""
    return unicodedata.normalize("NFC", "".join(out))


def _strip_controls(data: bytes) -> bytes:
    """Map DVB control codes of single byte tables (0x80-0x9F)."""
    if not any(0x80 <= b <= 0x9F for b in data):
        return data
    out = bytearray()
    for byte in data:
        if byte == 0x8A:
            out.append(0x0A)
        elif 0x80 <= byte <= 0x9F:
            continue
        else:
            out.append(byte)
    return bytes(out)


def decode_text(data: bytes) -> str:
    """Decode a DVB string (EN 300 468 annex A)."""
    if not data:
        return ""
    first = data[0]
    encoding = "iso6937"
    if first >= 0x20:
        body = data
    elif 0x01 <= first <= 0x0B:
        encoding = f"iso8859-{first + 4}"
        body = data[1:]
    elif first == 0x10 and len(data) >= 3:
        encoding = f"iso8859-{data[2]}"
        body = data[3:]
    elif first == 0x11:
        encoding = "utf-16-be"
        body = data[1:]
    elif first == 0x12:
        encoding = "euc-kr"
        body = data[1:]
    elif first == 0x13:
        encoding = "gb2312"
        body = data[1:]
    elif first == 0x14:
        encoding = "big5"
        body = data[1:]
    elif first == 0x15:
        encoding = "utf-8"
        body = data[1:]
    else:
        body = data[1:]

    if encoding in ("utf-16-be", "utf-8"):
        text = body.decode(encoding, errors="replace")
        text = text.replace("", "\n")
        text = "".join(c for c in text if not "" <= c <= "")
    elif encoding == "iso6937":
        text = _decode_iso6937(_strip_controls(body))
    else:
        try:
            text = _strip_controls(body).decode(encoding, errors="replace")
        except LookupError:
            text = _decode_iso6937(_strip_controls(body))
    text = "".join(c for c in text if c in "\n" or c.isprintable())
    return text.strip()


# ---------------------------------------------------------------- time


def _bcd(value: int) -> int:
    return (value >> 4) * 10 + (value & 0x0F)


def mjd_utc_to_epoch(data: bytes) -> int | None:
    """Convert the 40 bit MJD + BCD UTC time to epoch seconds."""
    if data == b"\xff\xff\xff\xff\xff":
        return None
    mjd = (data[0] << 8) | data[1]
    return (
        (mjd - 40587) * 86400
        + _bcd(data[2]) * 3600
        + _bcd(data[3]) * 60
        + _bcd(data[4])
    )


def bcd_duration(data: bytes) -> int:
    """Convert a 24 bit BCD hh:mm:ss duration to seconds."""
    return _bcd(data[0]) * 3600 + _bcd(data[1]) * 60 + _bcd(data[2])


# ------------------------------------------------------------ sections


class SectionAssembler:
    """Reassemble PSI/SI sections from transport stream packets."""

    def __init__(self, pids: Iterable[int]) -> None:
        """Initialize for the given PIDs."""
        self._pids = set(pids)
        self._buffers: dict[int, bytearray] = {}
        self._cc: dict[int, int] = {}

    def push(self, packet: bytes) -> list[tuple[int, bytes]]:
        """Feed one 188 byte packet, return completed (pid, section)s."""
        if len(packet) != TS_PACKET or packet[0] != 0x47:
            return []
        if packet[1] & 0x80:  # transport error indicator
            return []
        pid = ((packet[1] & 0x1F) << 8) | packet[2]
        if pid not in self._pids:
            return []
        pusi = bool(packet[1] & 0x40)
        control = (packet[3] >> 4) & 0x3
        counter = packet[3] & 0x0F
        if not control & 0x1:
            return []
        offset = 4
        if control & 0x2:
            offset += 1 + packet[4]
        if offset >= TS_PACKET:
            return []
        payload = packet[offset:]

        last = self._cc.get(pid)
        self._cc[pid] = counter
        if last is not None and counter == last:
            return []  # duplicate packet
        if last is not None and counter != (last + 1) & 0x0F:
            self._buffers.pop(pid, None)  # lost packets

        out: list[tuple[int, bytes]] = []
        if pusi:
            pointer = payload[0]
            if pid in self._buffers:
                self._buffers[pid] += payload[1 : 1 + pointer]
                out += self._extract(pid)
            self._buffers[pid] = bytearray(payload[1 + pointer :])
        elif pid in self._buffers:
            self._buffers[pid] += payload
        else:
            return out
        out += self._extract(pid)
        return out

    def _extract(self, pid: int) -> list[tuple[int, bytes]]:
        buffer = self._buffers[pid]
        out = []
        while len(buffer) >= 3:
            if buffer[0] == 0xFF:
                buffer.clear()
                break
            total = 3 + (((buffer[1] & 0x0F) << 8) | buffer[2])
            if len(buffer) < total:
                break
            out.append((pid, bytes(buffer[:total])))
            del buffer[:total]
        return out


# ------------------------------------------------------------- parsing


@dataclass(slots=True)
class Service:
    """A service (channel) from the SDT."""

    name: str
    provider: str
    service_type: int


@dataclass(slots=True)
class Event:
    """An EIT event."""

    event_id: int
    start: int
    duration: int
    title: str
    short_text: str = ""
    extended_text: str = ""
    genres: tuple[int, ...] = ()


def _descriptors(data: bytes) -> Iterable[tuple[int, bytes]]:
    pos = 0
    while pos + 2 <= len(data):
        tag = data[pos]
        length = data[pos + 1]
        yield tag, data[pos + 2 : pos + 2 + length]
        pos += 2 + length


def parse_sdt(section: bytes) -> tuple[int, int, dict[int, Service]]:
    """Return (onid, tsid, services) of an SDT section."""
    tsid = (section[3] << 8) | section[4]
    onid = (section[8] << 8) | section[9]
    end = 3 + (((section[1] & 0x0F) << 8) | section[2]) - 4
    pos = 11
    services: dict[int, Service] = {}
    while pos + 5 <= end:
        sid = (section[pos] << 8) | section[pos + 1]
        length = ((section[pos + 3] & 0x0F) << 8) | section[pos + 4]
        for tag, body in _descriptors(section[pos + 5 : pos + 5 + length]):
            if tag == 0x48 and len(body) >= 2:
                service_type = body[0]
                plen = body[1]
                provider = decode_text(body[2 : 2 + plen])
                nlen = body[2 + plen] if len(body) > 2 + plen else 0
                name = decode_text(body[3 + plen : 3 + plen + nlen])
                if name:
                    services[sid] = Service(name, provider, service_type)
        pos += 5 + length
    return onid, tsid, services


_LANGUAGES = {"de": (b"deu", b"ger"), "en": (b"eng",), "fr": (b"fra", b"fre")}


def parse_eit(
    section: bytes, language: str = "de"
) -> tuple[int, int, int, list[Event]]:
    """Return (onid, tsid, sid, events) of an EIT section."""
    sid = (section[3] << 8) | section[4]
    tsid = (section[8] << 8) | section[9]
    onid = (section[10] << 8) | section[11]
    end = 3 + (((section[1] & 0x0F) << 8) | section[2]) - 4
    preferred = _LANGUAGES.get(language[:2], ())
    events: list[Event] = []
    pos = 14
    while pos + 12 <= end:
        event_id = (section[pos] << 8) | section[pos + 1]
        start = mjd_utc_to_epoch(section[pos + 2 : pos + 7])
        duration = bcd_duration(section[pos + 7 : pos + 10])
        length = ((section[pos + 10] & 0x0F) << 8) | section[pos + 11]
        descriptors = section[pos + 12 : pos + 12 + length]
        pos += 12 + length
        if start is None:
            continue
        shorts: list[tuple[bytes, str, str]] = []
        extended: dict[bytes, list[tuple[int, str]]] = {}
        genres: list[int] = []
        for tag, body in _descriptors(descriptors):
            if tag == 0x4D and len(body) >= 5:
                lang = bytes(body[0:3]).lower()
                nlen = body[3]
                name = decode_text(body[4 : 4 + nlen])
                tlen = body[4 + nlen] if len(body) > 4 + nlen else 0
                text = decode_text(body[5 + nlen : 5 + nlen + tlen])
                shorts.append((lang, name, text))
            elif tag == 0x4E and len(body) >= 6:
                number = body[0] >> 4
                lang = bytes(body[1:4]).lower()
                items_len = body[4]
                tpos = 5 + items_len
                tlen = body[tpos] if len(body) > tpos else 0
                text = decode_text(body[tpos + 1 : tpos + 1 + tlen])
                extended.setdefault(lang, []).append((number, text))
            elif tag == 0x54:
                genres.extend(body[i] for i in range(0, len(body) - 1, 2))
        if not shorts:
            continue
        chosen = next((s for s in shorts if s[0] in preferred), shorts[0])
        ext_parts = extended.get(chosen[0]) or next(iter(extended.values()), [])
        events.append(
            Event(
                event_id=event_id,
                start=start,
                duration=duration,
                title=chosen[1],
                short_text=chosen[2],
                extended_text="".join(t for _n, t in sorted(ext_parts)),
                genres=tuple(genres),
            )
        )
    return onid, tsid, sid, events


@dataclass
class EpgCollector:
    """Collect services and events from a stream of TS packets."""

    language: str = "de"
    services: dict[tuple[int, int, int], Service] = field(default_factory=dict)
    events: dict[tuple[int, int, int], dict[int, Event]] = field(default_factory=dict)
    last_new: float = field(default_factory=time.monotonic)
    sections: int = 0
    bad_sections: int = 0

    def __post_init__(self) -> None:
        """Set up the section assembler."""
        self._assembler = SectionAssembler((PID_SDT, PID_EIT))
        self._seen: set[bytes] = set()
        self._rest = b""

    def feed(self, data: bytes) -> None:
        """Feed raw TS data (any multiple or fraction of 188 bytes)."""
        data = self._rest + data
        pos = 0
        size = len(data)
        while pos + TS_PACKET <= size:
            if data[pos] != 0x47:
                nxt = data.find(b"\x47", pos + 1)
                if nxt < 0:
                    pos = size
                    break
                pos = nxt
                continue
            for pid, section in self._assembler.push(data[pos : pos + TS_PACKET]):
                self._section(pid, section)
            pos += TS_PACKET
        self._rest = data[pos:]

    def _section(self, pid: int, section: bytes) -> None:
        self.sections += 1
        table_id = section[0]
        if not section[1] & 0x80 or len(section) < 16:
            return
        if pid == PID_SDT and table_id not in (0x42, 0x46):
            return
        if pid == PID_EIT and not 0x4E <= table_id <= 0x6F:
            return
        # Section header incl. version/section number identifies repeats.
        key = section[:14] if pid == PID_EIT else section[:11]
        if key in self._seen:
            return
        if crc32_mpeg(section) != 0:
            self.bad_sections += 1
            return
        self._seen.add(key)
        if pid == PID_SDT:
            onid, tsid, services = parse_sdt(section)
            for sid, service in services.items():
                self.services[(onid, tsid, sid)] = service
            return
        onid, tsid, sid, events = parse_eit(section, self.language)
        bucket = self.events.setdefault((onid, tsid, sid), {})
        for event in events:
            known = bucket.get(event.event_id)
            if known is None or len(event.extended_text) >= len(known.extended_text):
                if known is None:
                    self.last_new = time.monotonic()
                bucket[event.event_id] = event

    def event_count(self) -> int:
        """Return the number of collected events."""
        return sum(len(items) for items in self.events.values())

    def to_source_data(
        self, earliest: int, latest: int, wanted: set[str] | None
    ) -> SourceData:
        """Convert to the shared data model."""
        data = SourceData(fetched_at=time.time())
        for (onid, tsid, sid), service in self.services.items():
            if service.service_type not in TV_SERVICE_TYPES:
                continue
            ref = f"{onid}.{tsid}.{sid}"
            channel = SourceChannel(ref=ref, name=service.name)
            data.channels[ref] = channel
            if wanted is not None and not wanted.intersection(channel.match_keys()):
                continue
            items = []
            for event in self.events.get((onid, tsid, sid), {}).values():
                stop = event.start + event.duration
                if stop <= earliest or event.start >= latest or not event.title:
                    continue
                description = event.extended_text or event.short_text
                subtitle = (
                    event.short_text
                    if event.extended_text and len(event.short_text) <= 120
                    else None
                )
                if description and len(description) > MAX_DESCRIPTION:
                    description = description[: MAX_DESCRIPTION - 1] + "…"
                items.append(
                    Programme(
                        start=event.start,
                        stop=stop,
                        title=event.title,
                        subtitle=subtitle or None,
                        description=description or None,
                        categories=genre_names(event.genres, self.language),
                        event_id=None,
                    )
                )
            if items:
                items.sort(key=lambda p: p.start)
                data.programmes[ref] = items
        return data
