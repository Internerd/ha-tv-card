import { LitElement, html, type PropertyValues } from "lit";
import { property, state } from "lit/decorators.js";

import { openDetails, switchChannel } from "../components/details";
import { TvPlannerStore } from "../data";
import { t } from "../i18n";
import { nowEpoch } from "../time";
import type { BaseCardConfig, Channel, HomeAssistant, Info, Programme, ProgrammeMap } from "../types";
import { checkVersion } from "../version";

/** Shared behaviour: data loading, clock, channel filtering, tap actions. */
export abstract class TvPlannerBaseCard<C extends BaseCardConfig> extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @state() protected config!: C;
  @state() protected info?: Info;
  @state() protected data?: ProgrammeMap;
  @state() protected error?: string;
  @state() protected now = nowEpoch();

  private timer?: number;
  private unlisten?: () => void;
  private loadedWindow = "";
  private loading = false;
  private reloadPending = false;

  setConfig(config: C): void {
    if (!config) throw new Error("Invalid configuration");
    this.config = config;
    this.loadedWindow = "";
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.timer = window.setInterval(() => {
      this.now = nowEpoch();
      this.maybeLoad();
    }, 20000);
    if (this.hass) this.attach();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    window.clearInterval(this.timer);
    this.unlisten?.();
    this.unlisten = undefined;
  }

  private attach(): void {
    if (this.unlisten || !this.hass) return;
    const store = TvPlannerStore.get(this.hass);
    this.unlisten = store.listen(() => this.dataChanged());
  }

  /** The integration reported a change. */
  protected dataChanged(): void {
    // Keep showing the old data while loading, so the card keeps its
    // layout and scroll position (e.g. after adding a recording).
    this.loadedWindow = "";
    this.maybeLoad();
  }

  protected willUpdate(changed: PropertyValues): void {
    if (changed.has("hass") && this.hass) {
      if (this.isConnected) this.attach();
      if (!this.info || !this.loadedWindow) this.maybeLoad();
    }
  }

  /** Time range [start, end) of programmes the card needs, or null for none. */
  protected abstract window(): [number, number] | null;

  protected async maybeLoad(): Promise<void> {
    if (!this.hass || !this.config) return;
    if (this.loading) {
      this.reloadPending = true;
      return;
    }
    const range = this.window();
    const key = range ? `${range[0]}-${range[1]}` : "none";
    if (key === this.loadedWindow && this.info) return;
    this.loading = true;
    const store = TvPlannerStore.get(this.hass);
    try {
      const [info, data] = await Promise.all([
        store.info(),
        range ? store.programmes(range[0], range[1]) : Promise.resolve({}),
      ]);
      this.info = info;
      this.data = data;
      checkVersion(this, this.hass, info.version);
      this.error = undefined;
      this.loadedWindow = key;
    } catch (err: any) {
      this.error = err?.code === "not_loaded" ? t(this.hass, "not_loaded") : err?.message || String(err);
    } finally {
      this.loading = false;
      if (this.reloadPending) {
        this.reloadPending = false;
        this.maybeLoad();
      }
    }
  }

  /** Channels in card order (config list) or integration order. */
  protected channels(): Channel[] {
    const all = this.info?.channels ?? [];
    const wanted = this.config.channels;
    if (!wanted?.length) return all;
    const byKey = new Map(all.map((c) => [c.key, c]));
    return wanted.map((k) => byKey.get(k)).filter((c): c is Channel => !!c);
  }

  protected channel(key: string): Channel | undefined {
    return this.info?.channels.find((c) => c.key === key);
  }

  protected current(key: string, at = this.now): Programme | undefined {
    return this.data?.[key]?.find((p) => p.s <= at && p.e > at);
  }

  protected following(key: string, at: number): Programme | undefined {
    return this.data?.[key]?.find((p) => p.s >= at);
  }

  protected tap(programme: Programme, channel: Channel | undefined): void {
    if (!this.hass) return;
    const action = this.config.tap_action ?? "details";
    if (action === "none") return;
    if (action === "switch" && this.config.media_player && channel?.number) {
      switchChannel(this.hass, this.config.media_player, channel);
      return;
    }
    openDetails(this.hass, programme, channel, this.config.media_player);
  }

  protected renderMessage() {
    if (this.error) return html`<div class="message">${this.error}</div>`;
    if (!this.info) return html`<div class="message">${t(this.hass, "loading")}</div>`;
    return null;
  }
}
