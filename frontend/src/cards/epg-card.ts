import { css, html, nothing, unsafeCSS, type PropertyValues } from "lit";
import { customElement, query, state } from "lit/decorators.js";

import { channelBadge, flagIcons } from "../components/common";
import { ICONS, icon } from "../components/icons";
import { TvPlannerStore } from "../data";
import { t } from "../i18n";
import { cardStyles } from "../styles";
import { dayLabel, fmtDuration, fmtTime, startOfDay } from "../time";
import type { Channel, EpgCardConfig, Programme, ProgrammeDetail } from "../types";
import { TvPlannerBaseCard } from "./base";

const CHANNEL_COL = 76;
const RULER = 30;
const SPAN_HOURS = 27;

@customElement("tv-planner-epg-card")
export class TvPlannerEpgCard extends TvPlannerBaseCard<EpgCardConfig> {
  @state() private day = 0;
  @state() private focused?: { programme: Programme; channel: Channel };
  // Not "preview": Home Assistant sets that property on every card.
  @state() private focusDetail?: ProgrammeDetail;
  @state() private searching = false;
  @state() private results?: Programme[];
  @query(".scroller") private scroller?: HTMLDivElement;
  @query(".search input") private searchInput?: HTMLInputElement;

  /** Scroller the position below belongs to; a new one gets it restored. */
  private scrollEl?: HTMLDivElement;
  private scrollDay = -1;
  private gridLeft = 0;
  /** Whether search was open when the button was pressed (before any blur). */
  private searchOpenOnPress?: boolean;
  private previewTimer?: number;
  private details = new Map<string, ProgrammeDetail>();

  static getStubConfig(): Partial<EpgCardConfig> {
    return { show_preview: true };
  }

  static async getConfigElement() {
    await import("../editors/editor");
    return document.createElement("tv-planner-card-editor");
  }

  getCardSize(): number {
    return 10;
  }

  getGridOptions() {
    return { columns: "full", rows: 8, min_rows: 4 };
  }

  private get pxPerSecond(): number {
    return (this.config.hour_width ?? 240) / 3600;
  }

  private get rowHeight(): number {
    return this.config.row_height ?? 56;
  }

  private dayStart(): number {
    return this.hass ? startOfDay(this.hass, this.now, this.day) : this.now;
  }

  protected window(): [number, number] {
    const start = this.dayStart();
    return [start - 4 * 3600, start + SPAN_HOURS * 3600];
  }

  protected updated(changed: PropertyValues): void {
    super.updated(changed);
    if (changed.has("searching") && this.searching) this.searchInput?.focus();
    const el = this.scroller;
    if (!this.data || !el) return;
    if (el !== this.scrollEl) {
      // The grid was rebuilt (search closed, card reloaded): stay where we were.
      this.scrollEl = el;
      if (this.scrollDay === this.day) {
        el.scrollLeft = this.gridLeft;
        return;
      }
    }
    if (this.scrollDay !== this.day) {
      this.scrollDay = this.day;
      this.scrollToNow(false);
    }
  }

  private scrollToNow(smooth = true): void {
    if (!this.scroller) return;
    const start = this.dayStart();
    const visible = this.scroller.clientWidth - CHANNEL_COL;
    const anchor = this.day === 0 ? this.now : start + 18 * 3600;
    const target = (anchor - start) * this.pxPerSecond - visible * 0.25;
    this.scroller.scrollTo({ left: Math.max(0, target), behavior: smooth ? "smooth" : "auto" });
  }

  private goNow(): void {
    this.closeSearch();
    if (this.day !== 0) {
      this.setDay(0);
      return;
    }
    this.updateComplete.then(() => this.scrollToNow());
  }

  private toggleSearch(): void {
    // Pressing the button blurs an empty field, which closes search before
    // the click arrives; decide by the state at the moment of the press.
    const open = this.searchOpenOnPress ?? this.searching;
    this.searchOpenOnPress = undefined;
    if (open) this.closeSearch();
    else this.searching = true;
  }

  private closeSearch(): void {
    if (!this.searching) return;
    this.searching = false;
    this.results = undefined;
  }

  private setDay(day: number): void {
    this.day = day;
    this.focused = undefined;
    this.focusDetail = undefined;
    this.maybeLoad();
  }

