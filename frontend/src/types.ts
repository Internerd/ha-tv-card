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

export type Dedup = "subtitle" | "description" | "episode" | "off";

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
