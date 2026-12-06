"""SAT>IP source: read the EPG (DVB EIT) directly from a SAT>IP server.

The server is asked for PIDs 0/17/18 (PAT, SDT, EIT) of each configured
transponder for a short time. While this runs, one tuner of the server is
busy - see the README for how to avoid conflicts with recordings.
"""

from __future__ import annotations

import asyncio
from collections.abc import Callable
from contextlib import suppress
from dataclasses import dataclass
from datetime import datetime
import logging
import random
import re
import socket
import time
from typing import Any
from urllib.parse import urlparse

from homeassistant.util import dt as dt_util

from ..const import (
    CONF_DWELL,
    CONF_HOST,
    CONF_PORT,
    CONF_SCAN_WINDOW_END,
    CONF_SCAN_WINDOW_START,
    CONF_SKIP_WHILE_RECORDING,
    CONF_TRANSPONDERS,
    CONF_TRANSPORT,
    DEFAULT_DWELL,
    DEFAULT_REFRESH_HOURS_SATIP,
    DEFAULT_SATIP_PORT,
    SOURCE_SATIP,
    TRANSPORT_TCP,
)
from ..models import SourceData
from . import EpgSource, SourceError
from .dvbsi import EpgCollector

_LOGGER = logging.getLogger(__name__)

SSDP_ADDR = ("239.255.255.250", 1900)
SATIP_ST = "urn:ses-com:device:SatIPServer:1"
USER_AGENT = "HomeAssistant-TVPlanner/1.0"
MIN_DWELL = 10
QUIET_SECONDS = 8

# Public reception parameters of German free-to-air transponders on
# Astra 19.2E (they carry the full EIT schedule of their channels).
DEFAULT_TRANSPONDERS = """\
# Astra 19.2E - Frequenz,Polarisation,System,Symbolrate
11494,h,dvbs2,22000
11362,h,dvbs2,22000
11836,h,dvbs,27500
11953,h,dvbs,27500
12188,h,dvbs,27500
12544,h,dvbs,22000
"""


@dataclass(slots=True)
class Transponder:
    """A transponder in SAT>IP query syntax."""

    query: str
    label: str


def parse_transponders(text: str) -> list[Transponder]:
    """Parse transponder lines.

    Either shorthand ``freq,pol,system,symbolrate[,src[,mtype[,fec]]]``
    (DVB-S/S2) or a raw SAT>IP query such as
    ``freq=474&msys=dvbt2&bw=8&plp=0`` (DVB-T/T2/C).
    """
    out: list[Transponder] = []
    for raw in text.splitlines():
        line = raw.split("#", 1)[0].strip()
        if not line:
            continue
        if "=" in line:
            query = "&".join(
                p for p in line.lstrip("?").split("&") if not p.startswith("pids=")
            )
            out.append(Transponder(query, line))
            continue
        parts = [p.strip().lower() for p in re.split(r"[,;\s]+", line) if p.strip()]
        if len(parts) < 4:
            raise ValueError(f"Invalid transponder line: {raw.strip()}")
        freq, pol, msys, symbol_rate = parts[:4]
        src = parts[4] if len(parts) > 4 else "1"
        if pol not in ("h", "v", "l", "r"):
            raise ValueError(f"Invalid polarisation in: {raw.strip()}")
        if msys not in ("dvbs", "dvbs2"):
            raise ValueError(f"Invalid system in: {raw.strip()}")
        mtype = parts[5] if len(parts) > 5 else ("8psk" if msys == "dvbs2" else "qpsk")
        params = [
            f"src={int(src)}",
            f"freq={float(freq):g}",
            f"pol={pol}",
            f"msys={msys}",
            f"mtype={mtype}",
            f"sr={int(symbol_rate)}",
        ]
        if msys == "dvbs2":
            params.append("plts=on")
        if len(parts) > 6:
            params.append(f"fec={parts[6]}")
        out.append(Transponder("&".join(params), f"{freq} {pol.upper()} {msys}"))
    return out


# ------------------------------------------------------------ discovery


