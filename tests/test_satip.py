"""Tests for the DVB SI parser and the SAT>IP client."""

from __future__ import annotations

import asyncio
import re
import time
from unittest.mock import patch

from homeassistant.core import HomeAssistant
import pytest

from custom_components.tv_planner.const import (
    CONF_DWELL,
    CONF_HOST,
    CONF_PORT,
    CONF_SKIP_WHILE_RECORDING,
    CONF_TRANSPONDERS,
    CONF_TRANSPORT,
)
from custom_components.tv_planner.sources import satip as satip_module
from custom_components.tv_planner.sources.dvbsi import (
    EpgCollector,
    crc32_mpeg,
    decode_text,
)
from custom_components.tv_planner.sources.satip import (
    SatIpSource,
    parse_transponders,
    rtp_payload,
)

from .dvb_helpers import eit, packetize, sdt


def build_stream(now: int) -> bytes:
    """A transport stream with one SDT and one EIT schedule section."""
    sdt_section = sdt(
        1,
        1019,
        [(10301, b"Das Erste HD", 0x19), (10302, b"Radio", 0x02)],
    )
    eit_section = eit(
        1,
        1019,
        10301,
        [
            (1, now - 600, 3600, b"Tagesschau", b"Nachrichten", b""),
            # "Mörder" in ISO 6937 (combining diaeresis before the letter).
            (
                2,
                now + 3000,
                5400,
                b"Tatort",
                b"Der M\xc8order",
                b"\x15Lange Beschreibung \xc3\xa4",
            ),
        ],
    )
    sdt_counter, eit_counter = [0], [0]
    return packetize(0x11, [sdt_section], sdt_counter) + packetize(
        0x12, [eit_section], eit_counter
    )


def test_crc_and_text() -> None:
    """CRC of a valid section is 0; DVB text tables decode."""
    section = sdt(1, 2, [(3, b"Test", 1)])
    assert crc32_mpeg(section) == 0
    assert decode_text(b"Gr\xc8une") == "Grüne"
    assert decode_text(b"\x05Gr\xfc\xdfe") == "Grüße"
    assert decode_text(b"\x15K\xc3\xb6ln") == "Köln"
    assert decode_text(b"\x86Wichtig\x87 Text") == "Wichtig Text"


def test_collector() -> None:
    """Services and events are collected and converted."""
    now = int(time.time())
    collector = EpgCollector(language="de")
    stream = build_stream(now)
    # Feed in odd chunk sizes and twice (repeats are ignored).
    for offset in range(0, len(stream), 1000):
        collector.feed(stream[offset : offset + 1000])
    collector.feed(stream)
    assert collector.bad_sections == 0
    data = collector.to_source_data(now - 3600, now + 86400, None)
    assert list(data.channels) == ["1.1019.10301"]
    items = data.programmes["1.1019.10301"]
    assert [p.title for p in items] == ["Tagesschau", "Tatort"]
    assert items[1].subtitle == "Der Mörder"
    assert items[1].description == "Lange Beschreibung ä"
    assert items[1].categories == ("Film",)
    assert items[1].stop - items[1].start == 5400


def test_transponders() -> None:
    """Shorthand and raw query lines."""
    items = parse_transponders(
        "# comment\n11494,h,dvbs2,22000\n12188 v dvbs 27500 2\nfreq=474&msys=dvbt2&bw=8&pids=0"
    )
    assert (
        items[0].query
        == "src=1&freq=11494&pol=h&msys=dvbs2&mtype=8psk&sr=22000&plts=on"
    )
    assert "src=2" in items[1].query and "mtype=qpsk" in items[1].query
    assert items[2].query == "freq=474&msys=dvbt2&bw=8"
    with pytest.raises(ValueError):
        parse_transponders("11494,x,dvbs2,22000")


def test_rtp_payload() -> None:
    """RTP header with CSRC is stripped."""
    packet = bytes([0x81, 33, 0, 1]) + b"\x00" * 8 + b"\x00" * 4 + b"TS"
    assert rtp_payload(packet) == b"TS"
    assert rtp_payload(b"\x00" * 4) == b""


