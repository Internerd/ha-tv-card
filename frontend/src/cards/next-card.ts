import { css, html, nothing } from "lit";
import { customElement, state } from "lit/decorators.js";

import { channelBadge, flagIcons } from "../components/common";
import { t } from "../i18n";
import { cardStyles } from "../styles";
import { atLocalTime, dayLabel, fmtDuration, fmtTime } from "../time";
import type { NextCardConfig, Programme } from "../types";
import { TvPlannerBaseCard } from "./base";

const DEFAULT_TIMES = ["next", "20:15", "22:00"];

@customElement("tv-planner-next-card")
export class TvPlannerNextCard extends TvPlannerBaseCard<NextCardConfig> {
  @state() private selected = 0;

  static getStubConfig(): Partial<NextCardConfig> {
    return { times: DEFAULT_TIMES };
  }

  static async getConfigElement() {
    await import("../editors/editor");
    return document.createElement("tv-planner-card-editor");
  }

  getCardSize(): number {
    return Math.min(2 + (this.config?.max_items ?? 6), 12);
  }

  private get times(): string[] {
    const times = (this.config.times ?? DEFAULT_TIMES).filter(
      (v) => v === "next" || /^\d{1,2}:\d{2}$/.test(v),
    );
    return times.length ? times : DEFAULT_TIMES;
  }

  /** Epoch for the selected time, or null for "next". */
  private target(): number | null {
    const value = this.times[Math.min(this.selected, this.times.length - 1)];
    if (value === "next" || !this.hass) return null;
    let at = atLocalTime(this.hass, this.now, value);
    // Evening slots that are over: show tomorrow.
    if (at + 2 * 3600 < this.now) at = atLocalTime(this.hass, this.now + 86400, value);
    return at;
  }

  protected window(): [number, number] {
    const target = this.target();
    const center = target ?? this.now;
    const hour = center - (center % 3600);
    return [hour - 6 * 3600, hour + 6 * 3600];
  }

  private pick(key: string): Programme | undefined {
    const target = this.target();
    if (target === null) {
      const current = this.current(key);
      return this.following(key, current ? current.e : this.now);
    }
    return this.current(key, target) ?? this.following(key, target);
  }

  protected render() {
    if (!this.config) return nothing;
    const hass = this.hass;
    const target = this.target();
    return html`<ha-card>
      <div class="header">
        <div class="title">${this.config.title ?? t(hass, "next_title")}</div>
        ${target !== null && hass
          ? html`<div class="clock">${dayLabel(hass, target, this.now)}</div>`
          : nothing}
      </div>
      ${this.times.length > 1
        ? html`<div class="tabs">
            ${this.times.map(
              (value, index) => html`<button
                class="chip"
                aria-pressed=${index === this.selected ? "true" : "false"}
                @click=${() => {
                  this.selected = index;
                  this.maybeLoad();
                }}
              >
                ${value === "next" ? t(hass, "after") : value}
              </button>`,
            )}
          </div>`
        : nothing}
      ${this.renderMessage() ?? this.renderList()}
    </ha-card>`;
  }

  private renderList() {
    const hass = this.hass!;
    const rows = this.channels()
      .map((channel) => ({ channel, programme: this.pick(channel.key) }))
      .filter((r) => r.programme)
      .slice(0, this.config.max_items ?? 50);
    if (!rows.length) return html`<div class="message">${t(hass, "no_data")}</div>`;
    return html`<div class="list">
      ${rows.map(({ channel, programme }) => {
        const p = programme!;
        const startsIn = p.s > this.now ? t(hass, "starts_in", { d: fmtDuration(hass, p.s - this.now) }) : "";
        return html`<div class="row clickable" @click=${() => this.tap(p, channel)}>
          ${channelBadge(channel)}
          <div class="time"><div class="start">${fmtTime(hass, p.s)}</div></div>
          <div class="main">
            <div class="title-line"><span class="ptitle ellipsis">${p.t}</span>${flagIcons(p.f)}</div>
            <div class="sub ellipsis muted">
              ${[startsIn, fmtDuration(hass, p.e - p.s), p.st].filter(Boolean).join(" · ")}
            </div>
          </div>
        </div>`;
      })}
    </div>`;
  }

  static styles = [
    cardStyles,
    css`
      .tabs {
        display: flex;
        gap: 6px;
        padding: 4px 16px 6px;
        overflow-x: auto;
        scrollbar-width: none;
      }
      .list {
        padding: 2px 8px 10px;
      }
      .row {
        display: flex;
        gap: 12px;
        align-items: center;
        padding: 8px;
        border-radius: 12px;
      }
      .row:hover {
        background: var(--tvp-surface);
      }
      .time {
        width: 52px;
        flex: none;
        text-align: right;
        font-variant-numeric: tabular-nums;
      }
      .start {
        font-weight: 700;
        font-size: 1.05rem;
      }
      .main {
        flex: 1;
        min-width: 0;
      }
      .title-line {
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .ptitle {
        font-weight: 600;
        min-width: 0;
      }
      .sub {
        font-size: 0.85rem;
        margin-top: 2px;
      }
    `,
  ];
}
