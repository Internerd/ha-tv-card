/**
 * Shared data access: one store per websocket connection, so all cards on
 * a dashboard share requests and one change subscription.
 */
import type {
  AddedRule,
  Connection,
  HomeAssistant,
  Info,
  Programme,
  ProgrammeDetail,
  ProgrammeMap,
  RecordingsData,
  RulePreview,
} from "./types";

type Listener = () => void;

interface CacheEntry {
  promise: Promise<ProgrammeMap>;
  created: number;
}

const stores = new WeakMap<Connection, TvPlannerStore>();
const CACHE_SECONDS = 300;

export class TvPlannerStore {
  private hass: HomeAssistant;
  private infoPromise?: Promise<Info>;
  private cache = new Map<string, CacheEntry>();
  private listeners = new Set<Listener>();
  private unsubscribe?: Promise<() => Promise<void>>;
  version = 0;

  static get(hass: HomeAssistant): TvPlannerStore {
    let store = stores.get(hass.connection);
    if (!store) {
      store = new TvPlannerStore(hass);
      stores.set(hass.connection, store);
    }
    store.hass = hass;
    return store;
  }

  private constructor(hass: HomeAssistant) {
    this.hass = hass;
  }

  /** Register for change notifications; returns an unsubscribe function. */
  listen(listener: Listener): () => void {
    this.listeners.add(listener);
    this.ensureSubscription();
    return () => {
      this.listeners.delete(listener);
    };
  }

  private ensureSubscription(): void {
    if (this.unsubscribe) return;
    this.unsubscribe = this.hass.connection.subscribeMessage<{ what: string[] }>(
      (msg) => this.changed(msg.what),
      { type: "tv_planner/subscribe" },
    );
    this.unsubscribe.catch(() => {
      // Integration not loaded yet: retry later.
      this.unsubscribe = undefined;
      setTimeout(() => {
        if (this.listeners.size) this.ensureSubscription();
      }, 30000);
    });
  }

  private changed(what: string[]): void {
    this.cache.clear();
    if (what.includes("epg") || what.includes("reload")) this.infoPromise = undefined;
    if (what.includes("reload")) {
      // The integration was reloaded: subscribe again once it is back.
      this.unsubscribe = undefined;
      setTimeout(() => {
        this.ensureSubscription();
        this.notify();
      }, 3000);
    }
    this.notify();
  }

  private notify(): void {
    this.version++;
    for (const listener of this.listeners) listener();
  }

  info(): Promise<Info> {
    if (!this.infoPromise) {
      this.infoPromise = this.hass.callWS<Info>({ type: "tv_planner/info" });
      this.infoPromise.catch(() => {
        this.infoPromise = undefined;
      });
    }
    return this.infoPromise;
  }

  /** Programmes between two epochs; windows are cached for a few minutes. */
  programmes(start: number, end: number): Promise<ProgrammeMap> {
    const key = `${start}-${end}`;
    const now = Date.now() / 1000;
    const hit = this.cache.get(key);
    if (hit && now - hit.created < CACHE_SECONDS) return hit.promise;
    const promise = this.hass
      .callWS<{ channels: ProgrammeMap }>({ type: "tv_planner/programmes", start, end })
      .then((r) => r.channels);
    promise.catch(() => this.cache.delete(key));
    this.cache.set(key, { promise, created: now });
    if (this.cache.size > 30) {
      const oldest = [...this.cache.entries()].sort((a, b) => a[1].created - b[1].created)[0];
      this.cache.delete(oldest[0]);
    }
    return promise;
  }

  detail(id: string): Promise<ProgrammeDetail> {
    return this.hass.callWS<ProgrammeDetail>({ type: "tv_planner/programme", programme_id: id });
  }

  search(query: string): Promise<Programme[]> {
    return this.hass.callWS<Programme[]>({ type: "tv_planner/search", query, limit: 50 });
  }

  async addRule(ruleType: string, programmeId: string, channel?: string | null): Promise<void> {
    const msg: Record<string, unknown> = {
      type: "tv_planner/rule/add",
      rule_type: ruleType,
      programme_id: programmeId,
    };
    if (channel !== undefined) msg.channel = channel;
    await this.hass.callWS(msg);
  }

  /** A series recording by title; "*" in the title stands for any text. */
  async addSeries(title: string, channel: string | null, dedup?: string): Promise<void> {
    const msg: Record<string, unknown> = { type: "tv_planner/rule/add", rule_type: "series", title, channel };
    if (dedup) msg.dedup = dedup;
    await this.hass.callWS(msg);
  }

  /** A single recording by title: the next airing, or it waits for one. */
  addOnce(title: string, channel: string | null): Promise<AddedRule> {
    return this.hass.callWS<AddedRule>({ type: "tv_planner/rule/add", rule_type: "once", title, channel });
  }

  previewRule(title: string, channel: string | null): Promise<RulePreview> {
    const msg: Record<string, unknown> = { type: "tv_planner/rule/preview", title };
    if (channel) msg.channel = channel;
    return this.hass.callWS<RulePreview>(msg);
  }

  async setDedup(ruleId: string, dedup: string): Promise<void> {
    await this.hass.callWS({ type: "tv_planner/rule/update", rule_id: ruleId, dedup });
  }

  async removeRule(ruleId: string): Promise<void> {
    await this.hass.callWS({ type: "tv_planner/rule/remove", rule_id: ruleId });
  }

  async removeTimer(uuid: string): Promise<void> {
    await this.hass.callWS({ type: "tv_planner/timer/remove", uuid });
  }

  async stopTimer(uuid: string): Promise<void> {
    await this.hass.callWS({ type: "tv_planner/timer/stop", uuid });
  }

  recordings(refresh = false): Promise<RecordingsData> {
    return this.hass.callWS<RecordingsData>({ type: "tv_planner/recordings", refresh });
  }

  async setWatched(ids: string[], watched: boolean): Promise<void> {
    await this.hass.callWS({ type: "tv_planner/recording/watched", ids, watched });
  }
}
