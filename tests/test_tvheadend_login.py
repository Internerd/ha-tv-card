"""Login to Tvheadend: the password never goes out unencrypted without need."""

from __future__ import annotations

import base64
from collections.abc import AsyncIterator
from hashlib import md5
import re

from aiohttp import web
from homeassistant.core import HomeAssistant
import pytest

from custom_components.tv_planner.sources.tvheadend import (
    SourceAuthError,
    TvheadendSource,
)

USER = "ha"
PASSWORD = "secret"
REALM = "tvheadend"
NONCE = "0123456789abcdef"


def _md5(text: str) -> str:
    return md5(text.encode(), usedforsecurity=False).hexdigest()


class FakeServer:
    """Answers like Tvheadend with Digest, Basic or anonymous access."""

    def __init__(self, mode: str) -> None:
        self.mode = mode
        self.basic_seen = False
        self.paths: list[str] = []

    def _user(self, request: web.Request) -> str | None:
        """The authenticated user, "" for none, None for wrong credentials."""
        header = request.headers.get("Authorization", "")
        if header.startswith("Basic "):
            self.basic_seen = True
            name, _, secret = base64.b64decode(header[6:]).decode().partition(":")
            ok = self.mode in ("basic", "anonymous") and (name, secret) == (
                USER,
                PASSWORD,
            )
            return USER if ok else None
        if header.startswith("Digest ") and self.mode != "basic":
            parts = dict(re.findall(r'(\w+)="?([^",]*)"?', header[7:]))
            ha1 = _md5(f"{parts['username']}:{REALM}:{PASSWORD}")
            ha2 = _md5(f"{request.method}:{parts['uri']}")
            expected = _md5(
                f"{ha1}:{parts['nonce']}:{parts['nc']}:{parts['cnonce']}"
                f":{parts['qop']}:{ha2}"
            )
            ok = parts["username"] == USER and parts["response"] == expected
            return USER if ok else None
        return ""

    async def handle(self, request: web.Request) -> web.Response:
        self.paths.append(request.path)
        user = self._user(request)
        if user is None or (user == "" and self.mode != "anonymous"):
            challenge = (
                f'Basic realm="{REALM}"'
                if self.mode == "basic"
                else f'Digest realm="{REALM}", qop="auth", nonce="{NONCE}"'
            )
            return web.Response(status=401, headers={"WWW-Authenticate": challenge})
        if request.path == "/comet/poll":
            message = {
                "notificationClass": "accessUpdate",
                "username": user,
                "admin": 1 if user else 0,
                "dvr": 1,
            }
            return web.json_response({"boxid": "box", "messages": [message]})
        return web.json_response({"sw_version": "4.3", "user": user})


@pytest.fixture
async def server(socket_enabled) -> AsyncIterator[callable]:
    """Start a fake Tvheadend; returns a factory taking the mode."""
    runners: list[web.AppRunner] = []

    async def start(mode: str) -> tuple[FakeServer, str]:
        fake = FakeServer(mode)
        app = web.Application()
        app.router.add_route("*", "/{tail:.*}", fake.handle)
        runner = web.AppRunner(app)
        await runner.setup()
        site = web.TCPSite(runner, "127.0.0.1", 0)
        await site.start()
        runners.append(runner)
        port = runner.addresses[0][1]
        return fake, f"http://127.0.0.1:{port}"

    yield start
    for runner in runners:
        await runner.cleanup()


def _source(hass: HomeAssistant, host: str, password: str = PASSWORD):
    return TvheadendSource(
        hass,
        "tvh",
        "Tvheadend",
        {"host": host, "username": USER, "password": password, "verify_ssl": False},
    )


async def test_digest_sends_no_password(hass: HomeAssistant, server) -> None:
    """With Digest the password itself never goes over the network."""
    fake, host = await server("digest")
    source = _source(hass, host)
    info = await source.async_server_info()
    assert info["user"] == USER
    assert source.login == "user"
    assert source.login_admin is True
    assert not source.cleartext_login
    assert not source.anonymous_access
    assert not fake.basic_seen


async def test_basic_when_the_server_asks(hass: HomeAssistant, server) -> None:
    """A server that wants Basic gets it, and a repair notice is due."""
    fake, host = await server("basic")
    source = _source(hass, host)
    info = await source.async_server_info()
    assert info["user"] == USER
    assert source.cleartext_login
    assert not source.anonymous_access
    assert fake.basic_seen


async def test_anonymous_access_still_logs_in(hass: HomeAssistant, server) -> None:
    """Tvheadend that never asks still gets the account, not anonymous rights."""
    fake, host = await server("anonymous")
    source = _source(hass, host)
    info = await source.async_server_info()
    assert info["user"] == USER
    assert source.anonymous_access
    assert source.login == "user"
    assert source.cleartext_login
    # The login is checked once, not before every request.
    await source.async_server_info()
    assert fake.paths.count("/comet/poll") == 2


async def test_wrong_password(hass: HomeAssistant, server) -> None:
    """Rejected credentials are reported as such."""
    fake, host = await server("digest")
    source = _source(hass, host, password="wrong")
    with pytest.raises(SourceAuthError):
        await source.async_server_info()
    assert not fake.basic_seen
