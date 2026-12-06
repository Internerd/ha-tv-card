"""Build synthetic DVB SI sections and TS packets for tests."""

from __future__ import annotations

from custom_components.tv_planner.sources.dvbsi import crc32_mpeg


def _bcd(value: int) -> int:
    return ((value // 10) << 4) | (value % 10)


def mjd_time(epoch: int) -> bytes:
    """Encode epoch seconds as MJD + BCD UTC."""
    mjd = epoch // 86400 + 40587
    seconds = epoch % 86400
    return bytes(
        [
            mjd >> 8,
            mjd & 0xFF,
            _bcd(seconds // 3600),
            _bcd(seconds % 3600 // 60),
            _bcd(seconds % 60),
        ]
    )


def duration(seconds: int) -> bytes:
    """Encode a BCD duration."""
    return bytes(
        [_bcd(seconds // 3600), _bcd(seconds % 3600 // 60), _bcd(seconds % 60)]
    )


def _finish(header: bytes, body: bytes) -> bytes:
    length = len(header) - 3 + len(body) + 4
    data = bytearray(header + body)
    data[1] = 0xF0 | (length >> 8)
    data[2] = length & 0xFF
    crc = crc32_mpeg(bytes(data))
    return bytes(data) + crc.to_bytes(4, "big")


def sdt(onid: int, tsid: int, services: list[tuple[int, bytes, int]]) -> bytes:
    """SDT actual section; services = (sid, encoded name, service type)."""
    header = bytes(
        [0x42, 0, 0, tsid >> 8, tsid & 0xFF, 0xC1, 0, 0, onid >> 8, onid & 0xFF, 0xFF]
    )
    body = b""
    for sid, name, service_type in services:
        provider = b"ARD"
        descriptor = (
            bytes([service_type, len(provider)]) + provider + bytes([len(name)]) + name
        )
        descriptors = bytes([0x48, len(descriptor)]) + descriptor
        body += (
            bytes(
                [
                    sid >> 8,
                    sid & 0xFF,
                    0xFC,
                    0x80 | (len(descriptors) >> 8),
                    len(descriptors) & 0xFF,
                ]
            )
            + descriptors
        )
    return _finish(header, body)


def eit(
    onid: int,
    tsid: int,
    sid: int,
    events: list[tuple[int, int, int, bytes, bytes, bytes]],
    table_id: int = 0x50,
    section_number: int = 0,
) -> bytes:
    """EIT section; events = (id, start, duration, title, short text, ext text)."""
    header = bytes(
        [
            table_id,
            0,
            0,
            sid >> 8,
            sid & 0xFF,
            0xC1,
            section_number,
            section_number,
            tsid >> 8,
            tsid & 0xFF,
            onid >> 8,
            onid & 0xFF,
            section_number,
            table_id,
        ]
    )
    body = b""
    for event_id, start, length, title, text, ext in events:
        short = b"deu" + bytes([len(title)]) + title + bytes([len(text)]) + text
        descriptors = bytes([0x4D, len(short)]) + short
        if ext:
            extended = bytes([0x00]) + b"deu" + bytes([0, len(ext)]) + ext
            descriptors += bytes([0x4E, len(extended)]) + extended
        descriptors += bytes([0x54, 2, 0x10, 0x00])
        body += (
            bytes([event_id >> 8, event_id & 0xFF])
            + mjd_time(start)
            + duration(length)
            + bytes([0x80 | (len(descriptors) >> 8), len(descriptors) & 0xFF])
            + descriptors
        )
    return _finish(header, body)


def packetize(pid: int, sections: list[bytes], counter: list[int]) -> bytes:
    """Put sections into TS packets (one section starts per packet)."""
    out = bytearray()
    for section in sections:
        payload = b"\x00" + section
        first = True
        while payload:
            chunk = payload[:184]
            payload = payload[184:]
            chunk += b"\xff" * (184 - len(chunk))
            header = bytes(
                [
                    0x47,
                    (0x40 if first else 0) | (pid >> 8),
                    pid & 0xFF,
                    0x10 | (counter[0] & 0x0F),
                ]
            )
            counter[0] += 1
            out += header + chunk
            first = False
    return bytes(out)
