import { LitElement, css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";

import { TvPlannerStore } from "../data";
import { t } from "../i18n";
import { cardStyles } from "../styles";
import { dayLabel, fmtDuration, fmtTime, nowEpoch } from "../time";
import type { Channel, Dedup, HomeAssistant, Info, Programme, ProgrammeDetail } from "../types";
import { channelBadge } from "./common";
import { ICONS, icon } from "./icons";

const DEDUP_MODES: Dedup[] = ["subtitle", "description", "episode", "off"];

export function switchChannel(hass: HomeAssistant, mediaPlayer: string, channel: Channel): void {
  if (!channel.number) return;
  hass.callService("media_player", "play_media", {
    entity_id: mediaPlayer,
    media_content_id: channel.number,
    media_content_type: "channel",
  });
}

export function openDetails(
  hass: HomeAssistant,
  programme: Programme,
  channel: Channel | undefined,
  mediaPlayer?: string,
): void {
  const dialog = document.createElement("tv-planner-details") as TvPlannerDetails;
  dialog.hass = hass;
  dialog.programme = programme;
  dialog.channel = channel;
  dialog.mediaPlayer = mediaPlayer;
  document.body.appendChild(dialog);
}

@customElement("tv-planner-details")
export class TvPlannerDetails extends LitElement {
  @property({ attribute: false }) hass!: HomeAssistant;
  @property({ attribute: false }) programme!: Programme;
  @property({ attribute: false }) channel?: Channel;
  @property({ attribute: false }) mediaPlayer?: string;
  @state() private detail?: ProgrammeDetail;
  @state() private info?: Info;
  @state() private busy = "";
  @state() private error = "";

  private keyHandler = (ev: KeyboardEvent) => {
    if (ev.key === "Escape") this.close();
  };

  connectedCallback(): void {
    super.connectedCallback();
    document.addEventListener("keydown", this.keyHandler);
    this.load();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    document.removeEventListener("keydown", this.keyHandler);
  }

  private async load(): Promise<void> {
    const store = TvPlannerStore.get(this.hass);
    try {
      [this.detail, this.info] = await Promise.all([
        store.detail(this.programme.id),
        store.info(),
      ]);
    } catch (err: any) {
      this.error = err?.message || t(this.hass, "error");
    }
  }

  private close(): void {
    this.remove();
  }

  private async toggle(kind: "fav" | "series" | "once" | "rem"): Promise<void> {
    const store = TvPlannerStore.get(this.hass);
    const flags = this.detail?.f ?? this.programme.f ?? {};
    const ruleId = flags[kind];
    const ruleType = { fav: "favorite", series: "series", once: "once", rem: "reminder" }[kind];
    this.busy = kind;
    this.error = "";
    try {
      if (ruleId) {
        await store.removeRule(ruleId);
      } else if (kind === "once" && flags.dvr) {
        await store.removeTimer(flags.dvr);
      } else {
        // Favorites and series apply to all channels by default.
        await store.addRule(
          ruleType,
          this.programme.id,
          kind === "fav" || kind === "series" ? null : undefined,
        );
      }
      this.detail = await store.detail(this.programme.id);
    } catch (err: any) {
      this.error = err?.message || t(this.hass, "error");
    } finally {
      this.busy = "";
    }
  }

  private async setDedup(dedup: string): Promise<void> {
    const ruleId = this.detail?.f?.series;
    if (!ruleId) return;
    const store = TvPlannerStore.get(this.hass);
    this.busy = "dedup";
    this.error = "";
    try {
      await store.setDedup(ruleId, dedup);
      this.detail = await store.detail(this.programme.id);
    } catch (err: any) {
      this.error = err?.message || t(this.hass, "error");
    } finally {
      this.busy = "";
    }
  }

  private renderDedup(canEdit: boolean) {
    const current = this.detail?.dedup;
    if (!this.detail?.f?.series || !current) return nothing;
    const label = (mode: Dedup) => t(this.hass, `dedup_${mode}`);
    return html`<div class="dedup">
      <span class="muted">${t(this.hass, "dedup")}</span>
      ${canEdit
        ? html`<select
            .value=${current}
            ?disabled=${!!this.busy}
            @change=${(ev: Event) => this.setDedup((ev.target as HTMLSelectElement).value)}
          >
            ${DEDUP_MODES.map(
              (mode) =>
                html`<option value=${mode} ?selected=${mode === current}>${label(mode)}</option>`,
            )}
          </select>`
        : html`<span>${label(current)}</span>`}
    </div>`;
  }

  private async cancelTimer(): Promise<void> {
    const uuid = this.detail?.f?.dvr;
    if (!uuid) return;
    this.busy = "timer";
    try {
      await TvPlannerStore.get(this.hass).removeTimer(uuid);
      this.detail = await TvPlannerStore.get(this.hass).detail(this.programme.id);
    } catch (err: any) {
      this.error = err?.message || t(this.hass, "error");
    } finally {
      this.busy = "";
    }
  }

  protected render() {
    const p = this.detail ?? this.programme;
    const channel = this.detail?.channel ?? this.channel;
    const now = nowEpoch();
    const running = p.s <= now && p.e > now;
    const past = p.e <= now;
    const flags = this.detail?.f ?? p.f ?? {};
    const canEdit = this.info?.can_edit ?? false;
    const canRecord = !!this.detail?.can_record && !past;
    const meta = [p.ep, ...(p.c ?? []).slice(0, 3), fmtDuration(this.hass, p.e - p.s)].filter(
      Boolean,
    );
    return html`
      <div class="backdrop" @click=${() => this.close()}></div>
      <div class="panel" role="dialog" aria-modal="true" aria-label=${p.t}>
        <button class="close" @click=${() => this.close()} aria-label=${t(this.hass, "close")}>
          ${icon(ICONS.close, "icon")}
        </button>
        ${p.img ? html`<div class="image" style="background-image:url('${p.img}')"></div>` : nothing}
        <div class="body">
          <div class="channel">
            ${channelBadge(channel)}
            <div>
              <div class="ch-name">${channel?.name ?? ""}</div>
              <div class="muted">
                ${dayLabel(this.hass, p.s, now)}, ${fmtTime(this.hass, p.s)} –
                ${fmtTime(this.hass, p.e)}
              </div>
            </div>
          </div>
          <h2>${p.t}</h2>
          ${p.st ? html`<div class="subtitle">${p.st}</div>` : nothing}
          <div class="meta muted">${meta.join(" · ")}</div>
          ${running
            ? html`<div class="progress big">
                <div style="width:${((now - p.s) / (p.e - p.s)) * 100}%"></div>
              </div>`
            : nothing}
          ${flags.rec
            ? html`<div class="rec-state">
                <span class="rec-dot ${flags.rec === "scheduled" ? "scheduled" : ""}"></span>
                ${t(this.hass, flags.rec === "recording" ? "recording" : "scheduled")}
                ${canEdit && flags.dvr && !flags.once && !flags.series
                  ? html`<button class="link" @click=${() => this.cancelTimer()}>
                      ${t(this.hass, "cancel_timer")}
                    </button>`
                  : nothing}
              </div>`
            : nothing}
          ${this.detail?.d ? html`<p class="desc">${this.detail.d}</p>` : nothing}
          <div class="actions">
            ${this.action("fav", ICONS.heart, t(this.hass, "favorite"), !!flags.fav, canEdit)}
            ${this.info?.dvr
              ? html`${this.action(
                  "series",
                  ICONS.series,
                  t(this.hass, "series"),
                  !!flags.series,
                  canEdit && !!this.detail?.can_record,
                )}
                ${this.action(
                  "once",
                  ICONS.record,
                  t(this.hass, "record"),
                  !!flags.once || (!!flags.rec && !flags.series),
                  canEdit && canRecord,
                )}`
              : nothing}
            ${!past
              ? this.action("rem", ICONS.bell, t(this.hass, "remind"), !!flags.rem, canEdit)
              : nothing}
            ${this.mediaPlayer && channel?.number
              ? html`<button
                  class="action tv"
                  @click=${() => {
                    switchChannel(this.hass, this.mediaPlayer!, channel);
                    this.close();
                  }}
                >
                  ${icon(ICONS.tv, "icon")}<span>${t(this.hass, "switch_on_tv")}</span>
                </button>`
              : nothing}
          </div>
          ${this.renderDedup(canEdit)}
          ${!canEdit && this.info
            ? html`<div class="muted small">${t(this.hass, "read_only")}</div>`
            : nothing}
          ${this.error ? html`<div class="error">${this.error}</div>` : nothing}
        </div>
      </div>
    `;
  }

  private action(
    kind: "fav" | "series" | "once" | "rem",
    path: string,
    label: string,
    active: boolean,
    enabled: boolean,
  ) {
    return html`<button
      class="action ${kind}"
      aria-pressed=${active ? "true" : "false"}
      ?disabled=${!enabled || !!this.busy}
      @click=${() => this.toggle(kind)}
    >
      ${icon(path, "icon")}<span>${label}</span>
    </button>`;
  }

  static styles = [
    cardStyles,
    css`
      :host {
        position: fixed;
        inset: 0;
        z-index: 10;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: var(--paper-font-body1_-_font-family, Roboto, sans-serif);
        color: var(--primary-text-color, #e1e1e1);
      }
      .backdrop {
        position: absolute;
        inset: 0;
        background: rgba(0, 0, 0, 0.6);
      }
      .panel {
        position: relative;
        width: min(560px, calc(100vw - 24px));
        max-height: calc(100vh - 48px);
        overflow: auto;
        background: var(--card-background-color, #1c1d21);
        border-radius: var(--ha-card-border-radius, 16px);
        box-shadow: 0 12px 40px rgba(0, 0, 0, 0.5);
      }
      .close {
        position: absolute;
        top: 8px;
        right: 8px;
        z-index: 1;
        border: none;
        background: rgba(0, 0, 0, 0.45);
        color: #fff;
        border-radius: 50%;
        width: 36px;
        height: 36px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
      }
      .icon {
        width: 20px;
        height: 20px;
        flex: none;
      }
      .image {
        height: 220px;
        background-size: cover;
        background-position: center;
      }
      .body {
        padding: 18px 20px 20px;
      }
      .channel {
        display: flex;
        gap: 12px;
        align-items: center;
        margin-bottom: 10px;
      }
      .ch-name {
        font-weight: 600;
      }
      h2 {
        margin: 6px 0 2px;
        font-size: 1.4rem;
        line-height: 1.25;
        padding-right: 36px;
      }
      .subtitle {
        font-size: 1.02rem;
        margin-bottom: 4px;
      }
      .meta {
        font-size: 0.9rem;
        margin-bottom: 10px;
      }
      .progress.big {
        height: 5px;
        margin: 8px 0 12px;
      }
      .rec-state {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 6px 0 10px;
        font-weight: 500;
      }
      .desc {
        line-height: 1.5;
        margin: 8px 0 16px;
        white-space: pre-line;
        color: var(--primary-text-color);
        opacity: 0.9;
      }
      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 8px;
      }
      .action {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font: inherit;
        font-size: 0.9rem;
        padding: 8px 14px;
        border-radius: 20px;
        border: 1px solid var(--tvp-line);
        background: var(--tvp-surface);
        color: var(--primary-text-color);
        cursor: pointer;
      }
      .action:disabled {
        opacity: 0.45;
        cursor: default;
      }
      .action[aria-pressed="true"].fav {
        color: var(--tvp-fav);
        border-color: var(--tvp-fav);
        background: color-mix(in srgb, var(--tvp-fav) 15%, transparent);
      }
      .action[aria-pressed="true"].series {
        color: var(--tvp-series);
        border-color: var(--tvp-series);
        background: color-mix(in srgb, var(--tvp-series) 15%, transparent);
      }
      .action[aria-pressed="true"].once {
        color: var(--tvp-rec);
        border-color: var(--tvp-rec);
        background: color-mix(in srgb, var(--tvp-rec) 15%, transparent);
      }
      .action[aria-pressed="true"].rem {
        color: var(--tvp-reminder);
        border-color: var(--tvp-reminder);
        background: color-mix(in srgb, var(--tvp-reminder) 15%, transparent);
      }
      .action.tv {
        background: var(--tvp-accent);
        border-color: var(--tvp-accent);
        color: var(--text-primary-color, #fff);
      }
      .link {
        border: none;
        background: none;
        color: var(--tvp-accent);
        cursor: pointer;
        font: inherit;
        padding: 0 4px;
      }
      .small {
        font-size: 0.8rem;
        margin-top: 10px;
      }
      .dedup {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 6px 10px;
        margin-top: 12px;
        font-size: 0.85rem;
      }
      .dedup select {
        font: inherit;
        color: var(--primary-text-color, #e1e1e1);
        background: var(--tvp-surface);
        border: 1px solid var(--tvp-line);
        border-radius: 8px;
        padding: 4px 8px;
      }
      .error {
        color: var(--error-color, #f44336);
        margin-top: 10px;
      }
    `,
  ];
}

declare global {
  interface HTMLElementTagNameMap {
    "tv-planner-details": TvPlannerDetails;
  }
}
