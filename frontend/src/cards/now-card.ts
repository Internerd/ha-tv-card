import { css, html, nothing, type TemplateResult } from "lit";
import { customElement, state } from "lit/decorators.js";

import { channelBadge, flagIcons } from "../components/common";
import { ICONS, icon } from "../components/icons";
import { t } from "../i18n";
import { cardStyles } from "../styles";
import { fmtDuration, fmtTime } from "../time";
import type { Channel, HassEntity, NowCardConfig, Programme } from "../types";
import { TvPlannerBaseCard } from "./base";

interface Stream {
  entity: HassEntity;
  name: string;
  started: number;
  viewers: number;
}

@customElement("tv-planner-now-card")
export class TvPlannerNowCard extends TvPlannerBaseCard<NowCardConfig> {
  @state() private todoOrder?: string[];
  private todoTimer?: number;
  private todoFetched = 0;

  static getStubConfig(): Partial<NowCardConfig> {
    return { mode: "channels", show_progress: true };
  }

  static async getConfigElement() {
    await import("../editors/editor");
    return document.createElement("tv-planner-card-editor");
  }

  getCardSize(): number {
    return Math.min(2 + (this.config?.max_items ?? 6), 12);
  }

  protected window(): [number, number] {
    const hour = this.now - (this.now % 3600);
    const ahead = this.config.mode === "for_you" ? (this.config.hours_ahead ?? 12) : 4;
    return [hour - 6 * 3600, hour + (ahead + 1) * 3600];
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    window.clearTimeout(this.todoTimer);
  }

  protected render() {
    if (!this.config) return nothing;
    const forYou = this.config.mode === "for_you";
    const title =
      this.config.title ?? t(this.hass, forYou ? "for_you_title" : "now_title");
    return html`<ha-card>
      <div class="header">
        <div class="title">${title}</div>
        <div class="clock">${this.hass ? fmtTime(this.hass, this.now) : ""}</div>
      </div>
      ${this.renderMessage() ?? (forYou ? this.renderForYou() : this.renderChannels())}
    </ha-card>`;
  }

  private renderChannels() {
    const rows = this.channels()
      .map((channel) => ({ channel, programme: this.current(channel.key) }))
      .slice(0, this.config.max_items ?? 50);
    if (!rows.length) return html`<div class="message">${t(this.hass, "no_data")}</div>`;
    return html`<div class="list">${rows.map((r) => this.row(r.channel, r.programme))}</div>`;
  }

  private row(channel: Channel, programme: Programme | undefined, label?: TemplateResult) {
    if (!this.hass) return nothing;
    const next = programme && this.config.show_next !== false ? this.following(channel.key, programme.e) : undefined;
    const progress = programme ? (this.now - programme.s) / (programme.e - programme.s) : 0;
    return html`<div
      class="row ${programme ? "clickable" : ""}"
      @click=${() => programme && this.tap(programme, channel)}
    >
      ${channelBadge(channel)}
      <div class="main">
        ${programme
          ? html`<div class="title-line">
                <span class="ptitle ellipsis">${programme.t}</span>${flagIcons(programme.f)}
              </div>
              <div class="sub ellipsis muted">
                ${label ?? html`${fmtTime(this.hass, programme.s)} – ${fmtTime(this.hass, programme.e)}`}${programme.st
                  ? html` · ${programme.st}`
                  : nothing}
              </div>
              ${this.config.show_progress !== false
                ? html`<div class="progress-line">
                    <div class="progress"><div style="width:${Math.min(progress, 1) * 100}%"></div></div>
                    <span class="left muted">${t(this.hass, "left", { d: fmtDuration(this.hass, programme.e - this.now) })}</span>
                  </div>`
                : nothing}
              ${next
                ? html`<div class="next ellipsis muted">
                    ${t(this.hass, "then")} ${fmtTime(this.hass, next.s)} · ${next.t}
                  </div>`
                : nothing}`
          : html`<div class="muted">${t(this.hass, "no_data")}</div>`}
      </div>
    </div>`;
  }