class _SsdpProtocol(asyncio.DatagramProtocol):
    def __init__(self) -> None:
        self.found: dict[str, dict[str, str]] = {}

    def datagram_received(self, data: bytes, addr: tuple[str, int]) -> None:
        text = data.decode("utf-8", errors="replace")
        if SATIP_ST.lower() not in text.lower():
            return
        headers = {}
        for line in text.split("\r\n")[1:]:
            key, _, value = line.partition(":")
            if key:
                headers[key.strip().lower()] = value.strip()
        location = headers.get("location", "")
        host = urlparse(location).hostname or addr[0]
        self.found[host] = {
            "host": host,
            "location": location,
            "server": headers.get("server", ""),
        }


async def async_discover(timeout: float = 3.0) -> list[dict[str, str]]:
    """Find SAT>IP servers in the local network via SSDP."""
    loop = asyncio.get_running_loop()
    message = (
        "M-SEARCH * HTTP/1.1\r\n"
        f"HOST: {SSDP_ADDR[0]}:{SSDP_ADDR[1]}\r\n"
        'MAN: "ssdp:discover"\r\n'
        "MX: 2\r\n"
        f"ST: {SATIP_ST}\r\n"
        f"USER-AGENT: {USER_AGENT}\r\n\r\n"
    ).encode()
    try:
        transport, protocol = await loop.create_datagram_endpoint(
            _SsdpProtocol, local_addr=("0.0.0.0", 0), family=socket.AF_INET
        )
    except OSError as err:
        _LOGGER.debug("SSDP discovery not possible: %s", err)
        return []
    try:
        for _ in range(2):
            transport.sendto(message, SSDP_ADDR)
            await asyncio.sleep(timeout / 2)
    finally:
        transport.close()
    return sorted(protocol.found.values(), key=lambda item: item["host"])


# ----------------------------------------------------------------- RTSP


class _RtpProtocol(asyncio.DatagramProtocol):
    def __init__(self, sink: Callable[[bytes], None]) -> None:
        self._sink = sink

    def datagram_received(self, data: bytes, addr: tuple[str, int]) -> None:
        payload = rtp_payload(data)
        if payload:
            self._sink(payload)


def rtp_payload(packet: bytes) -> bytes:
    """Strip the RTP header (incl. CSRCs and extension)."""
    if len(packet) < 12 or packet[0] >> 6 != 2:
        return b""
    offset = 12 + 4 * (packet[0] & 0x0F)
    if packet[0] & 0x10 and len(packet) >= offset + 4:
        offset += 4 + 4 * ((packet[offset + 2] << 8) | packet[offset + 3])
    end = len(packet)
    if packet[0] & 0x20:
        end -= packet[-1]
    return packet[offset:end]


class RtspError(SourceError):
    """RTSP request failed."""


