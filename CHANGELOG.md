# Changelog

## 0.1.2

- Source devices are linked to the TV Planner device through the device
  registry, which removes a deprecation warning in newer Home Assistant
  versions.

## 0.1.1

- Channel names no longer show the country prefix some guides use
  ("DE - Das Erste" becomes "Das Erste").

## 0.1.0

First release.

- Integration `tv_planner` with EPG sources as sub-entries: XMLTV, M3U
  playlists, Tvheadend (EPG and recordings) and SAT>IP (EPG read directly
  from the satellite stream).
- Channel selection, display names, aliases, time offsets and channel numbers
  in the integration options (administrators only).
- Favorites, series recordings, single recordings and reminders, with to-do
  lists, calendars, sensors and an event entity for automations.
- Dashboard cards: "On now" (with optional live Twitch channels),
  "Up next" and a full programme guide with a live time line.