  private renderForYou() {
    const hass = this.hass!;
    const running: [Channel, Programme][] = [];
    const later: [Channel, Programme][] = [];
    const horizon = this.now + (this.config.hours_ahead ?? 12) * 3600;
    for (const channel of this.channels()) {
      for (const p of this.data?.[channel.key] ?? []) {
        if (!p.f?.fav && !p.f?.rem && !p.f?.rec && !p.f?.once) continue;
        if (p.s <= this.now && p.e > this.now) running.push([channel, p]);
        else if (p.s > this.now && p.s < horizon) later.push([channel, p]);
      }
    }
    later.sort((a, b) => a[1].s - b[1].s);
    const max = this.config.max_items ?? 6;
    const streams = this.streams();
    const empty = !running.length && !streams.length;
    return html`
      ${running.length
        ? html`<div class="section">${t(hass, "running_favorites")}</div>
            <div class="list">${running.slice(0, max).map(([c, p]) => this.row(c, p))}</div>`
        : nothing}
      ${streams.length
        ? html`<div class="section">${icon(ICONS.twitch, "flag twitch")} ${t(hass, "twitch_live")}</div>
            <div class="list">${streams.map((s) => this.streamRow(s))}</div>`
        : nothing}
      ${empty ? html`<div class="message">${t(hass, "nothing_now")}</div>` : nothing}
      ${later.length
        ? html`<div class="section">${t(hass, "upcoming_favorites")}</div>
            <div class="list compact">
              ${later.slice(0, max).map(
                ([c, p]) => html`<div class="later clickable" @click=${() => this.tap(p, c)}>
                  <span class="time">${fmtTime(hass, p.s)}</span>
                  ${channelBadge(c)}
                  <span class="ptitle ellipsis">${p.t}</span>
                  ${flagIcons(p.f)}
                </div>`,
              )}
            </div>`
        : nothing}
    `;
  }

  // ------------------------------------------------------------- Twitch

  private twitchCandidates(): string[] {
    const hass = this.hass!;
    const tw = this.config.twitch ?? {};
    if (tw.entities?.length) return tw.entities;
    const all = Object.keys(hass.states).filter(
      (id) =>
        id.startsWith("sensor.") &&
        (hass.entities?.[id]?.platform === "twitch" ||
          ("channel_picture" in hass.states[id].attributes && "followers" in hass.states[id].attributes)),
    );
    if (!tw.todo) return all;
    if (!this.todoOrder) return [];
    const byName = new Map<string, string>();
    for (const id of all) {
      const name = String(hass.states[id].attributes.friendly_name ?? "").toLowerCase();
      byName.set(name, id);
      byName.set(id.toLowerCase(), id);
      byName.set(id.split(".")[1].toLowerCase(), id);
    }
    return this.todoOrder
      .map((s) => byName.get(s.trim().toLowerCase()))
      .filter((id): id is string => !!id);
  }

  private async loadTodoOrder(): Promise<void> {
    const entity = this.config.twitch?.todo;
    if (!entity || !this.hass) return;
    this.todoFetched = Date.now();
    try {
      const result = await this.hass.callWS<{ items: { summary: string; status: string }[] }>({
        type: "todo/item/list",
        entity_id: entity,
      });
      this.todoOrder = result.items.filter((i) => i.status !== "completed").map((i) => i.summary);
    } catch {
      this.todoOrder = [];
    }
  }

