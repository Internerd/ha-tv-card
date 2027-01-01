# TV Planner for Home Assistant

A programme guide for Home Assistant: an integration that collects TV listings
from your own sources, plus dashboard cards to browse them, mark favorites,
plan recordings and watch what was recorded.

| On now | Up next | Programme guide |
| --- | --- | --- |
| ![On now](docs/images/foryou.png) | ![Up next](docs/images/next.png) | ![Programme guide](docs/images/epg.png) |

- **On now** shows what is running on your channels, or only what is running
  *for you* (favorites, recordings, reminders), optionally together with
  Twitch channels that are live right now.
- **Up next** shows what starts after the current programme, or at fixed
  times such as 20:15.
- **Programme guide** is a scrollable grid with a live time line, a day
  picker, search and a preview of the selected programme.
- **Recordings** lists your finished recordings in series folders and
  movies, shows what is scheduled and plays a recording on a DLNA player.

Tap any programme to see its details and to add a favorite, a series
recording, a single recording or a reminder, or to switch your TV to that
channel.

![Programme details](docs/images/details.png)

## Installation

### HACS

1. In HACS, open the menu and choose **Custom repositories**.
2. Add `https://github.com/Internerd/ha-tv-card` with the type **Integration**.
3. Install **TV Planner** and restart Home Assistant.

### Manual

Copy `custom_components/tv_planner` into the `custom_components` folder of
your Home Assistant configuration and restart.

The dashboard cards are part of the integration. You do not need to add a
dashboard resource; they are available in the card picker once the
integration is set up.

## Setup

Go to **Settings → Devices & services → Add integration** and add
**TV Planner**. Everything else is configured on that integration, which only
administrators can reach. The cards have no source settings, so users without
admin rights cannot change where the data comes from.

### Sources

Each source is added with the **+** button on the integration page
("Add XMLTV source", "Add Tvheadend server", …) and can be changed later with
**Reconfigure**. You can combine several sources; when two of them describe
the same channel, the one with the lower **priority** number wins and the
others only fill gaps.

| Source | What it does |
| --- | --- |
| **XMLTV** | Downloads an XMLTV guide (`.xml`, `.xml.gz` or `.xml.xz`). Several addresses can be given; the next one is used when one fails. Files below the Home Assistant configuration folder can be used too. Placeholder entries such as "No Data" are ignored. |
| **M3U playlist** | Reads channel names, logos and numbers from an IPTV playlist and uses the guide named in the playlist (`url-tvg` / `x-tvg-url`) plus any extra XMLTV addresses. |
| **Tvheadend** | Reads channels and EPG from a Tvheadend server and, if you enable it, manages recordings there: favorites stay in Home Assistant, series recordings become auto-recordings, single recordings become timers. Choose the recording profile in the second step. |
| **SAT>IP** | Reads the EPG that broadcasters send over satellite, straight from a SAT>IP server, without Tvheadend. Servers on your network are found automatically. |

#### Tvheadend login

TV Planner logs in with Digest, which does not send the password over the
network. It sends the password as plain (Basic) login only over `https://`,
or when Tvheadend asks for Basic, or when an anonymous access entry lets
Tvheadend answer without asking (otherwise lists would come back with the
anonymous rights). Over plain HTTP a repair notice then explains how to
avoid it.

Removing a single recording or a timer cancels it on Tvheadend, or stops it
if it is running; recorded files are never deleted.

#### SAT>IP and tuners

Reading the EPG from satellite occupies a tuner of your SAT>IP server for the
whole scan (a few minutes per run). If the same server is used by Tvheadend
or a TV, a scan can take the tuner those need, or fail because no tuner is
free. To keep that from happening:

- The scan only runs inside the **scan window** (default 03:00–05:00).
- **Do not scan while recording** skips the scan while a Tvheadend recording
  is running (needs a Tvheadend source with recordings enabled).
- The **EPG scan** switch pauses the scan entirely.