  private focusProgramme(programme: Programme, channel: Channel): void {
    if (this.focused?.programme.id === programme.id) return;
    this.focused = { programme, channel };
    if (this.config.show_preview === false || !this.hass) return;
    window.clearTimeout(this.previewTimer);
    const cached = this.details.get(programme.id);
    this.focusDetail = cached;
    if (cached) return;
    this.previewTimer = window.setTimeout(async () => {
      try {
        const detail = await TvPlannerStore.get(this.hass!).detail(programme.id);
        this.details.set(programme.id, detail);
        if (this.focused?.programme.id === programme.id) this.focusDetail = detail;
      } catch {
        // Preview without description.
      }
    }, 250);
  }

  private async search(query: string): Promise<void> {
    if (!this.hass) return;
    if (query.trim().length < 2) {
      this.results = undefined;
      return;
    }
    try {
      this.results = await TvPlannerStore.get(this.hass).search(query);
    } catch {
      this.results = [];
    }
  }

  protected render() {
    if (!this.config) return nothing;
    const hass = this.hass;
    const days = Math.max(1, Math.min(this.config.days ?? this.info?.days_ahead ?? 7, 14));
    return html`<ha-card>
      <div class="header">
        <div class="title">${this.config.title ?? t(hass, "epg_title")}</div>
        <div class="clock">${hass ? fmtTime(hass, this.now) : ""}</div>
      </div>
      <div class="toolbar">
        <button class="chip now-btn" @click=${() => this.goNow()}>
          ${t(hass, "now")}
        </button>
        ${this.searching
          ? html`<div class="search">
              <input
                type="search"
                placeholder=${t(hass, "search")}
                @input=${(ev: Event) => this.search((ev.target as HTMLInputElement).value)}
                @keydown=${(ev: KeyboardEvent) => {
                  if (ev.key === "Escape") {
                    ev.stopPropagation();
                    this.closeSearch();
                  }
                }}
                @blur=${(ev: Event) => {
                  if (!(ev.target as HTMLInputElement).value.trim()) this.closeSearch();
                }}
              />
            </div>`
          : html`<div class="days">
              ${hass
                ? Array.from({ length: days }, (_, i) => i).map(
                    (i) => html`<button
                      class="chip"
                      aria-pressed=${i === this.day ? "true" : "false"}
                      @click=${() => this.setDay(i)}
                    >
                      ${dayLabel(hass, startOfDay(hass, this.now, i) + 43200, this.now)}
                    </button>`,
                  )
                : nothing}
            </div>`}
        <button
          class="icon-btn"
          aria-label=${this.searching ? t(hass, "close") : t(hass, "search")}
          title=${this.searching ? t(hass, "close") : t(hass, "search")}
          aria-pressed=${this.searching ? "true" : "false"}
          @pointerdown=${() => (this.searchOpenOnPress = this.searching)}
          @click=${() => this.toggleSearch()}
        >
          ${icon(this.searching ? ICONS.close : ICONS.magnify, "icon")}
        </button>
      </div>
      ${this.renderMessage() ??
      (this.searching && this.results ? this.renderResults() : html`${this.renderPreview()}${this.renderGrid()}`)}
    </ha-card>`;
  }

  private renderResults() {
    const hass = this.hass!;
    if (!this.results?.length) return html`<div class="message">${t(hass, "no_results")}</div>`;
    return html`<div class="results">
      ${this.results.map((p) => {
        const channel = this.channel(p.ch ?? "");
        return html`<div class="result" @click=${() => this.tap(p, channel)}>
          <div class="when">
            <div class="muted small">${dayLabel(hass, p.s, this.now)}</div>
            <div class="strong">${fmtTime(hass, p.s)}</div>
          </div>
          ${channelBadge(channel)}
          <div class="main">
            <div class="strong ellipsis">${p.t} ${flagIcons(p.f)}</div>
            ${p.st ? html`<div class="muted small ellipsis">${p.st}</div>` : nothing}
          </div>
        </div>`;
      })}
    </div>`;
  }

