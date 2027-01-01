"""Constants for TV Planner."""

from __future__ import annotations

from typing import Final

DOMAIN: Final = "tv_planner"
NAME: Final = "TV Planner"
VERSION: Final = "0.3.5"

# Frontend
FRONTEND_URL_BASE: Final = "/tv_planner_static"
FRONTEND_SCRIPT: Final = "tv-planner-cards.js"

# Source (subentry) types
SOURCE_XMLTV: Final = "xmltv"
SOURCE_TVHEADEND: Final = "tvheadend"
SOURCE_M3U: Final = "m3u"
SOURCE_SATIP: Final = "satip"
SOURCE_TYPES: Final = (SOURCE_XMLTV, SOURCE_TVHEADEND, SOURCE_M3U, SOURCE_SATIP)

# Common source options
CONF_PRIORITY: Final = "priority"
CONF_REFRESH_HOURS: Final = "refresh_hours"

# XMLTV / M3U
CONF_URLS: Final = "urls"
CONF_URL: Final = "url"
CONF_PLACEHOLDERS: Final = "placeholder_titles"
CONF_USE_PLAYLIST_EPG: Final = "use_playlist_epg"
CONF_EXTRA_EPG_URLS: Final = "extra_epg_urls"

# Tvheadend
CONF_HOST: Final = "host"
CONF_USERNAME: Final = "username"
CONF_PASSWORD: Final = "password"
CONF_VERIFY_SSL: Final = "verify_ssl"
CONF_USE_EPG: Final = "use_epg"
CONF_USE_DVR: Final = "use_dvr"
CONF_DVR_PROFILE: Final = "dvr_profile"
CONF_TAG: Final = "comment_tag"
CONF_DEDUP: Final = "dedup"

# SAT>IP
CONF_PORT: Final = "port"
CONF_TRANSPONDERS: Final = "transponders"
CONF_DWELL: Final = "dwell_seconds"
CONF_SCAN_WINDOW_START: Final = "scan_window_start"
CONF_SCAN_WINDOW_END: Final = "scan_window_end"
CONF_TRANSPORT: Final = "transport"
CONF_SKIP_WHILE_RECORDING: Final = "skip_while_recording"

TRANSPORT_UDP: Final = "udp"
TRANSPORT_TCP: Final = "tcp"

# Options (config entry)
OPT_CHANNELS: Final = "channels"
OPT_CHANNEL_SETTINGS: Final = "channel_settings"
OPT_CHANNEL_SORT: Final = "channel_sort"
SORT_SELECTION: Final = "selection"
SORT_NUMBER: Final = "number"
SORT_NAME: Final = "name"
OPT_DAYS_AHEAD: Final = "days_ahead"
OPT_REMINDER_LEAD: Final = "reminder_lead"
OPT_RULES_ADMIN_ONLY: Final = "rules_admin_only"
OPT_LIBRARY: Final = "library"
OPT_DEDUP: Final = "dedup"
OPT_DEDUP_PATTERN: Final = "dedup_pattern"
OPT_TUNERS: Final = "tuners"

CH_NAME: Final = "name"
CH_ALIASES: Final = "aliases"
CH_OFFSET: Final = "offset"
CH_NUMBER: Final = "number"
CH_LOGO: Final = "logo"

DEFAULT_DAYS_AHEAD: Final = 7
DEFAULT_REMINDER_LEAD: Final = 5
DEFAULT_REFRESH_HOURS_XMLTV: Final = 6
DEFAULT_REFRESH_HOURS_TVH: Final = 1
DEFAULT_REFRESH_HOURS_SATIP: Final = 24
DEFAULT_TAG: Final = "tv_planner"

# Duplicate handling of series rules: Tvheadend autorec "record" values that
# compare with the recordings of the same rule ("Local: ..." in Tvheadend).
DEDUP_MODES: Final = {
    "subtitle": 8,
    "description": 9,
    "title": 7,
    "episode": 6,
    "off": 0,
}
DEFAULT_DEDUP: Final = "subtitle"
# Wildcard rules such as "Tatort*": the subtitle of films is often only
# "Film, <country> <year>", so the description tells repeats apart.
DEFAULT_DEDUP_PATTERN: Final = "description"
# Tvheadend "Recording info retention period": only "forever" keeps the
# history that duplicate detection needs.
TVH_RETENTION_FOREVER: Final = 2147483647
TVH_RETENTION_ON_REMOVE: Final = 2147483646
DEFAULT_PLACEHOLDERS: Final = (
    "No Data",
    "Keine Daten",
    "No Information",
    "Keine Informationen",
    "To Be Announced",
)
DEFAULT_SATIP_PORT: Final = 554
DEFAULT_DWELL: Final = 30
RETRY_MINUTES: Final = 60
KEEP_PAST_HOURS: Final = 12
MAX_DESCRIPTION: Final = 1500

# Rules
RULE_FAVORITE: Final = "favorite"
RULE_SERIES: Final = "series"
RULE_ONCE: Final = "once"
RULE_REMINDER: Final = "reminder"
RULE_TYPES: Final = (RULE_FAVORITE, RULE_SERIES, RULE_ONCE, RULE_REMINDER)
RECORDING_RULES: Final = (RULE_SERIES, RULE_ONCE)

# Signals / events
SIGNAL_UPDATED: Final = f"{DOMAIN}_updated"
EVENT_TYPE_REMINDER: Final = "reminder"
EVENT_TYPE_FAVORITE: Final = "favorite_starting"
EVENT_TYPE_CONFLICT: Final = "conflict"

STORAGE_VERSION: Final = 1
STORAGE_KEY_RULES: Final = f"{DOMAIN}.rules"
STORAGE_KEY_CACHE: Final = f"{DOMAIN}.cache"
STORAGE_KEY_LIBRARY: Final = f"{DOMAIN}.library"
STORAGE_KEY_EVENTS: Final = f"{DOMAIN}.events"

# Recordings library: how long a scan of the media server is reused.
LIBRARY_TTL: Final = 120
