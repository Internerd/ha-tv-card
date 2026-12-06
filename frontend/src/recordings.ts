/** Grouping of recordings into series folders, movies and other shows. */
import type { Recording } from "./types";

export type GroupMode = "rule" | "title";
export type GroupKind = "folder" | "movie" | "show";

export interface RecordingGroup {
  key: string;
  kind: GroupKind;
  title: string;
  items: Recording[];
  /** Start of the newest item (0 if unknown). */
  latest: number;
  unseen: number;
  /** Tvheadend series rule, if all items came from one. */
  series: string | null;
  channel: string | null;
  channelName: string | null;
  image: string | null;
}

const MOVIE_FOLDER = /^(filme?|films?|movies?|kino|spielfilme?)$/i;
const MOVIE_MINUTES = 75;

export function normalize(text: string): string {
  return text
    .toLocaleLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** EIT content nibble 0x1 is "Movie/Drama". */
function movieGenre(item: Recording): boolean {
  return (item.genre ?? []).some((g) => g >= 0x10 && g <= 0x1f);
}

export function isMovie(item: Recording): boolean {
  if (item.folder.length && MOVIE_FOLDER.test(item.folder[0])) return true;
  if (item.episode || item.series) return false;
  const minutes = item.start && item.stop ? (item.stop - item.start) / 60 : 0;
  return minutes >= MOVIE_MINUTES || (movieGenre(item) && minutes >= 60);
}

export type PatternKind = "exact" | "prefix" | "suffix" | "contains" | "pattern";

/** What a series title with "*" wildcards matches, and its words. */
export function patternInfo(pattern: string): { kind: PatternKind; text: string } {
  const clean = pattern.replace(/\s+/g, " ").trim();
  const text = clean.replace(/^[\s*]+|[\s*]+$/g, "");
  const inner = text.includes("*");
  const head = clean.startsWith("*");
  const tail = clean.endsWith("*");
  if (inner || !text) return { kind: "pattern", text: clean };
  if (head && tail) return { kind: "contains", text };
  if (tail) return { kind: "prefix", text };
  if (head) return { kind: "suffix", text };
  return { kind: "exact", text };
}

/** A series title for folders: "Tatort*" is shown as "Tatort". */
export function plainTitle(pattern: string): string {
  return pattern.replace(/^[\s*]+|[\s*]+$/g, "") || pattern;
}

function folderKey(item: Recording, mode: GroupMode): [string, string] | null {
  if (mode === "title") return [`t:${normalize(item.title)}`, item.title];
  if (item.series) return [`s:${item.series}`, item.series_title ? plainTitle(item.series_title) : item.title];
  // A sub-folder on the media server (e.g. "Serien/Tatort") is a series too.
  if (item.folder.length >= 2) {
    return [`f:${item.folder.join("/")}`, item.folder[item.folder.length - 1]];
  }
  return null;
}

function newest(items: Recording[]): Recording[] {
  return [...items].sort((a, b) => (b.start ?? 0) - (a.start ?? 0));
}

function makeGroup(key: string, kind: GroupKind, title: string, items: Recording[]): RecordingGroup {
  const sorted = newest(items);
  const series = new Set(sorted.map((i) => i.series ?? ""));
  const channels = new Set(sorted.map((i) => i.channel ?? i.channel_name ?? ""));
  const first = sorted[0];
  return {
    key,
    kind,
    title,
    items: sorted,
    latest: first?.start ?? 0,
    unseen: sorted.filter((i) => !i.watched).length,
    series: series.size === 1 ? first.series ?? null : null,
    channel: channels.size === 1 ? first.channel ?? null : null,
    channelName: channels.size === 1 ? first.channel_name ?? null : null,
    image: sorted.find((i) => i.image)?.image ?? null,
  };
}

/** Folders (newest first), then single movies and shows (newest first). */
export function groupRecordings(items: Recording[], mode: GroupMode): RecordingGroup[] {
  const folders = new Map<string, { title: string; items: Recording[] }>();
  const singles: Recording[] = [];
  for (const item of items) {
    const key = folderKey(item, mode);
    if (!key) {
      singles.push(item);
      continue;
    }
    const group = folders.get(key[0]) ?? { title: key[1], items: [] };
    group.items.push(item);
    folders.set(key[0], group);
  }
  const out: RecordingGroup[] = [];
  for (const [key, group] of folders) {
    // By title, a single programme only becomes a folder if it is an episode.
    const lone = group.items.length === 1 ? group.items[0] : null;
    if (mode === "title" && lone && !lone.episode && !lone.series && lone.folder.length < 2) {
      singles.push(lone);
      continue;
    }
    out.push(makeGroup(key, "folder", group.title, group.items));
  }
  out.sort((a, b) => b.latest - a.latest);
  for (const item of newest(singles)) {
    out.push(makeGroup(`i:${item.id}`, isMovie(item) ? "movie" : "show", item.title, [item]));
  }
  return out;
}

/** "Season 2.Episode 5" / "Staffel 2.Folge 5" / "S02E05" → "S2 E5". */
export function episodeLabel(episode: string | null | undefined): string {
  if (!episode) return "";
  const match = episode.match(/(\d+)\D+?(\d+)/);
  if (match && /season|staffel|^s\d/i.test(episode)) {
    return `S${Number(match[1])} E${Number(match[2])}`;
  }
  const single = episode.match(/(?:episode|folge|^e)\D*(\d+)/i);
  return single ? `E${Number(single[1])}` : episode;
}

/** A stable colour for items without a picture. */
export function hue(text: string): number {
  let h = 0;
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return h;
}

export function matchesQuery(item: Recording, query: string): boolean {
  const q = normalize(query);
  if (!q) return true;
  return [item.title, item.subtitle, item.description, item.channel_name, item.series_title]
    .filter(Boolean)
    .some((text) => normalize(String(text)).includes(q));
}