  private renderPreview() {
    if (this.config.show_preview === false || !this.hass) return nothing;
    let focused = this.focused;
    if (!focused) {
      const channel = this.channels()[0];
      const programme = channel ? this.current(channel.key) : undefined;
      if (channel && programme) focused = { channel, programme };
    }
    // The preview keeps one height so the grid below never jumps.
    if (!focused) return html`<div class="preview"></div>`;
    const hass = this.hass;
    const p = this.focusDetail?.id === focused.programme.id ? this.focusDetail : focused.programme;
    const running = p.s <= this.now && p.e > this.now;
    const description = "d" in p ? (p as ProgrammeDetail).d : null;
    const sub = [p.ep, p.st].filter(Boolean).join(" · ");
    return html`<div class="preview" @click=${() => this.tap(focused!.programme, focused!.channel)}>
      ${p.img ? html`<div class="pimg" style="background-image:url('${p.img}')"></div>` : nothing}
      <div class="pmain">
        <div class="pmeta muted">
          <span class="ellipsis">
            ${focused.channel.name} · ${dayLabel(hass, p.s, this.now)} ${fmtTime(hass, p.s)} –
            ${fmtTime(hass, p.e)} · ${fmtDuration(hass, p.e - p.s)}
          </span>
          ${running
            ? html`<div class="progress pprog"><div style="width:${((this.now - p.s) / (p.e - p.s)) * 100}%"></div></div>`
            : nothing}
        </div>
        <div class="ptitle ellipsis">${p.t} ${flagIcons(p.f)}</div>
        ${sub ? html`<div class="psub ellipsis">${sub}</div>` : nothing}
        ${description ? html`<div class="pdesc muted">${description}</div>` : nothing}
      </div>
    </div>`;
  }

  private renderGrid() {
    const hass = this.hass!;
    const channels = this.channels();
    if (!channels.length) return html`<div class="message">${t(hass, "no_data")}</div>`;
    const ws = this.dayStart();
    const we = ws + SPAN_HOURS * 3600;
    const pps = this.pxPerSecond;
    const width = (we - ws) * pps;
    const nowX = this.now >= ws && this.now < we ? (this.now - ws) * pps : null;
    const ticks: number[] = [];
    for (let s = ws; s <= we; s += 1800) ticks.push(s);
    const height = this.config.height ? `${this.config.height}px` : "auto";
    return html`<div
      class="scroller"
      style="max-height:${height}"
      @scroll=${(ev: Event) => (this.gridLeft = (ev.target as HTMLDivElement).scrollLeft)}
    >
      <div class="canvas" style="width:${width + CHANNEL_COL}px">
        <div class="ruler" style="height:${RULER}px">
          <div class="corner" style="width:${CHANNEL_COL}px"></div>
          <div class="ticks" style="width:${width}px">
            ${ticks.map((s) => {
              const x = (s - ws) * pps;
              const hidden = nowX !== null && Math.abs(x - nowX) < 44;
              const full = (s - ws) % 3600 === 0;
              return html`<div class="tick ${full ? "full" : ""}" style="left:${x}px">
                ${hidden ? nothing : html`<span>${fmtTime(hass, s)}</span>`}
              </div>`;
            })}
            ${nowX !== null
              ? html`<div class="now-bubble" style="left:${nowX}px">${fmtTime(hass, this.now)}</div>`
              : nothing}
          </div>
        </div>
        <div class="rows">
          ${channels.map((channel) => this.renderRow(channel, ws, we, pps, nowX))}
          ${nowX !== null
            ? html`<div class="now-line" style="left:${CHANNEL_COL + nowX}px"></div>`
            : nothing}
        </div>
      </div>
    </div>`;
  }