class FakeSatIpServer:
    """Minimal RTSP server that streams the test transport stream."""

    def __init__(self, stream: bytes) -> None:
        self.stream = stream
        self.requests: list[str] = []
        self.server: asyncio.Server | None = None
        self.port = 0

    async def start(self) -> None:
        self.server = await asyncio.start_server(self._handle, "127.0.0.1", 0)
        self.port = self.server.sockets[0].getsockname()[1]

    async def stop(self) -> None:
        assert self.server
        self.server.close()
        await self.server.wait_closed()

    def _rtp(self) -> list[bytes]:
        packets = [
            self.stream[i : i + 188 * 7] for i in range(0, len(self.stream), 188 * 7)
        ]
        return [
            bytes([0x80, 33, 0, n & 0xFF]) + b"\x00" * 8 + p
            for n, p in enumerate(packets)
        ]

    async def _handle(
        self, reader: asyncio.StreamReader, writer: asyncio.StreamWriter
    ) -> None:
        sender: asyncio.Task | None = None
        loop = asyncio.get_running_loop()
        udp = None
        try:
            while True:
                lines = []
                while True:
                    line = (await reader.readline()).decode()
                    if not line:
                        return
                    if not line.strip():
                        break
                    lines.append(line.strip())
                if not lines:
                    continue
                self.requests.append(lines[0])
                headers = dict(
                    line.split(": ", 1) for line in lines[1:] if ": " in line
                )
                method = lines[0].split(" ")[0]
                reply = [
                    "RTSP/1.0 200 OK",
                    f"CSeq: {headers.get('CSeq', '0')}",
                    "Session: 12345678;timeout=30",
                ]
                if method == "SETUP":
                    reply += [
                        "com.ses.streamID: 7",
                        f"Transport: {headers['Transport']}",
                    ]
                    if match := re.search(r"client_port=(\d+)", headers["Transport"]):
                        udp_port = int(match.group(1))
                        udp, _ = await loop.create_datagram_endpoint(
                            asyncio.DatagramProtocol,
                            remote_addr=("127.0.0.1", udp_port),
                        )
                writer.write(("\r\n".join(reply) + "\r\n\r\n").encode())
                await writer.drain()
                if method == "PLAY":
                    sender = asyncio.create_task(self._send(writer, udp))
                if method == "TEARDOWN":
                    break
        finally:
            if sender:
                sender.cancel()
            if udp:
                udp.close()
            writer.close()

    async def _send(self, writer: asyncio.StreamWriter, udp) -> None:
        while True:
            for packet in self._rtp():
                if udp is not None:
                    udp.sendto(packet)
                else:
                    writer.write(b"$\x00" + len(packet).to_bytes(2, "big") + packet)
            await asyncio.sleep(0.05)


@pytest.mark.enable_socket
@pytest.mark.parametrize("transport", ["tcp", "udp"])
async def test_satip_scan(hass: HomeAssistant, transport: str, socket_enabled) -> None:
    """A full scan against the fake server."""
    now = int(time.time())
    server = FakeSatIpServer(build_stream(now))
    await server.start()
    source = SatIpSource(
        hass,
        "satip",
        "SAT>IP",
        {
            CONF_HOST: "127.0.0.1",
            CONF_PORT: server.port,
            CONF_TRANSPORT: transport,
            CONF_TRANSPONDERS: "11494,h,dvbs2,22000\n",
            CONF_DWELL: 2,
            CONF_SKIP_WHILE_RECORDING: True,
        },
    )
    try:
        with (
            patch.object(satip_module, "MIN_DWELL", 0.5),
            patch.object(satip_module, "QUIET_SECONDS", 0.5),
        ):
            data = await source.async_fetch(now - 3600, now + 86400, None)
    finally:
        await server.stop()
    assert [c.name for c in data.channels.values()] == ["Das Erste HD"]
    assert len(data.programmes["1.1019.10301"]) == 2
    assert server.requests[0].startswith("SETUP rtsp://127.0.0.1")
    assert "pids=0,17,18" in server.requests[0]
    assert any(r.startswith("PLAY") for r in server.requests)
    assert any(r.startswith("TEARDOWN") for r in server.requests)


async def test_satip_skips_while_recording(hass: HomeAssistant) -> None:
    """No tuner is used while the recorder is busy."""
    source = SatIpSource(
        hass,
        "satip",
        "SAT>IP",
        {CONF_HOST: "127.0.0.1", CONF_TRANSPONDERS: "11494,h,dvbs2,22000"},
    )
    source.is_recording = lambda _s, _e: True
    with pytest.raises(Exception, match="recording"):
        await source.async_fetch(0, 1, None)
