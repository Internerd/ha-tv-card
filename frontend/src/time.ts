import { t } from "./i18n";
import type { HomeAssistant } from "./types";

const formatters = new Map<string, Intl.DateTimeFormat>();

export function timeZone(hass: HomeAssistant): string | undefined {
  if (hass.locale?.time_zone === "server") return hass.config.time_zone;
  return undefined;
}

function locale(hass: HomeAssistant): string {
  return hass.locale?.language || hass.language || "en";
}

function formatter(hass: HomeAssistant, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const zone = timeZone(hass);
  const hour12 =
    hass.locale?.time_format === "12" ? true : hass.locale?.time_format === "24" ? false : undefined;
  const key = `${locale(hass)}|${zone}|${hour12}|${JSON.stringify(options)}`;
  let fmt = formatters.get(key);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat(locale(hass), { ...options, timeZone: zone, hour12 });
    formatters.set(key, fmt);
  }
  return fmt;
}

/** "20:15" */
export function fmtTime(hass: HomeAssistant, epoch: number): string {
  return formatter(hass, { hour: "2-digit", minute: "2-digit" }).format(epoch * 1000);
}

/** "Mo., 8.12." */
export function fmtDay(hass: HomeAssistant, epoch: number): string {
  return formatter(hass, { weekday: "short", day: "numeric", month: "numeric" }).format(
    epoch * 1000,
  );
}

/** Calendar parts of an instant in the display time zone. */
function parts(hass: HomeAssistant, epoch: number): Record<string, number> {
  const fmt = formatter(hass, {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hourCycle: "h23",
  } as Intl.DateTimeFormatOptions);
  const out: Record<string, number> = {};
  for (const part of fmt.formatToParts(epoch * 1000)) {
    if (part.type !== "literal") out[part.type] = Number(part.value);
  }
  if (out.hour === 24) out.hour = 0;
  return out;
}

/** Offset of the display time zone at an instant, in seconds. */
function offset(hass: HomeAssistant, epoch: number): number {
  const p = parts(hass, epoch);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) / 1000;
  return asUtc - Math.floor(epoch);
}

/** Epoch of local midnight of the day containing ``epoch`` (+ ``days``). */
export function startOfDay(hass: HomeAssistant, epoch: number, days = 0): number {
  const p = parts(hass, epoch);
  const guess = Date.UTC(p.year, p.month - 1, p.day + days) / 1000;
  let result = guess - offset(hass, guess);
  result = guess - offset(hass, result);
  return result;
}

/** Epoch of a local clock time ("20:15") on the day of ``epoch``. */
export function atLocalTime(hass: HomeAssistant, epoch: number, hhmm: string): number {
  const [h, m] = hhmm.split(":").map((v) => Number(v));
  const p = parts(hass, epoch);
  const guess = Date.UTC(p.year, p.month - 1, p.day, h || 0, m || 0) / 1000;
  let result = guess - offset(hass, guess);
  result = guess - offset(hass, result);
  return result;
}

/** "45 Min." / "1 Std. 30 Min." */
export function fmtDuration(hass: HomeAssistant, seconds: number): string {
  const minutes = Math.max(0, Math.round(seconds / 60));
  if (minutes < 60) return t(hass, "min", { n: minutes });
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? t(hass, "hours_min", { h, m }) : t(hass, "hours", { h });
}

/** "Heute" / "Morgen" / weekday + date. */
export function dayLabel(hass: HomeAssistant, epoch: number, now: number): string {
  const today = startOfDay(hass, now);
  const day = startOfDay(hass, epoch);
  const diff = Math.round((day - today) / 86400);
  if (diff === 0) return t(hass, "today");
  if (diff === 1) return t(hass, "tomorrow");
  if (diff === -1) return t(hass, "yesterday");
  return fmtDay(hass, epoch);
}

export function nowEpoch(): number {
  return Math.floor(Date.now() / 1000);
}