  private renderRow(channel: Channel, ws: number, we: number, pps: number, nowX: number | null) {
    const hass = this.hass!;
    const items = (this.data?.[channel.key] ?? []).filter((p) => p.e > ws && p.s < we);
    return html`<div class="row" style="height:${this.rowHeight}px">
      <div class="channel" style="width:${CHANNEL_COL}px" title=${channel.name}>
        ${channelBadge(channel)}
      </div>
      <div class="cells">
        ${items.map((p) => {
          const left = (Math.max(p.s, ws) - ws) * pps;
          const right = (Math.min(p.e, we) - ws) * pps;
          const w = Math.max(right - left, 2);
          const running = nowX !== null && p.s <= this.now && p.e > this.now;
          const past = p.e <= this.now;
          const elapsed = running ? nowX! - left : 0;
          const textAfterNow = running && right - nowX! >= 110;
          const pad = textAfterNow ? elapsed + 8 : 8;
          const focused = this.focused?.programme.id === p.id;
          return html`<button
            class="cell ${running ? "running" : ""} ${past ? "past" : ""} ${focused ? "focused" : ""} ${p.f?.fav ? "fav" : ""}"
            style="left:${left}px;width:${w}px"
            title=${`${fmtTime(hass, p.s)} ${p.t}`}
            @mouseenter=${() => this.focusProgramme(p, channel)}
            @focus=${() => this.focusProgramme(p, channel)}
            @click=${() => this.tap(p, channel)}
          >
            ${running ? html`<span class="elapsed" style="width:${elapsed}px"></span>` : nothing}
            ${w > 24
              ? html`<span class="inner ${textAfterNow ? "" : "sticky"}" style="padding-left:${pad}px">
                  <span class="ctitle">${p.t}</span>
                  <span class="ctime">${fmtTime(hass, p.s)} ${flagIcons(p.f)}</span>
                </span>`
              : nothing}
          </button>`;
        })}
      </div>
    </div>`;
  }