class SatIpSession:
    """One RTSP session for one transponder."""

    def __init__(self, host: str, port: int, tcp: bool) -> None:
        """Initialize."""
        self.host = host
        self.port = port
        self.tcp = tcp
        self._reader: asyncio.StreamReader | None = None
        self._writer: asyncio.StreamWriter | None = None
        self._cseq = 0
        self._session: str | None = None
        self._stream_id: str | None = None
        self._udp: list[asyncio.DatagramTransport] = []
        self._timeout = 30
        self._lock = asyncio.Lock()

    async def __aenter__(self) -> SatIpSession:
        """Open the control connection."""
        try:
            self._reader, self._writer = await asyncio.wait_for(
                asyncio.open_connection(self.host, self.port), 10
            )
        except (OSError, TimeoutError) as err:
            raise RtspError(
                f"Cannot connect to {self.host}:{self.port}: {err}"
            ) from err
        return self

    async def __aexit__(self, *exc: object) -> None:
        """Tear down and close everything."""
        if self._session and self._writer and not self._writer.is_closing():
            with suppress(Exception):
                await asyncio.wait_for(self._request("TEARDOWN", self._stream_url()), 3)
        for transport in self._udp:
            transport.close()
        if self._writer:
            self._writer.close()
            with suppress(Exception):
                await self._writer.wait_closed()

    def _stream_url(self) -> str:
        return f"rtsp://{self.host}:{self.port}/stream={self._stream_id}"

    async def _request(
        self, method: str, url: str, headers: dict[str, str] | None = None
    ) -> dict[str, str]:
        assert self._reader and self._writer
        async with self._lock:
            self._cseq += 1
            lines = [f"{method} {url} RTSP/1.0", f"CSeq: {self._cseq}"]
            if self._session:
                lines.append(f"Session: {self._session}")
            lines.append(f"User-Agent: {USER_AGENT}")
            lines += [f"{k}: {v}" for k, v in (headers or {}).items()]
            self._writer.write(("\r\n".join(lines) + "\r\n\r\n").encode())
            await self._writer.drain()
            return await asyncio.wait_for(self._read_response(), 10)

    async def _read_response(self) -> dict[str, str]:
        assert self._reader
        try:
            while True:
                marker = await self._reader.readexactly(1)
                if marker == b"$":
                    # Interleaved data that arrived before the reply.
                    header = await self._reader.readexactly(3)
                    await self._reader.readexactly((header[1] << 8) | header[2])
                    continue
                if marker in (b"\r", b"\n"):
                    continue
                first = marker + await self._reader.readline()
                break
        except asyncio.IncompleteReadError as err:
            raise RtspError("Connection closed by SAT>IP server") from err
        status = first.decode(errors="replace").split(" ", 2)
        headers: dict[str, str] = {}
        while True:
            line = (await self._reader.readline()).decode(errors="replace").strip()
            if not line:
                break
            key, _, value = line.partition(":")
            headers[key.strip().lower()] = value.strip()
        if length := int(headers.get("content-length", "0") or 0):
            await self._reader.readexactly(length)
        if len(status) < 2 or status[1] != "200":
            raise RtspError(f"SAT>IP server answered: {' '.join(status[1:]).strip()}")
        return headers

    async def _open_udp(self, sink: Callable[[bytes], None]) -> int:
        loop = asyncio.get_running_loop()
        for _ in range(20):
            port = random.randrange(40000, 60000, 2)
            try:
                rtp, _ = await loop.create_datagram_endpoint(
                    lambda: _RtpProtocol(sink), local_addr=("0.0.0.0", port)
                )
            except OSError:
                continue
            try:
                rtcp, _ = await loop.create_datagram_endpoint(
                    asyncio.DatagramProtocol, local_addr=("0.0.0.0", port + 1)
                )
            except OSError:
                rtp.close()
                continue
            self._udp = [rtp, rtcp]
            return port
        raise RtspError("No free UDP port for RTP")

    async def async_receive(
        self, query: str, sink: Callable[[bytes], None], until: Callable[[], bool]
    ) -> None:
        """Tune, stream SI tables into ``sink`` until ``until()`` is true."""
        if self.tcp:
            transport = "RTP/AVP/TCP;interleaved=0-1"
        else:
            port = await self._open_udp(sink)
            transport = f"RTP/AVP;unicast;client_port={port}-{port + 1}"
        url = f"rtsp://{self.host}:{self.port}/?{query}&pids=0,17,18"
        headers = await self._request("SETUP", url, {"Transport": transport})
        session = headers.get("session", "")
        self._session = session.split(";")[0].strip() or None
        if match := re.search(r"timeout=(\d+)", session):
            self._timeout = max(int(match.group(1)), 10)
        self._stream_id = headers.get("com.ses.streamid", "").strip() or "0"
        if not self._session:
            raise RtspError("SAT>IP server sent no session")
        await self._request("PLAY", self._stream_url())

        keepalive = time.monotonic()
        while not until():
            if time.monotonic() - keepalive > self._timeout / 2:
                keepalive = time.monotonic()
                if self.tcp:
                    # Replies interleave with data; fire and forget.
                    assert self._writer
                    self._cseq += 1
                    self._writer.write(
                        (
                            f"OPTIONS {self._stream_url()} RTSP/1.0\r\n"
                            f"CSeq: {self._cseq}\r\nSession: {self._session}\r\n\r\n"
                        ).encode()
                    )
                else:
                    await self._request("OPTIONS", self._stream_url())
            if self.tcp:
                await self._read_interleaved(sink)
            else:
                await asyncio.sleep(0.5)

    async def _read_interleaved(self, sink: Callable[[bytes], None]) -> None:
        assert self._reader
        try:
            marker = await asyncio.wait_for(self._reader.readexactly(1), 2)
        except TimeoutError:
            return
        except asyncio.IncompleteReadError as err:
            raise RtspError("Connection closed by SAT>IP server") from err
        if marker != b"$":
            # An RTSP reply (keep-alive): skip its header block.
            line = await self._reader.readline()
            while line.strip():
                line = await self._reader.readline()
            return
        header = await self._reader.readexactly(3)
        data = await self._reader.readexactly((header[1] << 8) | header[2])
        if header[0] == 0:
            payload = rtp_payload(data)
            if payload:
                sink(payload)