If Tvheadend already uses your SAT>IP server, the Tvheadend source usually
gives you the same EPG without taking an extra tuner.

The default transponder list covers the main German channels on
Astra 19.2°E. You can replace it with your own, one per line, for example
`11494,h,dvbs2,22000` (frequency in MHz, polarisation, `dvbs` or `dvbs2`,
symbol rate, optionally the satellite position number). Raw SAT>IP queries
such as `freq=474&msys=dvbt2&bw=8&plp=0` work for DVB-T/T2/C.

### Channels and general options

Use **Configure** on the integration:

- **Channels**: pick the channels to show and how to sort them (as selected,
  by channel number or by name). Without a selection, the first 40 channels
  are used.
- **Edit channel**: display name, other names (to merge the same channel from
  different sources), time offset in minutes, channel number on your TV and a
  logo address.
- **Recordings**: the media server that holds your finished recordings (see
  [Recordings](#recordings)).
- **General**: how many days ahead to load, how many minutes before a
  programme the reminder fires, and whether only administrators may change favorites
  and recordings.

## Cards

All cards have a visual editor. They share these options:

| Option | Description |
| --- | --- |
| `title` | Card title. |
| `channels` | Channel names or keys to show, in this order. Empty means all channels of the integration. |
| `media_player` | Media player used by "Switch on TV". It receives `media_player.play_media` with the channel number and the content type `channel`. |
| `tap_action` | `details` (default), `switch` (switch the TV to the channel) or `none`. |

### On now

```yaml
type: custom:tv-planner-now-card
title: On now
mode: channels        # or for_you
max_items: 6
show_progress: true
show_next: true
```

With `mode: for_you` the card shows only programmes with a favorite,
recording or reminder, first those running now and then those starting
within `hours_ahead` (default 12).

#### Live Twitch channels

The card can add Twitch channels that are live, using the sensors of the
[Twitch integration](https://www.home-assistant.io/integrations/twitch/).
Instead of an end time, it shows since when the channel has been live.

```yaml
type: custom:tv-planner-now-card
mode: for_you
twitch:
  show: true
  todo: todo.streamers          # optional: only and in the order of this list
  sort: list                     # list, viewers, started or name
  max: 3                         # only the first 3 live channels
```

Which channels are used:

- `entities`: a fixed list of Twitch sensors, or
- `todo`: a to-do list whose open items name the channels (sensor name or
  entity ID). Completed items are skipped, so ticking an item hides the
  channel. The order of the list is used with `sort: list`, or
- neither: all Twitch sensors.

### Up next

```yaml
type: custom:tv-planner-next-card
title: Up next
times: [next, "20:15", "22:00"]
max_items: 6
```

`next` means "after the current programme"; other entries are times of day.

### Programme guide

```yaml
type: custom:tv-planner-epg-card
title: TV guide
hour_width: 240     # pixels per hour
row_height: 56
height: 600         # optional, scroll inside the card
days: 7
show_preview: true
```

### Recordings

| Overview | Series folder |
| --- | --- |
| ![Recordings](docs/images/recordings.png) | ![Series folder](docs/images/recordings-series.png) |

```yaml
type: custom:tv-planner-recordings-card
title: Recordings
group_by: rule          # rule or title
show_scheduled: true
show_failed: true
players:                # optional, default: all DLNA players
  - media_player.living_room_tv
height: 700             # optional, scroll inside the card
```

The card shows the video files on a media server and describes them with the
recording log of Tvheadend (episode, description, channel, series). Files
that were moved or cut by a script are found by their name, as long as it
still contains the title or the start time Tvheadend wrote into it.

To use it:

1. Share the recording folder with a DLNA media server (for example
   ReadyMedia/MiniDLNA on the machine that stores the files).
2. Add the server in Home Assistant: *Settings → Devices & services →
   Add integration → DLNA Digital Media Server*.
3. Choose it under *TV Planner → Configure → Recordings*. A local media folder
   (`media-source://media_source/local/...`) works as well.

What the card does:

- **Folders**: recordings of the same series rule (or with the same title,
  switchable in the card) are grouped, newest first. Sub-folders on the media
  server, such as `Series/<title>`, count as series too.
- **New**: recordings you have not marked as seen. Marks are stored in Home
  Assistant and shared by all users.
- **Scheduled**: upcoming recordings and the series rules of Tvheadend. Rules
  created with TV Planner can be changed or removed there. Recordings that
  need more tuners than there are get a warning (see [Recording
  conflicts](#recording-conflicts)).
- **New recording** (the **+** button), as a series or once:
  - **Series**: type a title, optionally pick a channel and how repeats are
    detected. `*` stands for any text: `Tatort*` records everything whose
    title starts with "Tatort" and becomes the Tvheadend series rule
    "Tatort"; `*Tatort*` matches titles containing it. While you type, the
    card shows which programmes in the guide match. A title with `*` needs
    at least three letters besides the wildcard.
  - **Once**: records the next airing of a title, for example a film. If it
    is not in the guide yet, the entry waits under **Waiting for the guide**
    and is searched again whenever the guide updates.
- **Failed**: recordings of the last 14 days that Tvheadend could not record.
- A running recording is shown at the top and can be stopped.
- **Play** sends the file to a DLNA player (`media_player.play_media`).

Deleting files is not possible from the card: a DLNA server only offers
files for playback. Delete them on the server or with your own script.
Thanks to the recording log (see [Repeats in series
recordings](#repeats-in-series-recordings)) Tvheadend keeps knowing which
episodes it has recorded.

## Favorites, recordings and reminders

| Type | Meaning |
| --- | --- |
| Favorite | Marks every programme with this title (on one channel or all). |
| Series recording | Records every programme with this title. Needs a Tvheadend source with recordings. |
| Recording | Records one programme. Needs a Tvheadend source with recordings. Given only a title, it records the next airing, or waits until the title appears in the guide. |
| Reminder | Fires an event shortly before this programme starts. |

Titles may use `*` as a wildcard. Recordings that already exist in Tvheadend
are shown in the cards too, also those not created through Home Assistant.

### Repeats in series recordings

Tvheadend can skip episodes it has already recorded. *TV Planner →
Configure → Recordings* sets how a new series recognizes a repeat, with one
default for plain titles and one for titles with `*`:

| Setting | A broadcast is recorded when |
| --- | --- |
| Same episode title (default) | its episode title is new. Works with most guides. |
| Same description (default for `*` titles) | its description is new. For films, shows and documentaries. |
| Same title | its title is new. |
| Same season and episode number | its season/episode number is new. Only if your guide sends them. |
| Record every airing | always. |

Titles with `*` such as `Tatort*` usually collect films whose episode title is
only something like "TV film, Germany 2024"; comparing it would skip every
other film of that year, so these compare the description. Each series can
be changed in the programme details ("Detect repeats") and in the recordings
card. Setups from before 0.3.0 that set the default in the Tvheadend source
keep it until it is changed in the options.

Tvheadend only knows what it recorded while it keeps the entries in its
recording log. With the default profile setting the log entry disappears as
soon as a file is deleted, and the next broadcast is recorded again. TV
Planner shows a repair notice in that case. To fix it, open Tvheadend,
*Configuration → Recording → Digital Video Recorder Profiles* (view level
*Expert*) and set **Recording info retention period** to *Forever*. Moving or
renaming files outside Tvheadend does not affect the log.

### Recording conflicts

A tuner receives one transponder at a time, with all its channels: RTL, VOX
and n-tv on the same transponder need one tuner together, two channels on
different transponders need two. TV Planner reads from Tvheadend how many
tuners there are and which transponder carries each channel, and checks the
planned recordings (with their padding) against it.

When more transponders are needed at the same time than there are tuners,
the binary sensor *Recording conflict* turns on, the event *Recording
conflict* fires once for every new conflict and the recordings card shows a
warning.

Reading tuners and transponders needs an admin account on Tvheadend. Without
one, set the number of tuners under *TV Planner → Configure → Recordings*;
every channel then counts as its own transponder.

## Entities

| Entity | Description |
| --- | --- |
| Sensor *Programme data* | Overall state of the sources: OK, updating, partly failed, error. |
| Sensor *Next recording* | Start of the next planned recording. |
| Sensor *Last update* (per source) | When the source was last loaded successfully. |
| Binary sensor *Recording* | On while a recording is running (only with Tvheadend recordings). |
| Binary sensor *Recording conflict* | On while planned recordings need more tuners than there are. The attribute `conflicts` lists them. |
| Calendar *Recordings* / *Favorites* | Upcoming recordings and favorite programmes. |
| To-do *Favorites* / *Series recordings* | The favorite and series titles. Adding an item adds a rule; completing or deleting it removes the rule. |
| Event *Programme* | Fires `reminder` and `favorite_starting`. |
| Event *Recording conflict* | Fires `conflict` once for every new conflict, with `start`, `end`, `titles`, `channels`, `transponders` and `tuners`. |
| Switch *EPG scan* (per SAT>IP source) | Pauses the satellite scan. |
| Button *Refresh* (per source) | Loads the source again now. |

### Automation example

```yaml
triggers:
  - trigger: state
    entity_id: event.tv_planner_programme
    not_from: unavailable
conditions:
  - condition: state
    entity_id: event.tv_planner_programme
    attribute: event_type
    state: reminder
actions:
  - action: notify.notify
    data:
      title: "{{ trigger.to_state.attributes.title }}"
      message: >-
        Starts at
        {{ trigger.to_state.attributes.start | timestamp_custom('%H:%M') }}
        on {{ trigger.to_state.attributes.channel }}
```

The event carries `title`, `subtitle`, `channel`, `channel_key`,
`channel_number`, `start`, `stop` (Unix time), `programme_id` and `rule_id`.

A push message for recording conflicts:

```yaml
triggers:
  - trigger: state
    entity_id: event.tv_planner_recording_conflict
    not_from: unavailable
actions:
  - action: notify.notify
    data:
      title: Recording conflict
      message: >-
        {{ trigger.to_state.attributes.titles | join(', ') }} need
        {{ trigger.to_state.attributes.transponders }} tuners at
        {{ as_timestamp(trigger.to_state.attributes.start) | timestamp_custom('%a %H:%M') }},
        there are {{ trigger.to_state.attributes.tuners }}.
```

## Actions

| Action | Description |
| --- | --- |
| `tv_planner.refresh` | Load all sources again. |
| `tv_planner.add_rule` | Add a favorite, series recording, recording or reminder (`type`, `title`, `channel`, `start`; for series also `dedup`: `subtitle`, `description`, `title`, `episode` or `off`). A recording without `start` records the next airing of the title or waits for it. Returns the `rule_id`. |
| `tv_planner.remove_rule` | Remove a rule by `rule_id`, or by `type` and `title`. |
| `tv_planner.get_programmes` | Returns programmes, filtered by `channels`, `start`, `end` and `query`. |

## Diagnostics

*Settings → Devices & services → TV Planner → ⋮ → Download diagnostics*
contains the source states, rule counts and, for Tvheadend, the server
version, the recording profile's log retention and how each series
recording detects repeats, how many tuners and transponders the conflict
check knows, and for the recordings library how many files were found and
how many the recording log describes. It contains no
addresses, passwords, source or profile names, titles or channel lists.

## Development

```bash
# Integration tests
python -m pip install -r requirements_test.txt
python -m pytest tests

# Cards
cd frontend
npm ci
npm run build   # writes custom_components/tv_planner/frontend/tv-planner-cards.js
```

`frontend/demo/index.html` shows the cards with made-up data, served from the
repository root by any static web server.

## License

MIT
