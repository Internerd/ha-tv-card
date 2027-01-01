# Changelog

## 0.3.5

With thanks to @Nexxudus for the report and fixes
([#1](https://github.com/Internerd/ha-tv-card/issues/1),
[#2](https://github.com/Internerd/ha-tv-card/pull/2)).

- **Recorded files are kept** when a single recording or a timer is removed:
  TV Planner cancels the timer, or stops it if it is running, instead of
  deleting the entry (which deleted the file as well).
- **Tvheadend login**: Digest first, so the password does not go over the
  network. It is sent as Basic only over https, when Tvheadend asks for
  Basic, or when an anonymous access entry means Tvheadend never asks. Over
  plain HTTP a repair notice then says how to avoid it.
- Title patterns with many `*` can no longer block Home Assistant; `**`
  means the same as `*`.
- **Reminders and favorite events fire once**, also when the options are
  saved or Home Assistant restarts between the reminder and the programme.
- Rules, "new" marks and fired events are written at once when the
  integration reloads, so a change made just before saving the options is
  no longer lost.
- Diagnostics show how Tvheadend sees the login (account, anonymous or no
  access control) and whether it has admin rights.

## 0.3.4

- Diagnostics count, per series rule, the recordings in the Tvheadend log
  against the files the media server lists. Fewer files than log entries
  point to recordings the media server does not show (moved, deleted or not
  indexed yet). Counts and rule ids only.

## 0.3.3

- Recordings card: the **+** button and the *Scheduled* tab did nothing in
  Home Assistant. The card used a field named `preview`, which Home
  Assistant sets on every card, so drawing the new-recording form failed.
  The guide card had the same name for its programme details; both are
  renamed.

## 0.3.2

- Recordings card: on narrow screens the tabs wrap into a second line
  instead of scrolling out of sight, so *Scheduled* and *Failed* stay
  reachable on phones.
- The cards notice when Home Assistant runs a newer TV Planner than the
  page has loaded (apps keep the page open across updates) and offer to
  reload it.

## 0.3.1

- Diagnostics show whether Tvheadend answers the tuner and transponder
  queries (counts only), so a missing admin right is easy to spot. The
  number of tuners is kept even when only the transponders are refused.

## 0.3.0

- **Recording conflicts**: TV Planner reads the tuners of Tvheadend and the
  transponder of each channel. Recordings on the same transponder share a
  tuner; when more transponders are needed at once than there are tuners,
  the new binary sensor *Recording conflict* turns on, the new event
  *Recording conflict* fires and the recordings card warns. Without admin
  rights on Tvheadend the number of tuners can be set in the options.
- **Single recordings by title**: a recording with only a title records the
  next airing. If the title is not in the guide yet, it waits and is searched
  again whenever the guide updates. The recordings card can add these
  ("Once") and lists the waiting ones.
- **Repeats**: new option "Same title". Titles with `*` (such as `Tatort*`)
  compare the description by default, since films often share an episode
  title like "TV film, Germany 2024". Both defaults moved from the Tvheadend
  source to *Configure → Recordings*.
- The scheduled recordings leave out repeats that Tvheadend will skip.

## 0.2.1

- Recordings card: create series recordings with the **+** button. Titles
  may use `*` as a wildcard (`Tatort*` records every title starting with
  "Tatort"); a preview shows the matching programmes in the guide.
- Series rules on Tvheadend get the title without wildcards as their name
  (`Tatort*` becomes "Tatort"). Rules created in Tvheadend show their
  pattern, e.g. `Tatort*` for a title that may continue.
- A series title with `*` needs at least three letters, so a typo cannot
  record half the guide.

## 0.2.0

- New **Recordings** card: your finished recordings from a DLNA media server
  (or a local media folder), described with the recording log of Tvheadend.
  - Series folders by series rule or by title (switchable), movies and other
    shows, search, and "new" marks that are kept in Home Assistant.
  - Plays a recording on a DLNA player.
  - **Scheduled** tab with upcoming recordings and the series rules on
    Tvheadend; **Failed** tab with recordings that went wrong in the last
    14 days; a running recording can be stopped.
- New option **Recordings** in the integration settings to choose the media
  server.
- Diagnostics count the files of the recordings library.

## 0.1.5

- Programme guide: adding a recording or favorite no longer jumps the guide
  back to midnight; cards keep showing their data while they reload.
- Programme guide: search closes with the ✕ button, Escape, "Now", or by
  leaving an empty search field. The guide returns to where it was.

## 0.1.4

- Series recordings on Tvheadend skip episodes that were already recorded.
  The Tvheadend source has a new setting **Repeats in series recordings**
  (same episode title, same description, same season and episode, or record
  every airing; default: same episode title). It can be changed per series in the programme details.
- Series recordings created by earlier versions get the source setting once.
- Repair notice when the Tvheadend recording profile does not keep its
  recording log forever, because Tvheadend then records episodes again
  after their files were deleted.
- Diagnostics download for the integration (no addresses, passwords,
  names or titles).
- `tv_planner.add_rule` accepts `dedup` for series recordings.

## 0.1.3

- Single recordings on Tvheadend failed with HTTP 400 when the default
  recording profile was used: the profile field is now always sent.
- Programme guide: "Now", the days and search share one bar, and the
  preview keeps a fixed height so the guide no longer jumps while you move
  over programmes or details load.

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