# --------------------------------------------------------------- source


class SatIpSource(EpgSource):
    """EPG straight from a SAT>IP server."""

    kind = SOURCE_SATIP
    default_refresh_hours = DEFAULT_REFRESH_HOURS_SATIP

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        """Initialize."""
        super().__init__(*args, **kwargs)
        self.scan_enabled = True
        self.is_recording: Callable[[float, float], bool] = lambda _s, _e: False
        self.progress: str | None = None
        self._cancel = False

    @property
    def transponders(self) -> list[Transponder]:
        """Configured transponders."""
        return parse_transponders(self.config.get(CONF_TRANSPONDERS, ""))

    @property
    def dwell(self) -> int:
        """Maximum seconds per transponder."""
        return max(int(self.config.get(CONF_DWELL, DEFAULT_DWELL)), MIN_DWELL)

    def _in_window(self, now: float) -> bool:
        start = int(self.config.get(CONF_SCAN_WINDOW_START, 0))
        end = int(self.config.get(CONF_SCAN_WINDOW_END, 0))
        if start == end:
            return True
        hour = dt_util.as_local(datetime.fromtimestamp(now, dt_util.UTC)).hour
        if start < end:
            return start <= hour < end
        return hour >= start or hour < end

    def can_run_now(self, now: float) -> bool:
        """Only scan inside the time window and when not paused."""
        return self.scan_enabled and self._in_window(now)

    def cancel(self) -> None:
        """Abort a running scan (e.g. when paused)."""
        self._cancel = True

    def _blocked(self) -> str | None:
        if not self.scan_enabled or self._cancel:
            return "paused"
        if self.config.get(CONF_SKIP_WHILE_RECORDING, True):
            now = time.time()
            if self.is_recording(now, now + self.dwell + 60):
                return "recording"
        return None

    async def async_fetch(
        self, earliest: int, latest: int, wanted: set[str] | None
    ) -> SourceData:
        """Scan all transponders one after the other."""
        self._cancel = False
        host = str(self.config[CONF_HOST]).strip()
        port = int(self.config.get(CONF_PORT, DEFAULT_SATIP_PORT))
        tcp = self.config.get(CONF_TRANSPORT) == TRANSPORT_TCP
        collector = EpgCollector(language=self.hass.config.language[:2])
        transponders = self.transponders
        if not transponders:
            raise SourceError("No transponders configured")
        errors = []
        try:
            for index, transponder in enumerate(transponders, 1):
                if reason := self._blocked():
                    raise SourceError(f"Scan stopped ({reason})")
                self.progress = f"{index}/{len(transponders)} {transponder.label}"
                started = time.monotonic()
                before = collector.event_count()
                collector.last_new = started

                def done(started: float = started) -> bool:
                    elapsed = time.monotonic() - started
                    if self._cancel or elapsed >= self.dwell:
                        return True
                    return (
                        elapsed >= MIN_DWELL
                        and time.monotonic() - collector.last_new >= QUIET_SECONDS
                    )

                try:
                    async with SatIpSession(host, port, tcp) as session:
                        await session.async_receive(
                            transponder.query, collector.feed, done
                        )
                except (RtspError, OSError, asyncio.IncompleteReadError) as err:
                    errors.append(f"{transponder.label}: {err}")
                    _LOGGER.debug(
                        "SAT>IP transponder %s failed: %s", transponder.label, err
                    )
                    continue
                _LOGGER.debug(
                    "SAT>IP %s: %d new events in %.0fs",
                    transponder.label,
                    collector.event_count() - before,
                    time.monotonic() - started,
                )
        finally:
            self.progress = None
        if not collector.services:
            raise SourceError("; ".join(errors) or "No services received")
        if errors:
            _LOGGER.warning("SAT>IP scan incomplete: %s", "; ".join(errors))
        return collector.to_source_data(earliest, latest, wanted)

    async def async_test(self) -> int:
        """Check that the server accepts an RTSP connection."""
        host = str(self.config[CONF_HOST]).strip()
        port = int(self.config.get(CONF_PORT, DEFAULT_SATIP_PORT))
        async with SatIpSession(host, port, False):
            pass
        return 0
