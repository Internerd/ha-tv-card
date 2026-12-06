/** Minimal Home Assistant frontend types used by the cards. */

export interface HassEntity {
  entity_id: string;
  state: string;
  attributes: Record<string, any>;
  last_changed: string;
}

export interface HassEntityRegistryDisplayEntry {
  entity_id: string;
  platform?: string;
}

export interface Connection {
  subscribeMessage<T>(
    callback: (msg: T) => void,
    msg: Record<string, unknown>,
  ): Promise<() => Promise<void>>;
}

export interface HomeAssistant {
  states: Record<string, HassEntity>;
  entities?: Record<string, HassEntityRegistryDisplayEntry>;
  connection: Connection;
  language: string;
  locale?: { language: string; time_zone?: string; time_format?: string };
  config: { time_zone: string };
  user?: { is_admin: boolean };
  callWS<T>(msg: Record<string, unknown>): Promise<T>;
  callService(
    domain: string,
    service: string,
    data?: Record<string, unknown>,
  ): Promise<unknown>;
}

export interface Channel {
  key: string;
  name: string;
  logo: string | null;
  number: string | null;
}

export interface Info {
  version: string;
  channels: Channel[];
  dvr: boolean;
  reminder_lead: number;
  can_edit: boolean;
  days_ahead: number;
}

export interface Flags {
  fav?: string;
  series?: string;
  once?: string;
  rem?: string;
  rec?: "scheduled" | "recording";
  dvr?: string;
}

/** Programme as sent by the websocket API (short keys keep it small). */
export interface Programme {
  id: string;
  s: number;
  e: number;
  t: string;
  st?: string;
  ep?: string;
  c?: string[];
  img?: string;
  f?: Flags;
  ch?: string;
}

export type Dedup = "subtitle" | "description" | "title" | "episode" | "off";

export interface ProgrammeDetail extends Programme {
  d: string | null;
  channel: Channel;
  can_record: boolean;
  /** Duplicate handling of the series recording that covers this programme. */
  dedup?: Dedup | null;
}

export type ProgrammeMap = Record<string, Programme[]>;

export interface TwitchConfig {
  show?: boolean;
  entities?: string[];
  todo?: string;
  sort?: "list" | "viewers" | "started" | "name";
  max?: number;
}

export interface BaseCardConfig {
  type: string;
  title?: string;
  channels?: string[];
  media_player?: string;
  tap_action?: "details" | "switch" | "none";
}

export interface NowCardConfig extends BaseCardConfig {
  mode?: "channels" | "for_you";
  max_items?: number;
  show_progress?: boolean;
  show_next?: boolean;
  hours_ahead?: number;
  twitch?: TwitchConfig;
}

export interface NextCardConfig extends BaseCardConfig {
  times?: string[];
  max_items?: number;
}

export interface EpgCardConfig extends BaseCardConfig {
  hour_width?: number;
  row_height?: number;
  height?: number;
  show_preview?: boolean;
  days?: number;
}

/** A finished recording on the media server. */
export interface Recording {
  id: string;
  uri: string;
  type: string;
  folder: string[];
  title: string;
  subtitle?: string | null;
  episode?: string | null;
  description?: string | null;
  start: number | null;
  stop?: number;
  channel?: string | null;
  channel_name?: string | null;
  image?: string | null;
  genre?: number[];
  year?: number | null;
  /** Tvheadend series rule (auto-recording) that recorded it. */
  series?: string | null;
  series_title?: string | null;
  watched: boolean;
}

export interface UpcomingRecording {
  uuid: string;
  title: string;
  subtitle?: string | null;
  start: number;
  stop: number;
  status: "scheduled" | "recording";
  channel: string | null;
  channel_name?: string | null;
  rule?: string | null;
  series?: string | null;
  programme_id: string | null;
}

export interface SeriesRule {
  id: string;
  rule: string | null;
  title: string;
  channel: string | null;
  enabled: boolean;
  dedup: Dedup | null;
  error: string | null;
}

export interface RulePreview {
  /** Name of the series rule on the recorder: the title without wildcards. */
  name: string;
  total: number;
  too_short: boolean;
  titles: { title: string; count: number }[];
  items: Programme[];
  /** Repeat handling a new series with this title gets by default. */
  dedup?: Dedup;
}

/** Recordings that need more transponders at once than there are tuners. */
export interface RecordingConflict {
  start: number;
  stop: number;
  uuids: string[];
  transponders: number;
}

/** A single recording whose programme is not in the guide yet. */
export interface WaitingRecording {
  id: string;
  title: string;
  channel: string | null;
  created: number;
  error?: string | null;
}

export interface AddedRule {
  id: string;
  waiting: boolean;
  channel: string | null;
  start: number | null;
}

export interface FailedRecording {
  title: string;
  subtitle?: string | null;
  start: number;
  stop: number;
  channel: string | null;
  channel_name?: string | null;
  status?: string | null;
}

export interface RecordingsData {
  configured: boolean;
  error?: string | null;
  log_error?: string | null;
  items: Recording[];
  series: SeriesRule[];
  failed: FailedRecording[];
  upcoming: UpcomingRecording[];
  waiting?: WaitingRecording[];
  /** Tuners of the recorder (null = unknown). */
  tuners?: number | null;
  conflicts?: RecordingConflict[];
  dvr: boolean;
  dvr_error?: string | null;
  can_edit: boolean;
}

export interface RecordingsCardConfig extends BaseCardConfig {
  show_scheduled?: boolean;
  show_failed?: boolean;
  group_by?: "rule" | "title";
  players?: string[];
  height?: number;
}