  private streams(): Stream[] {
    const hass = this.hass!;
    const tw = this.config.twitch;
    if (!tw || tw.show === false) return [];
    if (tw.todo && Date.now() - this.todoFetched > 60000) {
      window.clearTimeout(this.todoTimer);
      this.todoTimer = window.setTimeout(() => this.loadTodoOrder(), 0);
    }
    const ids = this.twitchCandidates();
    let streams: Stream[] = ids
      .map((id) => hass.states[id])
      .filter((s): s is HassEntity => !!s && s.state === "streaming")
      .map((entity) => ({
        entity,
        name: String(entity.attributes.friendly_name ?? entity.entity_id),
        started: entity.attributes.started_at ? Date.parse(entity.attributes.started_at) / 1000 : 0,
        viewers: Number(entity.attributes.viewers ?? 0),
      }));
    const sort = tw.sort ?? "list";
    if (sort === "viewers") streams.sort((a, b) => b.viewers - a.viewers);
    else if (sort === "started") streams.sort((a, b) => a.started - b.started);
    else if (sort === "name") streams.sort((a, b) => a.name.localeCompare(b.name));
    if (tw.max) streams = streams.slice(0, tw.max);
    return streams;
  }

  private streamRow(stream: Stream) {
    const hass = this.hass!;
    const a = stream.entity.attributes;
    const picture = a.channel_picture || a.entity_picture;
    return html`<div
      class="row clickable"
      @click=${() =>
        this.dispatchEvent(
          new CustomEvent("hass-more-info", {
            detail: { entityId: stream.entity.entity_id },
            bubbles: true,
            composed: true,
          }),
        )}
    >
      <div class="avatar">
        ${picture ? html`<img src=${picture} alt="" referrerpolicy="no-referrer" />` : icon(ICONS.account, "flag")}
        <span class="live">LIVE</span>
      </div>
      <div class="main">
        <div class="title-line"><span class="ptitle ellipsis">${stream.name}</span></div>
        <div class="sub ellipsis muted">${[a.game, a.title].filter(Boolean).join(" · ")}</div>
        <div class="sub ellipsis muted">
          ${stream.started
            ? t(hass, "live_since", {
                t: fmtTime(hass, stream.started),
                d: fmtDuration(hass, this.now - stream.started),
              })
            : nothing}${stream.viewers ? html` · ${t(hass, "viewers", { n: stream.viewers })}` : nothing}
        </div>
      </div>
    </div>`;
  }

  static styles = [
    cardStyles,
    css`
      .list {
        padding: 4px 8px 10px;
      }
      .row {
        display: flex;
        gap: 12px;
        align-items: center;
        padding: 8px;
        border-radius: 12px;
      }
      .row.clickable:hover,
      .later.clickable:hover {
        background: var(--tvp-surface);
      }
      .main {
        flex: 1;
        min-width: 0;
      }
      .title-line {
        display: flex;
        align-items: center;
        gap: 6px;
        min-width: 0;
      }
      .ptitle {
        font-weight: 600;
        min-width: 0;
      }
      .sub {
        font-size: 0.85rem;
        margin-top: 1px;
      }
      .progress-line {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-top: 6px;
      }
      .progress-line .progress {
        flex: 1;
      }
      .left {
        font-size: 0.78rem;
        white-space: nowrap;
        font-variant-numeric: tabular-nums;
      }
      .next {
        font-size: 0.8rem;
        margin-top: 4px;
      }
      .section {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 10px 16px 2px;
        font-size: 0.78rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: var(--tvp-muted);
      }
      .flag.twitch {
        color: var(--tvp-twitch);
      }
      .avatar {
        position: relative;
        width: 64px;
        height: 36px;
        flex: none;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .avatar img {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        object-fit: cover;
        box-shadow: 0 0 0 2px var(--tvp-twitch);
      }
      .live {
        position: absolute;
        bottom: -4px;
        background: var(--tvp-rec);
        color: #fff;
        font-size: 0.55rem;
        font-weight: 700;
        padding: 0 4px;
        border-radius: 4px;
        letter-spacing: 0.05em;
      }
      .compact .later {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 4px 8px;
        border-radius: 10px;
      }
      .compact .badge {
        width: 48px;
        height: 28px;
      }
      .later .time {
        width: 44px;
        font-variant-numeric: tabular-nums;
        font-weight: 600;
      }
      .later .ptitle {
        flex: 1;
      }
    `,
  ];
}