  static styles = [
    cardStyles,
    css`
      .header {
        padding-bottom: 4px;
      }
      .icon-btn {
        border: none;
        background: none;
        color: var(--primary-text-color);
        cursor: pointer;
        padding: 6px;
        border-radius: 50%;
        display: flex;
      }
      .icon-btn[aria-pressed="true"] {
        background: var(--tvp-surface-2);
      }
      .icon {
        width: 20px;
        height: 20px;
      }
      .now-btn {
        background: color-mix(in srgb, var(--tvp-now) 18%, transparent);
        border-color: color-mix(in srgb, var(--tvp-now) 50%, transparent);
      }
      .toolbar {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 2px 16px 8px;
      }
      .toolbar > button {
        flex: none;
      }
      .toolbar > .now-btn {
        margin-right: 4px;
      }
      .days {
        flex: 0 1 auto;
        min-width: 0;
        display: flex;
        gap: 6px;
        overflow-x: auto;
        scrollbar-width: none;
      }
      .search {
        flex: 1 1 auto;
        min-width: 0;
      }
      .search input {
        width: 100%;
        box-sizing: border-box;
        font: inherit;
        padding: 5px 12px;
        border-radius: 10px;
        border: 1px solid var(--tvp-line);
        background: var(--tvp-surface);
        color: var(--primary-text-color);
      }
      .results {
        padding: 0 8px 10px;
        max-height: 520px;
        overflow: auto;
      }
      .result {
        display: flex;
        gap: 12px;
        align-items: center;
        padding: 6px 8px;
        border-radius: 10px;
        cursor: pointer;
      }
      .result:hover {
        background: var(--tvp-surface);
      }
      .result .when {
        width: 64px;
        text-align: right;
      }
      .result .main {
        flex: 1;
        min-width: 0;
      }
      .strong {
        font-weight: 600;
      }
      .small {
        font-size: 0.8rem;
      }
      .preview {
        display: flex;
        gap: 14px;
        margin: 0 12px 10px;
        padding: 12px;
        border-radius: 14px;
        background: var(--tvp-surface);
        cursor: pointer;
        /* Fixed: hovering other programmes or loading details must not resize it. */
        height: 104px;
        overflow: hidden;
      }
      .pimg {
        flex: none;
        height: 100%;
        aspect-ratio: 16 / 9;
        border-radius: 10px;
        background-size: cover;
        background-position: center;
      }
      .pmain {
        min-width: 0;
        flex: 1;
        display: flex;
        flex-direction: column;
      }
      .pmeta {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 0.8rem;
        line-height: 1.3;
      }
      .pmeta .ellipsis {
        min-width: 0;
      }
      .ptitle {
        font-size: 1.2rem;
        font-weight: 700;
        line-height: 1.35;
        margin: 1px 0;
      }
      .psub {
        font-size: 0.9rem;
        line-height: 1.3;
      }
      .pprog {
        flex: none;
        width: 120px;
      }
      .pdesc {
        font-size: 0.85rem;
        line-height: 1.3;
        margin-top: 3px;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      @media (max-width: 600px) {
        .pimg {
          display: none;
        }
      }
      .scroller {
        overflow: auto;
        /* Fill a fixed-height grid cell and scroll inside it. */
        flex: 1 1 auto;
        min-height: 0;
        /* Keep the wide grid from stretching the dashboard column. */
        contain: inline-size;
        position: relative;
        border-top: 1px solid var(--tvp-line);
        overscroll-behavior-x: contain;
      }
      .canvas {
        position: relative;
      }
      .ruler {
        position: sticky;
        top: 0;
        z-index: 4;
        display: flex;
        background: var(--ha-card-background, var(--card-background-color, #1c1d21));
        border-bottom: 1px solid var(--tvp-line);
      }
      .corner {
        position: sticky;
        left: 0;
        z-index: 5;
        flex: none;
        background: inherit;
      }
      .ticks {
        position: relative;
      }
      .tick {
        position: absolute;
        bottom: 0;
        height: 6px;
        border-left: 1px solid var(--tvp-line);
      }
      .tick.full {
        height: 10px;
      }
      .tick span {
        position: absolute;
        bottom: 9px;
        left: 0;
        transform: translateX(-50%);
        font-size: 0.75rem;
        color: var(--tvp-muted);
        white-space: nowrap;
        font-variant-numeric: tabular-nums;
      }
      .now-bubble {
        position: absolute;
        bottom: 5px;
        transform: translateX(-50%);
        background: var(--tvp-now);
        color: #fff;
        font-size: 0.72rem;
        font-weight: 700;
        padding: 1px 6px;
        border-radius: 8px;
        font-variant-numeric: tabular-nums;
        z-index: 2;
      }
      .rows {
        position: relative;
      }
      .row {
        display: flex;
        border-bottom: 1px solid var(--tvp-line);
      }
      .channel {
        position: sticky;
        left: 0;
        z-index: 3;
        flex: none;
        display: flex;
        align-items: center;
        justify-content: center;
        background: var(--ha-card-background, var(--card-background-color, #1c1d21));
        border-right: 1px solid var(--tvp-line);
      }
      .cells {
        position: relative;
        flex: 1;
      }
      .cell {
        position: absolute;
        top: 3px;
        bottom: 3px;
        box-sizing: border-box;
        border: none;
        margin: 0;
        padding: 0;
        border-radius: 8px;
        background: var(--tvp-surface);
        color: var(--primary-text-color);
        font: inherit;
        text-align: left;
        cursor: pointer;
        overflow: hidden;
        /* clip (not hidden) so the sticky title follows the grid scroller. */
        overflow: clip;
        box-shadow: inset -2px 0 0 var(--ha-card-background, var(--card-background-color, #1c1d21));
      }
      .cell:hover,
      .cell.focused,
      .cell:focus-visible {
        background: var(--tvp-surface-2);
        outline: none;
      }
      .cell.focused {
        box-shadow: inset 0 0 0 2px var(--tvp-accent);
      }
      .cell.running {
        background: color-mix(in srgb, var(--tvp-accent) 16%, transparent);
      }
      .cell.past {
        opacity: 0.55;
      }
      .cell.fav::before {
        content: "";
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        width: 3px;
        background: var(--tvp-fav);
      }
      .elapsed {
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        background: rgba(255, 255, 255, 0.06);
        pointer-events: none;
      }
      .inner {
        position: relative;
        display: flex;
        flex-direction: column;
        justify-content: center;
        height: 100%;
        padding-right: 8px;
        min-width: 0;
        box-sizing: border-box;
      }
      .inner.sticky {
        position: sticky;
        left: ${unsafeCSS(CHANNEL_COL)}px;
        width: fit-content;
        max-width: 100%;
      }
      .ctitle {
        font-weight: 600;
        font-size: 0.88rem;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .ctime {
        font-size: 0.75rem;
        color: var(--tvp-muted);
        white-space: nowrap;
        display: flex;
        gap: 6px;
        align-items: center;
        font-variant-numeric: tabular-nums;
      }
      .now-line {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 2px;
        margin-left: -1px;
        background: var(--tvp-now);
        z-index: 2;
        pointer-events: none;
        box-shadow: 0 0 6px color-mix(in srgb, var(--tvp-now) 60%, transparent);
      }
      @media (max-width: 600px) {
        .pimg {
          display: none;
        }
      }
    `,
  ];
}
