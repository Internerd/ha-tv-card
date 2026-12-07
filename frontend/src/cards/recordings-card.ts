import { css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { customElement, query, state } from "lit/decorators.js";

import { channelBadge } from "../components/common";
import { openDetails } from "../components/details";
import { ICONS, icon } from "../components/icons";
import { imageStyle, openRecording } from "../components/recording";
import { TvPlannerStore } from "../data";
import { t } from "../i18n";
import {
  episodeLabel,
  groupRecordings,
  matchesQuery,
  patternInfo,
  type GroupMode,
  type RecordingGroup,
} from "../recordings";
import { cardStyles } from "../styles";
import { dayLabel, fmtDuration, fmtTime, startOfDay } from "../time";
import type {
  Dedup,
  Recording,
  RecordingsCardConfig,
  RecordingsData,
  RulePreview,
  SeriesRule,
  UpcomingRecording,
  WaitingRecording,
} from "../types";
import { TvPlannerBaseCard } from "./base";

type Tab = "all" | "series" | "movies" | "new" | "planned" | "failed";
const DEDUP_MODES: Dedup[] = ["subtitle", "description", "title", "episode", "off"];
const RELOAD_SECONDS = 300;
const GROUP_KEY = "tv-planner-recordings-group";
/** Above this many matches the form warns that the title is too vague. */
const MANY_MATCHES = 50;

@customElement("tv-planner-recordings-card")
export class TvPlannerRecordingsCard extends TvPlannerBaseCard<RecordingsCardConfig> {
  @state() private rec?: RecordingsData;
  @state() private recError?: string;
  @state() private tab: Tab = "all";
  @state() private folder?: string;
  @state() private searching = false;
  @state() private query = "";
  @state() private groupMode: GroupMode = "rule";
  @state() private busy = "";
  @state() private adding = false;
  @state() private addMode: "series" | "once" = "series";
  @state() private newTitle = "";
  @state() private newChannel = "";
  @state() private newDedup = "";
  // Not "preview": Home Assistant sets that property on every card.
  @state() private rulePreview?: RulePreview;
  @state() private previewLoading = false;
  @state() private addError = "";
  @state() private added = "";
  @query(".search input") private searchInput?: HTMLInputElement;
  @query(".add-title") private addInput?: HTMLInputElement;

  private recLoading = false;
  private recPending = false;
  private recLoadedAt = 0;
  private searchOpenOnPress?: boolean;
  private previewTimer?: number;
  private previewSeq = 0;

  static getStubConfig(): Partial<RecordingsCardConfig> {
    return {};
  }

  static async getConfigElement() {
    await import("../editors/editor");
    return document.createElement("tv-planner-card-editor");
  }

  getCardSize(): number {
    return 8;
  }

  getGridOptions() {
    return { columns: "full", rows: 8, min_rows: 4 };
  }

  setConfig(config: RecordingsCardConfig): void {
    super.setConfig(config);
    const stored = window.localStorage?.getItem(GROUP_KEY);
    this.groupMode = stored === "rule" || stored === "title" ? stored : (config.group_by ?? "rule");
  }

  protected window(): null {
    return null;
  }

  protected dataChanged(): void {
    super.dataChanged();
    this.loadRecordings();
  }

  protected willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    if (changed.has("hass") && this.hass && !this.rec && !this.recLoading) this.loadRecordings();
    if (changed.has("now") && this.rec && this.now - this.recLoadedAt > RELOAD_SECONDS) {
      this.loadRecordings();
    }
  }

  protected updated(changed: PropertyValues): void {
    super.updated(changed);
    if (changed.has("searching") && this.searching) this.searchInput?.focus();
  }

  private async loadRecordings(refresh = false): Promise<void> {
    if (!this.hass) return;
    if (this.recLoading) {
      this.recPending = true;
      return;
    }
    this.recLoading = true;
    try {
      this.rec = await TvPlannerStore.get(this.hass).recordings(refresh);
      this.recError = undefined;
    } catch (err: any) {
      this.recError = err?.code === "not_loaded" ? t(this.hass, "not_loaded") : err?.message || String(err);
    } finally {
      this.recLoading = false;
      this.recLoadedAt = this.now;
      if (this.recPending) {
        this.recPending = false;
        this.loadRecordings();
      }
    }
  }

  /** Players for "Play on …": configured ones, else every DLNA renderer. */
  private players(): string[] {
    if (this.config.players?.length) return this.config.players;
    const entities = this.hass?.entities ?? {};
    return Object.values(entities)
      .filter((e) => e.platform === "dlna_dmr" && e.entity_id.startsWith("media_player."))
      .map((e) => e.entity_id)
      .sort();
  }

  private setGroupMode(mode: GroupMode): void {
    this.groupMode = mode;
    this.folder = undefined;
    window.localStorage?.setItem(GROUP_KEY, mode);
  }

  private setTab(tab: Tab): void {
    this.tab = tab;
    this.folder = undefined;
  }

  private toggleSearch(): void {
    const open = this.searchOpenOnPress ?? this.searching;
    this.searchOpenOnPress = undefined;
    this.searching = !open;
    if (open) this.query = "";
  }

  private open(item: Recording): void {
    if (!this.hass) return;
    openRecording(this.hass, item, item.channel ? this.channel(item.channel) : undefined, this.players());
  }

  private async run(key: string, action: () => Promise<void>): Promise<void> {
    this.busy = key;
    try {
      await action();
      await this.loadRecordings();
    } catch (err: any) {
      window.alert(err?.message || t(this.hass, "error"));
    } finally {
      this.busy = "";
    }
  }

  private store(): TvPlannerStore {
    return TvPlannerStore.get(this.hass!);
  }

  // ------------------------------------------------- new series recording

  private canAdd(): boolean {
    return !!this.rec?.dvr && !!this.rec.can_edit;
  }

  private startAdd(mode: "series" | "once" = this.addMode): void {
    this.addMode = mode;
    this.tab = "planned";
    this.folder = undefined;
    this.searching = false;
    this.query = "";
    this.adding = true;
    this.addError = "";
    this.added = "";
    this.updateComplete.then(() => this.addInput?.focus());
  }

  private cancelAdd(): void {
    window.clearTimeout(this.previewTimer);
    this.previewSeq++;
    this.adding = false;
    this.newTitle = "";
    this.newChannel = "";
    this.newDedup = "";
    this.rulePreview = undefined;
    this.previewLoading = false;
    this.addError = "";
  }

  /** Ask the integration what the title would match, after typing pauses. */
  private schedulePreview(): void {
    window.clearTimeout(this.previewTimer);
    this.previewSeq++;
    if (!this.newTitle.replace(/\*/g, "").trim()) {
      this.rulePreview = undefined;
      this.previewLoading = false;
      return;
    }
    this.previewLoading = true;
    this.previewTimer = window.setTimeout(() => this.loadPreview(), 350);
  }

  private async loadPreview(): Promise<void> {
    const seq = ++this.previewSeq;
    try {
      const preview = await this.store().previewRule(this.newTitle.trim(), this.newChannel || null);
      if (seq === this.previewSeq) this.rulePreview = preview;
    } catch (err: any) {
      if (seq === this.previewSeq) {
        this.rulePreview = undefined;
        this.addError = err?.message || t(this.hass, "error");
      }
    } finally {
      if (seq === this.previewSeq) this.previewLoading = false;
    }
  }

  private async submitAdd(): Promise<void> {
    const title = this.newTitle.replace(/\s+/g, " ").trim();
    const hass = this.hass;
    if (!hass || !title.replace(/\*/g, "").trim() || this.busy || this.rulePreview?.too_short) return;
    this.busy = "add";
    this.addError = "";
    try {
      if (this.addMode === "once") {
        const rule = await this.store().addOnce(title, this.newChannel || null);
        const channel = rule.channel ? this.channel(rule.channel)?.name : undefined;
        this.cancelAdd();
        this.added =
          rule.waiting || rule.start == null
            ? t(hass, "rec_added_waiting", { t: title })
            : t(hass, "rec_added_once", {
                t: title,
                d: [`${dayLabel(hass, rule.start, this.now)} ${fmtTime(hass, rule.start)}`, channel]
                  .filter(Boolean)
                  .join(" · "),
              });
      } else {
        await this.store().addSeries(title, this.newChannel || null, this.newDedup || undefined);
        this.cancelAdd();
        this.added = t(hass, "rec_added", { t: title });
      }
      await this.loadRecordings(true);
    } catch (err: any) {
      this.addError = err?.message || t(this.hass, "error");
    } finally {
      this.busy = "";
    }
  }

  // ------------------------------------------------------------ render

  protected render() {
    if (!this.config) return nothing;
    const hass = this.hass;
    const rec = this.rec;
    const groups = rec ? groupRecordings(rec.items, this.groupMode) : [];
    const open = this.folder ? groups.find((g) => g.key === this.folder) : undefined;
    const height = this.config.height ? `max-height:${this.config.height}px` : "";
    return html`<ha-card>
      <div class="header">
        <div class="title">${this.config.title ?? t(hass, "rec_title")}</div>
        ${this.canAdd()
          ? html`<button
              class="icon-btn"
              title=${t(hass, "rec_add_series")}
              aria-label=${t(hass, "rec_add_series")}
              @click=${() => this.startAdd()}
            >
              ${icon(ICONS.plus, "icon")}
            </button>`
          : nothing}
        <button
          class="icon-btn"
          title=${t(hass, "rec_refresh")}
          aria-label=${t(hass, "rec_refresh")}
          @click=${() => this.loadRecordings(true)}
        >
          ${icon(ICONS.refresh, "icon")}
        </button>
      </div>
      ${rec ? this.renderRunning(rec) : nothing}
      ${open ? this.renderFolderBar(open) : this.renderToolbar(rec, groups)}
      <div class="content" style=${height}>${this.renderContent(rec, groups, open)}</div>
    </ha-card>`;
  }

  private renderContent(rec: RecordingsData | undefined, groups: RecordingGroup[], open?: RecordingGroup) {
    const hass = this.hass;
    if (this.recError) return html`<div class="message">${this.recError}</div>`;
    if (!rec) return html`<div class="message">${t(hass, "loading")}</div>`;
    const notes: TemplateResult[] = [];
    if (rec.log_error) notes.push(html`<div class="note">${t(hass, "rec_log_error", { e: rec.log_error })}</div>`);
    if (this.tab === "planned") return html`${this.renderPlanned(rec)}`;
    if (this.tab === "failed") return this.renderFailed(rec);
    if (!rec.configured) return html`<div class="message">${t(hass, "rec_not_configured")}</div>`;
    if (rec.error) return html`<div class="message">${t(hass, "rec_server_error", { e: rec.error })}</div>`;
    if (open) return html`${notes}${this.renderFolder(open, rec)}`;
    if (this.searching && this.query.trim()) {
      const found = rec.items.filter((i) => matchesQuery(i, this.query));
      found.sort((a, b) => (b.start ?? 0) - (a.start ?? 0));
      return found.length
        ? html`${notes}<div class="list">${found.map((i) => this.renderRow(i, true))}</div>`
        : html`<div class="message">${t(hass, "no_results")}</div>`;
    }
    if (!rec.items.length) return html`${notes}<div class="message">${t(hass, "rec_empty")}</div>`;
    if (this.tab === "new") {
      const unseen = rec.items.filter((i) => !i.watched).sort((a, b) => (b.start ?? 0) - (a.start ?? 0));
      return unseen.length
        ? html`${notes}<div class="list">${unseen.map((i) => this.renderRow(i, true))}</div>`
        : html`<div class="message">${t(hass, "rec_no_new")}</div>`;
    }
    const folders = groups.filter((g) => g.kind === "folder");
    const movies = groups.filter((g) => g.kind === "movie");
    const shows = groups.filter((g) => g.kind === "show");
    const episodes = folders.reduce((n, g) => n + g.items.length, 0);
    return html`${notes}
    ${this.tab !== "movies" && folders.length
      ? this.renderSection(t(hass, "rec_series"), t(hass, "rec_folders", { n: folders.length, m: episodes }), folders)
      : nothing}
    ${this.tab !== "series" && movies.length
      ? this.renderSection(t(hass, "rec_movies"), t(hass, "rec_count_movies", { n: movies.length }), movies)
      : nothing}
    ${this.tab !== "series" && shows.length
      ? this.renderSection(t(hass, "rec_shows"), t(hass, "rec_count_shows", { n: shows.length }), shows)
      : nothing}`;
  }

  private renderToolbar(rec: RecordingsData | undefined, groups: RecordingGroup[]) {
    const hass = this.hass;
    const unseen = rec?.items.filter((i) => !i.watched).length ?? 0;
    const planned = rec?.upcoming.length ?? 0;
    const failed = rec?.failed.length ?? 0;
    const conflicts = rec?.conflicts?.length ?? 0;
    const tabs: [Tab, string, number | null][] = [
      ["all", t(hass, "rec_all"), null],
      ["series", t(hass, "rec_series"), null],
      ["movies", t(hass, "rec_movies"), null],
      ["new", t(hass, "rec_new"), unseen || null],
    ];
    if (this.config.show_scheduled !== false && rec?.dvr) tabs.push(["planned", t(hass, "rec_planned"), planned || null]);
    if (this.config.show_failed !== false && failed) tabs.push(["failed", t(hass, "rec_failed"), failed]);
    const library = !["planned", "failed"].includes(this.tab);
    const hasFolders = groups.some((g) => g.kind === "folder") || this.groupMode === "title";
    return html`<div class="toolbar">
      ${this.searching
        ? html`<div class="search">
            <input
              type="search"
              placeholder=${t(hass, "search")}
              .value=${this.query}
              @input=${(ev: Event) => (this.query = (ev.target as HTMLInputElement).value)}
              @keydown=${(ev: KeyboardEvent) => {
                if (ev.key === "Escape") {
                  ev.stopPropagation();
                  this.searching = false;
                  this.query = "";
                }
              }}
              @blur=${(ev: Event) => {
                if (!(ev.target as HTMLInputElement).value.trim()) this.searching = false;
              }}
            />
          </div>`
        : html`<div class="tabs">
            ${tabs.map(
              ([key, label, count]) => html`<button
                class="chip ${key === "failed" ? "bad" : ""} ${key === "planned" && conflicts ? "warn" : ""}"
                aria-pressed=${this.tab === key ? "true" : "false"}
                title=${key === "planned" && conflicts ? t(hass, "rec_conflict") : nothing}
                @click=${() => this.setTab(key)}
              >
                ${key === "planned" && conflicts ? icon(ICONS.alert, "icon small") : nothing}${label}${count != null ? html`<span class="count">${count}</span>` : nothing}
              </button>`,
            )}
          </div>`}
      <div class="actions">
      ${library && !this.searching && rec?.items.length && hasFolders
        ? html`<button
            class="chip group"
            title=${t(hass, this.groupMode === "rule" ? "rec_group_rule" : "rec_group_title")}
            @click=${() => this.setGroupMode(this.groupMode === "rule" ? "title" : "rule")}
          >
            ${icon(ICONS.folder, "icon small")}
            <span>${t(hass, this.groupMode === "rule" ? "e_group_rule" : "e_group_title")}</span>
          </button>`
        : nothing}
      ${library
        ? html`<button
            class="icon-btn"
            aria-label=${this.searching ? t(hass, "close") : t(hass, "search")}
            title=${this.searching ? t(hass, "close") : t(hass, "search")}
            aria-pressed=${this.searching ? "true" : "false"}
            @pointerdown=${() => (this.searchOpenOnPress = this.searching)}
            @click=${() => this.toggleSearch()}
          >
            ${icon(this.searching ? ICONS.close : ICONS.magnify, "icon")}
          </button>`
        : nothing}
      </div>
    </div>`;
  }

  private renderRunning(rec: RecordingsData) {
    const hass = this.hass!;
    const running = rec.upcoming.filter((u) => u.status === "recording");
    if (!running.length) return nothing;
    return running.map((u) => {
      const channel = u.channel ? this.channel(u.channel) : undefined;
      const progress = Math.min(100, Math.max(0, ((this.now - u.start) / Math.max(u.stop - u.start, 1)) * 100));
      return html`<div class="running">
        <span class="rec-dot"></span>
        <div class="rmain">
          <div class="strong ellipsis">${t(hass, "rec_recording_now", { t: u.title })}</div>
          <div class="muted small ellipsis">
            ${[
              channel?.name ?? u.channel_name,
              `${fmtTime(hass, u.start)} – ${fmtTime(hass, u.stop)}`,
              t(hass, "left", { d: fmtDuration(hass, u.stop - this.now) }),
            ]
              .filter(Boolean)
              .join(" · ")}
          </div>
          <div class="progress rec"><div style="width:${progress}%"></div></div>
        </div>
        ${rec.can_edit
          ? html`<button
              class="chip"
              ?disabled=${!!this.busy}
              @click=${() => {
                if (window.confirm(t(hass, "rec_stop_confirm"))) {
                  this.run(`stop:${u.uuid}`, () => this.store().stopTimer(u.uuid));
                }
              }}
            >
              ${t(hass, "rec_stop")}
            </button>`
          : nothing}
      </div>`;
    });
  }

  private renderSection(title: string, meta: string, groups: RecordingGroup[]) {
    return html`<div class="section">
        <span class="stitle">${title}</span><span class="muted">${meta}</span>
      </div>
      <div class="grid">${groups.map((g) => this.renderTile(g))}</div>`;
  }

  private renderTile(group: RecordingGroup) {
    const hass = this.hass!;
    const item = group.items[0];
    const channel = group.channel ? this.channel(group.channel) : undefined;
    const channelName = channel?.name ?? group.channelName;
    const folder = group.kind === "folder";
    let meta: string;
    if (folder) {
      meta = group.latest ? t(hass, "rec_last", { d: dayLabel(hass, group.latest, this.now) }) : "";
    } else {
      meta = [
        item.year ? String(item.year) : "",
        item.start ? dayLabel(hass, item.start, this.now) : "",
        item.start && item.stop ? fmtDuration(hass, item.stop - item.start) : "",
      ]
        .filter(Boolean)
        .join(" · ");
    }
    const count =
      group.items.length === 1 ? t(hass, "rec_one_episode") : t(hass, "rec_episodes", { n: group.items.length });
    return html`<button
      class="tile ${folder ? "folder" : ""}"
      @click=${() => (folder ? (this.folder = group.key) : this.open(item))}
    >
      <div class="thumb" style=${imageStyle(group.image, group.title)}>
        ${channelName ? html`<span class="tag ch">${channelName}</span>` : nothing}
        ${folder ? html`<span class="tag count">${count}</span>` : nothing}
        ${group.unseen
          ? html`<span class="tag new">${folder ? t(hass, "rec_n_new", { n: group.unseen }) : t(hass, "rec_new_badge")}</span>`
          : nothing}
      </div>
      <div class="tt ellipsis">${group.title}</div>
      <div class="tm muted ellipsis">${meta}</div>
    </button>`;
  }

  private renderRow(item: Recording, showTitle: boolean) {
    const hass = this.hass!;
    const ep = episodeLabel(item.episode);
    const main = showTitle ? item.title : item.subtitle || item.title;
    const second = showTitle ? item.subtitle || item.description : item.watched ? t(hass, "rec_seen") : item.description;
    return html`<button class="row ${item.watched ? "seen" : ""}" @click=${() => this.open(item)}>
      <span class="state">${item.watched ? icon(ICONS.check, "icon small") : html`<span class="new-dot"></span>`}</span>
      <div class="rthumb" style=${imageStyle(item.image, item.series_title || item.title)}></div>
      <div class="rmain">
        <div class="rt ellipsis">${ep ? html`<span class="ep">${ep}</span>` : nothing}${main}</div>
        ${second ? html`<div class="rd muted ellipsis">${second}</div>` : nothing}
      </div>
      <div class="rwhen muted">
        ${item.start ? html`<div>${dayLabel(hass, item.start, this.now)} ${fmtTime(hass, item.start)}</div>` : nothing}
        ${item.start && item.stop ? html`<div>${fmtDuration(hass, item.stop - item.start)}</div>` : nothing}
      </div>
    </button>`;
  }

  private renderFolderBar(group: RecordingGroup) {
    return html`<div class="toolbar">
      <button class="crumb" @click=${() => (this.folder = undefined)}>
        ${icon(ICONS.arrowLeft, "icon")}<span>${t(this.hass, "rec_back")}</span>
        <span class="muted ellipsis">/ ${group.title}</span>
      </button>
    </div>`;
  }

  private renderFolder(group: RecordingGroup, rec: RecordingsData) {
    const hass = this.hass!;
    const rule = group.series ? rec.series.find((s) => s.id === group.series) : undefined;
    const next = group.series ? rec.upcoming.filter((u) => u.series === group.series) : [];
    const channel = group.channel ? this.channel(group.channel) : undefined;
    const meta = [
      group.items.length === 1 ? t(hass, "rec_one_episode") : t(hass, "rec_episodes", { n: group.items.length }),
      group.unseen ? t(hass, "rec_n_new", { n: group.unseen }) : "",
      channel?.name ?? group.channelName ?? "",
    ].filter(Boolean);
    return html`<div class="fhead">
        <div class="fthumb" style=${imageStyle(group.image, group.title)}></div>
        <div class="finfo">
          <div class="ftitle">${group.title}</div>
          <div class="muted">${meta.join(" · ")}</div>
          ${rule ? html`<div class="rule">${this.ruleSummary(rule)}</div>` : nothing}
          <div class="factions">
            ${group.unseen
              ? html`<button
                  class="chip"
                  ?disabled=${!!this.busy}
                  @click=${() =>
                    this.run("seen", () =>
                      this.store().setWatched(
                        group.items.map((i) => i.id),
                        true,
                      ),
                    )}
                >
                  ${t(hass, "rec_mark_all")}
                </button>`
              : nothing}
            ${rule?.rule && rec.can_edit
              ? html`<button
                  class="chip"
                  ?disabled=${!!this.busy}
                  @click=${() => this.stopSeries(rule)}
                >
                  ${t(hass, "rec_stop_series")}
                </button>`
              : nothing}
          </div>
        </div>
      </div>
      ${next.length
        ? html`<div class="next">
            ${icon(ICONS.clock, "icon small")}
            <span class="ellipsis"
              >${t(hass, "rec_next", {
                d: `${dayLabel(hass, next[0].start, this.now)} ${fmtTime(hass, next[0].start)}`,
              })}${next[0].subtitle ? ` · ${next[0].subtitle}` : ""}</span
            >
            ${next.length > 1
              ? html`<span class="muted more">${t(hass, "rec_more_planned", { n: next.length - 1 })}</span>`
              : nothing}
          </div>`
        : nothing}
      <div class="list">${group.items.map((i) => this.renderRow(i, false))}</div>`;
  }

  private ruleSummary(rule: SeriesRule): string {
    const hass = this.hass;
    const channel = rule.channel ? (this.channel(rule.channel)?.name ?? rule.channel) : t(hass, "rec_all_channels");
    const parts = [t(hass, "rec_series_active"), channel];
    if (rule.dedup) parts.push(`${t(hass, "dedup")}: ${t(hass, `dedup_${rule.dedup}`)}`);
    return parts.join(" · ");
  }

  private stopSeries(rule: SeriesRule): void {
    if (!rule.rule) return;
    if (!window.confirm(t(this.hass, "rec_stop_series_confirm", { t: rule.title }))) return;
    this.run(`rule:${rule.rule}`, () => this.store().removeRule(rule.rule!));
  }

  private renderPlanned(rec: RecordingsData) {
    const hass = this.hass!;
    const days = new Map<number, UpcomingRecording[]>();
    for (const u of rec.upcoming) {
      const day = startOfDay(hass, u.start);
      days.set(day, [...(days.get(day) ?? []), u]);
    }
    const conflicts = rec.conflicts ?? [];
    const inConflict = new Set(conflicts.flatMap((c) => c.uuids));
    return html`${this.adding ? this.renderAddForm() : nothing}
      ${this.added ? html`<div class="ok-note">${this.added}</div>` : nothing}
      ${conflicts.map(
        (c) => html`<div class="conflict" role="alert">
          ${icon(ICONS.alert, "icon")}
          <div>
            <div>
              <b>${t(hass, "rec_conflict")}</b> · ${dayLabel(hass, c.start, this.now)}
              ${fmtTime(hass, c.start)}–${fmtTime(hass, c.stop)}
            </div>
            <div class="muted">
              ${t(hass, "rec_conflict_text", { n: c.uuids.length, m: c.transponders, t: rec.tuners ?? "?" })}
            </div>
          </div>
        </div>`,
      )}
      ${rec.upcoming.length
        ? [...days.entries()].map(
            ([day, entries]) => html`<div class="section">
                <span class="stitle">${dayLabel(hass, day + 43200, this.now)}</span>
              </div>
              <div class="list">${entries.map((u) => this.renderPlannedRow(u, inConflict.has(u.uuid)))}</div>`,
          )
        : html`<div class="message">${rec.dvr_error ?? t(hass, "rec_nothing_planned")}</div>`}
      ${rec.waiting?.length
        ? html`<div class="section">
              <span class="stitle">${t(hass, "rec_waiting")}</span>
              <span class="muted">${rec.waiting.length}</span>
            </div>
            <div class="list">${rec.waiting.map((w) => this.renderWaiting(w, rec))}</div>`
        : nothing}
      ${rec.dvr || rec.series.length
        ? html`<div class="section">
              <span class="stitle">${t(hass, "rec_series_rules")}</span>
              ${rec.series.length ? html`<span class="muted">${rec.series.length}</span>` : nothing}
              ${this.canAdd() && !this.adding
                ? html`<button
                    class="chip add-chip"
                    title=${t(hass, "rec_add_series")}
                    aria-label=${t(hass, "rec_add_series")}
                    @click=${() => this.startAdd("series")}
                  >
                    ${icon(ICONS.plus, "icon small")}<span>${t(hass, "rec_add_series")}</span>
                  </button>`
                : nothing}
            </div>
            ${rec.series.length
              ? html`<div class="list">${rec.series.map((s) => this.renderSeriesRule(s, rec))}</div>`
              : nothing}`
        : nothing}`;
  }

  private renderAddForm() {
    const hass = this.hass!;
    const info = patternInfo(this.newTitle);
    const hasText = !!this.newTitle.replace(/\*/g, "").trim();
    const preview = this.rulePreview;
    const tooShort = !!preview?.too_short;
    const dedupLabel = t(hass, "dedup");
    const once = this.addMode === "once";
    const first = preview?.items.find((i) => i.s > this.now);
    const mode = (value: "series" | "once") =>
      html`<button
        class="chip"
        aria-pressed=${this.addMode === value ? "true" : "false"}
        @click=${() => {
          this.addMode = value;
          this.addError = "";
          this.addInput?.focus();
        }}
      >
        ${icon(value === "series" ? ICONS.series : ICONS.record, "icon small")}<span>${t(hass, `rec_mode_${value}`)}</span>
      </button>`;
    return html`<div class="add-form">
      <div class="add-head">
        <span class="stitle">${t(hass, "rec_add_new")}</span>
        <div class="add-modes" role="group">${mode("series")}${mode("once")}</div>
        <button class="icon-btn" title=${t(hass, "rec_add_cancel")} aria-label=${t(hass, "rec_add_cancel")} @click=${() => this.cancelAdd()}>
          ${icon(ICONS.close, "icon")}
        </button>
      </div>
      <div class="add-fields">
        <input
          class="add-title"
          type="text"
          autocomplete="off"
          enterkeyhint="done"
          placeholder=${t(hass, once ? "rec_add_once_placeholder" : "rec_add_placeholder")}
          .value=${this.newTitle}
          @input=${(ev: Event) => {
            this.newTitle = (ev.target as HTMLInputElement).value;
            this.addError = "";
            this.added = "";
            this.schedulePreview();
          }}
          @keydown=${(ev: KeyboardEvent) => {
            if (ev.key === "Enter") this.submitAdd();
            else if (ev.key === "Escape") {
              ev.stopPropagation();
              this.cancelAdd();
            }
          }}
        />
        <select
          title=${t(hass, "rec_add_channel")}
          @change=${(ev: Event) => {
            this.newChannel = (ev.target as HTMLSelectElement).value;
            this.schedulePreview();
          }}
        >
          <option value="" ?selected=${!this.newChannel}>${t(hass, "e_mode_channels")}</option>
          ${this.channels().map(
            (c) => html`<option value=${c.key} ?selected=${c.key === this.newChannel}>${c.name}</option>`,
          )}
        </select>
      </div>
      ${once
        ? nothing
        : html`<label class="add-dedup">
            <span class="muted">${dedupLabel}</span>
            <select @change=${(ev: Event) => (this.newDedup = (ev.target as HTMLSelectElement).value)}>
              <option value="" ?selected=${!this.newDedup}>
                ${preview?.dedup
                  ? t(hass, "rec_add_dedup_std", { x: t(hass, `dedup_${preview.dedup}`) })
                  : t(hass, "rec_add_dedup_default")}
              </option>
              ${DEDUP_MODES.map(
                (m) => html`<option value=${m} ?selected=${m === this.newDedup}>${t(hass, `dedup_${m}`)}</option>`,
              )}
            </select>
          </label>`}
      <div class="add-hint muted">
        ${once
          ? t(hass, "rec_once_help")
          : html`${hasText ? t(hass, `rec_pat_${info.kind}`, { x: info.text }) : t(hass, "rec_pat_help")}
            ${hasText && preview?.name && !tooShort ? ` ${t(hass, "rec_pat_name", { x: preview.name })}` : ""}`}
      </div>
      ${hasText && once && preview && !this.previewLoading && !tooShort
        ? html`<div class="preview ${first ? "" : "muted"}">
            ${first
              ? t(hass, "rec_once_next", {
                  d: `${dayLabel(hass, first.s, this.now)} ${fmtTime(hass, first.s)}`,
                  c: (first.ch && this.channel(first.ch)?.name) || "",
                })
              : t(hass, "rec_once_none")}
          </div>`
        : nothing}
      ${hasText && (!once || tooShort || !preview || this.previewLoading) ? this.renderPreview() : nothing}
      ${this.addError ? html`<div class="add-error">${this.addError}</div>` : nothing}
      <div class="add-actions">
        <button
          class="chip primary"
          ?disabled=${!hasText || tooShort || !!this.busy}
          @click=${() => this.submitAdd()}
        >
          ${icon(once ? ICONS.record : ICONS.series, "icon small")}<span>${t(hass, "rec_add_create")}</span>
        </button>
        <button class="chip" @click=${() => this.cancelAdd()}>${t(hass, "rec_add_cancel")}</button>
      </div>
    </div>`;
  }

  private renderPreview() {
    const hass = this.hass!;
    const preview = this.rulePreview;
    if (!preview) {
      return this.previewLoading ? html`<div class="preview muted">${t(hass, "rec_preview_loading")}</div>` : nothing;
    }
    if (preview.too_short) return html`<div class="preview warn">${t(hass, "rec_preview_short")}</div>`;
    if (!preview.total) return html`<div class="preview muted">${t(hass, "rec_preview_none")}</div>`;
    return html`<div class="preview ${this.previewLoading ? "stale" : ""}">
      <div class="pv-head">
        ${preview.total === 1
          ? t(hass, "rec_preview_found_one")
          : t(hass, "rec_preview_found", { n: preview.total })}
      </div>
      ${preview.titles.length > 1
        ? html`<div class="pv-titles">
            ${preview.titles.map((x) => html`<span class="pv-title">${x.title} <span class="muted">${x.count}×</span></span>`)}
          </div>`
        : nothing}
      <div class="pv-list">
        ${preview.items.slice(0, 4).map((item) => {
          const channel = item.ch ? this.channel(item.ch) : undefined;
          return html`<div class="pv-row">
            <span class="pv-when muted">${dayLabel(hass, item.s, this.now)} ${fmtTime(hass, item.s)}</span>
            <span class="pv-ch ellipsis">${channel?.name ?? ""}</span>
            <span class="pv-t ellipsis">${item.t}${item.st ? html` <span class="muted">· ${item.st}</span>` : nothing}</span>
          </div>`;
        })}
      </div>
      ${preview.total > MANY_MATCHES ? html`<div class="warn">${t(hass, "rec_preview_many")}</div>` : nothing}
    </div>`;
  }

  private renderPlannedRow(u: UpcomingRecording, conflict = false) {
    const hass = this.hass!;
    const channel = u.channel ? this.channel(u.channel) : undefined;
    const clickable = !!u.programme_id;
    return html`<button
      class="row planned ${conflict ? "conflict-row" : ""}"
      ?disabled=${!clickable}
      @click=${() => {
        if (!u.programme_id || !this.hass) return;
        openDetails(this.hass, { id: u.programme_id, s: u.start, e: u.stop, t: u.title, st: u.subtitle ?? undefined }, channel);
      }}
    >
      <span class="time">${fmtTime(hass, u.start)}</span>
      ${channelBadge(channel ?? (u.channel_name ? { key: "", name: u.channel_name, logo: null, number: null } : undefined))}
      <div class="rmain">
        <div class="rt ellipsis">
          ${u.status === "recording" ? html`<span class="rec-dot"></span> ` : nothing}${u.title}
          ${u.series ? icon(ICONS.series, "flag series") : nothing}
        </div>
        ${conflict
          ? html`<div class="rd warn ellipsis">
              ${t(hass, "rec_conflict_row")}${u.subtitle ? html` <span class="muted">· ${u.subtitle}</span>` : nothing}
            </div>`
          : u.subtitle
            ? html`<div class="rd muted ellipsis">${u.subtitle}</div>`
            : nothing}
      </div>
      <div class="rwhen muted">${fmtDuration(hass, u.stop - u.start)}</div>
    </button>`;
  }

  private renderWaiting(w: WaitingRecording, rec: RecordingsData) {
    const hass = this.hass!;
    const channel = w.channel ? (this.channel(w.channel)?.name ?? w.channel) : t(hass, "rec_all_channels");
    const notes = [channel, w.error ?? t(hass, "rec_waiting_note")];
    return html`<div class="row rule-row">
      <span class="state">${icon(ICONS.record, "flag once")}</span>
      <div class="rmain">
        <div class="rt ellipsis">${w.title}</div>
        <div class="rd muted ellipsis ${w.error ? "warn" : ""}">${notes.join(" · ")}</div>
      </div>
      ${rec.can_edit
        ? html`<button
            class="icon-btn"
            title=${t(hass, "rec_waiting_remove")}
            aria-label=${t(hass, "rec_waiting_remove")}
            ?disabled=${!!this.busy}
            @click=${() => this.run(`rule:${w.id}`, () => this.store().removeRule(w.id))}
          >
            ${icon(ICONS.close, "icon")}
          </button>`
        : nothing}
    </div>`;
  }

  private renderSeriesRule(rule: SeriesRule, rec: RecordingsData) {
    const hass = this.hass!;
    const next = rec.upcoming.find((u) => u.series === rule.id);
    const channel = rule.channel ? (this.channel(rule.channel)?.name ?? rule.channel) : t(hass, "rec_all_channels");
    const editable = rec.can_edit && !!rule.rule;
    const notes = [channel];
    const pattern = patternInfo(rule.title);
    if (pattern.kind !== "exact") notes.unshift(t(hass, `rec_pats_${pattern.kind}`, { x: pattern.text }));
    if (next) notes.push(t(hass, "rec_next", { d: `${dayLabel(hass, next.start, this.now)} ${fmtTime(hass, next.start)}` }));
    if (!rule.rule) notes.push(t(hass, "rec_external_rule"));
    else if (rule.error) notes.push(t(hass, "rec_not_on_recorder"));
    return html`<div class="row rule-row">
      <span class="state">${icon(ICONS.series, "flag series")}</span>
      <div class="rmain">
        <div class="rt ellipsis">${rule.title}</div>
        <div class="rd muted ellipsis">${notes.join(" · ")}</div>
      </div>
      ${editable && rule.dedup
        ? html`<select
            .value=${rule.dedup}
            title=${t(hass, "dedup")}
            ?disabled=${!!this.busy}
            @change=${(ev: Event) =>
              this.run(`dedup:${rule.rule}`, () =>
                this.store().setDedup(rule.rule!, (ev.target as HTMLSelectElement).value),
              )}
          >
            ${DEDUP_MODES.map(
              (mode) =>
                html`<option value=${mode} ?selected=${mode === rule.dedup}>${t(hass, `dedup_${mode}`)}</option>`,
            )}
          </select>`
        : rule.dedup
          ? html`<span class="muted small">${t(hass, `dedup_${rule.dedup}`)}</span>`
          : nothing}
      ${editable
        ? html`<button
            class="icon-btn"
            title=${t(hass, "rec_stop_series")}
            aria-label=${t(hass, "rec_stop_series")}
            ?disabled=${!!this.busy}
            @click=${() => this.stopSeries(rule)}
          >
            ${icon(ICONS.close, "icon")}
          </button>`
        : nothing}
    </div>`;
  }

  private renderFailed(rec: RecordingsData) {
    const hass = this.hass!;
    if (!rec.failed.length) return html`<div class="message">${t(hass, "rec_no_failed")}</div>`;
    return html`<div class="list">
      ${rec.failed.map((f) => {
        const channel = f.channel ? this.channel(f.channel) : undefined;
        return html`<div class="row failed">
          <span class="state">${icon(ICONS.alert, "icon small")}</span>
          <div class="rmain">
            <div class="rt ellipsis">${f.title}${f.subtitle ? ` · ${f.subtitle}` : ""}</div>
            <div class="rd ellipsis">${f.status ?? t(hass, "error")}</div>
          </div>
          <div class="rwhen muted">
            <div>${dayLabel(hass, f.start, this.now)} ${fmtTime(hass, f.start)}</div>
            <div>${channel?.name ?? f.channel_name ?? ""}</div>
          </div>
        </div>`;
      })}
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
        flex: none;
      }
      .icon-btn[aria-pressed="true"] {
        background: var(--tvp-surface-2);
      }
      .icon {
        width: 20px;
        height: 20px;
        flex: none;
      }
      .icon.small {
        width: 16px;
        height: 16px;
      }
      /* Tabs and buttons wrap together rather than scroll: a row cut off at
         the edge hides its last tabs, on phones the "Scheduled" one. */
      .toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        padding: 2px 16px 8px;
        min-height: 34px;
      }
      .tabs {
        display: contents;
      }
      .actions {
        flex: none;
        display: flex;
        align-items: center;
        gap: 6px;
        margin-left: auto;
      }
      .tabs .chip {
        flex: none;
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      .count {
        font-size: 0.75rem;
        padding: 0 6px;
        border-radius: 8px;
        background: var(--tvp-surface-2);
      }
      .chip.bad .count {
        background: color-mix(in srgb, var(--tvp-rec) 45%, transparent);
      }
      .chip.group {
        flex: none;
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }
      .chip:disabled {
        opacity: 0.5;
        cursor: default;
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
      .crumb {
        display: flex;
        align-items: center;
        gap: 6px;
        min-width: 0;
        border: none;
        background: none;
        color: var(--primary-text-color);
        font: inherit;
        cursor: pointer;
        padding: 4px 0;
      }
      .content {
        overflow-y: auto;
        padding: 0 12px 12px;
        flex: 1 1 auto;
        min-height: 0;
      }
      .add-form {
        margin: 4px 4px 12px;
        padding: 10px 12px 12px;
        border-radius: 14px;
        background: var(--tvp-surface);
        border: 1px solid var(--tvp-line);
      }
      .add-head {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 8px;
      }
      .add-head .stitle {
        white-space: nowrap;
      }
      .add-modes {
        display: flex;
        gap: 6px;
        margin-left: auto;
      }
      .flag.once {
        color: var(--tvp-rec);
      }
      .rd.warn {
        color: var(--warning-color, #ffa600);
      }
      .conflict {
        display: flex;
        gap: 10px;
        align-items: flex-start;
        margin: 4px 4px 10px;
        padding: 10px 12px;
        border-radius: 12px;
        background: rgba(255, 166, 0, 0.1);
        border: 1px solid rgba(255, 166, 0, 0.45);
      }
      .conflict > .icon {
        color: var(--warning-color, #ffa600);
        flex: none;
      }
      .conflict-row .time {
        color: var(--warning-color, #ffa600);
      }
      .chip.warn {
        color: var(--warning-color, #ffa600);
      }
      .add-fields {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .add-fields input,
      .add-fields select,
      .add-dedup select {
        font: inherit;
        color: var(--primary-text-color);
        background: var(--card-background-color, var(--ha-card-background, #1c1c1c));
        border: 1px solid var(--tvp-line);
        border-radius: 10px;
        padding: 7px 10px;
        min-width: 0;
      }
      .add-fields input {
        flex: 2 1 220px;
      }
      .add-fields select {
        flex: 1 1 160px;
        font-size: 0.9rem;
      }
      .add-dedup {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 4px 10px;
        margin-top: 8px;
        font-size: 0.85rem;
      }
      .add-dedup select {
        font-size: 0.85rem;
        padding: 4px 8px;
      }
      .add-hint {
        margin: 8px 2px 0;
        font-size: 0.85rem;
      }
      .preview {
        margin: 8px 2px 0;
        font-size: 0.85rem;
      }
      .preview.stale {
        opacity: 0.6;
      }
      .pv-head {
        font-weight: 600;
        margin-bottom: 4px;
      }
      .pv-titles {
        display: flex;
        flex-wrap: wrap;
        gap: 4px 12px;
        margin-bottom: 4px;
      }
      .pv-list {
        display: grid;
        grid-template-columns: max-content minmax(0, max-content) minmax(0, 1fr);
        gap: 2px 12px;
      }
      .pv-row {
        display: contents;
      }
      .warn {
        color: var(--warning-color, #ffa726);
      }
      .add-error {
        margin-top: 8px;
        font-size: 0.85rem;
        color: var(--error-color, #db4437);
      }
      .add-actions {
        display: flex;
        gap: 8px;
        margin-top: 10px;
      }
      .add-actions .chip,
      .add-chip {
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      .add-chip {
        margin-left: auto;
        align-self: center;
      }
      .chip.primary {
        background: var(--tvp-accent);
        color: var(--text-primary-color, #fff);
      }
      .chip.primary:hover {
        background: color-mix(in srgb, var(--tvp-accent) 85%, #000);
      }
      .ok-note {
        margin: 4px 4px 8px;
        font-size: 0.9rem;
        color: var(--success-color, #4caf50);
      }
      .note {
        margin: 0 4px 8px;
        font-size: 0.85rem;
        color: var(--warning-color, #ffa726);
      }
      .running {
        display: flex;
        align-items: center;
        gap: 12px;
        margin: 0 12px 10px;
        padding: 10px 12px;
        border-radius: 14px;
        background: color-mix(in srgb, var(--tvp-rec) 14%, transparent);
        border: 1px solid color-mix(in srgb, var(--tvp-rec) 40%, transparent);
      }
      .running .rmain {
        flex: 1;
        min-width: 0;
      }
      .progress.rec {
        margin-top: 6px;
      }
      .progress.rec > div {
        background: var(--tvp-rec);
      }
      .strong {
        font-weight: 600;
      }
      .small {
        font-size: 0.8rem;
      }
      .section {
        display: flex;
        align-items: baseline;
        gap: 8px;
        margin: 10px 4px 8px;
      }
      .stitle {
        font-weight: 600;
        font-size: 1.02rem;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
        gap: 14px 12px;
      }
      .tile {
        display: block;
        min-width: 0;
        text-align: left;
        border: none;
        background: none;
        padding: 0;
        color: var(--primary-text-color);
        font: inherit;
        cursor: pointer;
      }
      .thumb {
        position: relative;
        aspect-ratio: 16 / 9;
        border-radius: 12px;
        background-size: cover;
        background-position: center;
        margin-bottom: 6px;
      }
      .tile.folder .thumb {
        box-shadow:
          0 -4px 0 -1px color-mix(in srgb, var(--primary-text-color) 14%, transparent),
          0 -8px 0 -3px color-mix(in srgb, var(--primary-text-color) 7%, transparent);
        margin-top: 8px;
      }
      .tile:hover .thumb {
        filter: brightness(1.12);
      }
      .tag {
        position: absolute;
        font-size: 0.72rem;
        font-weight: 600;
        padding: 2px 7px;
        border-radius: 8px;
        background: rgba(0, 0, 0, 0.55);
        color: #fff;
        max-width: calc(100% - 16px);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .tag.ch {
        top: 6px;
        left: 6px;
        max-width: 55%;
      }
      .tag.count {
        top: 6px;
        right: 6px;
      }
      .tag.new {
        bottom: 6px;
        right: 6px;
        background: var(--tvp-accent);
      }
      .tt {
        font-weight: 600;
      }
      .tm {
        font-size: 0.82rem;
      }
      .list {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .row {
        display: flex;
        align-items: center;
        gap: 12px;
        width: 100%;
        box-sizing: border-box;
        padding: 7px 6px;
        border: none;
        border-radius: 10px;
        background: none;
        color: var(--primary-text-color);
        font: inherit;
        text-align: left;
        cursor: pointer;
      }
      button.row:hover:not(:disabled) {
        background: var(--tvp-surface);
      }
      .row:disabled {
        cursor: default;
      }
      .row.rule-row,
      .row.failed {
        cursor: default;
      }
      .row.seen .rmain,
      .row.seen .rthumb {
        opacity: 0.6;
      }
      .state {
        width: 18px;
        flex: none;
        display: flex;
        justify-content: center;
        color: var(--tvp-muted);
      }
      .row.failed .state,
      .row.failed .rd {
        color: var(--error-color, #f44336);
      }
      .new-dot {
        width: 9px;
        height: 9px;
        border-radius: 50%;
        background: var(--tvp-accent);
      }
      .rthumb {
        flex: none;
        width: 96px;
        aspect-ratio: 16 / 9;
        border-radius: 8px;
        background-size: cover;
        background-position: center;
      }
      .rmain {
        flex: 1;
        min-width: 0;
      }
      .rt {
        font-weight: 600;
      }
      .ep {
        color: var(--tvp-muted);
        font-weight: 500;
        margin-right: 8px;
        font-variant-numeric: tabular-nums;
      }
      .rd {
        font-size: 0.85rem;
      }
      .rwhen {
        flex: none;
        text-align: right;
        font-size: 0.82rem;
        font-variant-numeric: tabular-nums;
      }
      .time {
        flex: none;
        width: 44px;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
      }
      .rt .rec-dot {
        margin-right: 4px;
      }
      .row select {
        font: inherit;
        font-size: 0.8rem;
        max-width: 40%;
        color: var(--primary-text-color);
        background: var(--tvp-surface);
        border: 1px solid var(--tvp-line);
        border-radius: 8px;
        padding: 4px 6px;
      }
      .fhead {
        display: flex;
        gap: 16px;
        margin: 4px 4px 12px;
      }
      .fthumb {
        flex: none;
        width: min(220px, 36%);
        aspect-ratio: 16 / 9;
        border-radius: 12px;
        background-size: cover;
        background-position: center;
      }
      .finfo {
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .ftitle {
        font-size: 1.3rem;
        font-weight: 700;
        line-height: 1.25;
      }
      .rule {
        align-self: flex-start;
        font-size: 0.82rem;
        padding: 3px 10px;
        border-radius: 12px;
        color: var(--tvp-series);
        border: 1px solid color-mix(in srgb, var(--tvp-series) 50%, transparent);
        background: color-mix(in srgb, var(--tvp-series) 12%, transparent);
      }
      .factions {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 4px;
      }
      .next {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 0 4px 10px;
        padding: 8px 12px;
        border-radius: 12px;
        background: var(--tvp-surface);
        font-size: 0.9rem;
      }
      .next .more {
        margin-left: auto;
        flex: none;
      }
      @media (max-width: 500px) {
        .rthumb {
          display: none;
        }
        .fhead {
          flex-direction: column;
        }
        .fthumb {
          width: 100%;
        }
        .grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        /* Leave the room to the tabs; the icon and its tooltip say enough. */
        .chip.group span {
          display: none;
        }
        .add-modes .chip svg,
        .add-chip span {
          display: none;
        }
      }
    `,
  ];
}

declare global {
  interface HTMLElementTagNameMap {
    "tv-planner-recordings-card": TvPlannerRecordingsCard;
  }
}
