import { LitElement, css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";

import { TvPlannerStore } from "../data";
import { t } from "../i18n";
import { episodeLabel, hue } from "../recordings";
import { cardStyles } from "../styles";
import { dayLabel, fmtDuration, fmtTime, nowEpoch } from "../time";
import type { Channel, HomeAssistant, Recording } from "../types";
import { channelBadge } from "./common";
import { dialogStyles } from "./details";
import { ICONS, icon } from "./icons";

export function imageStyle(image: string | null | undefined, seed: string): string {
  if (image) return `background-image:url('${encodeURI(image).replace(/'/g, "%27")}')`;
  const h = hue(seed);
  return `background-image:linear-gradient(135deg, hsl(${h} 45% 34%), hsl(${(h + 40) % 360} 40% 18%))`;
}

export function playerName(hass: HomeAssistant, entityId: string): string {
  return hass.states[entityId]?.attributes?.friendly_name ?? entityId;
}

export function openRecording(
  hass: HomeAssistant,
  item: Recording,
  channel: Channel | undefined,
  players: string[],
): void {
  const dialog = document.createElement("tv-planner-recording") as TvPlannerRecording;
  dialog.hass = hass;
  dialog.item = item;
  dialog.channel = channel;
  dialog.players = players;
  document.body.appendChild(dialog);
}

@customElement("tv-planner-recording")
export class TvPlannerRecording extends LitElement {
  @property({ attribute: false }) hass!: HomeAssistant;
  @property({ attribute: false }) item!: Recording;
  @property({ attribute: false }) channel?: Channel;
  @property({ attribute: false }) players: string[] = [];
  @state() private busy = false;
  @state() private error = "";
  @state() private message = "";

  private keyHandler = (ev: KeyboardEvent) => {
    if (ev.key === "Escape") this.remove();
  };

  connectedCallback(): void {
    super.connectedCallback();
    document.addEventListener("keydown", this.keyHandler);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    document.removeEventListener("keydown", this.keyHandler);
  }

  private async play(player: string): Promise<void> {
    this.busy = true;
    this.error = "";
    try {
      await this.hass.callService("media_player", "play_media", {
        entity_id: player,
        media_content_id: this.item.uri,
        media_content_type: this.item.type,
      });
      this.message = t(this.hass, "rec_playing", { p: playerName(this.hass, player) });
    } catch (err: any) {
      this.error = err?.message || t(this.hass, "error");
    } finally {
      this.busy = false;
    }
  }

  private async setWatched(watched: boolean): Promise<void> {
    this.busy = true;
    this.error = "";
    try {
      await TvPlannerStore.get(this.hass).setWatched([this.item.id], watched);
      this.item = { ...this.item, watched };
    } catch (err: any) {
      this.error = err?.message || t(this.hass, "error");
    } finally {
      this.busy = false;
    }
  }

  protected render() {
    const hass = this.hass;
    const item = this.item;
    const now = nowEpoch();
    const when =
      item.start != null
        ? `${dayLabel(hass, item.start, now)}, ${fmtTime(hass, item.start)}${
            item.stop ? ` – ${fmtTime(hass, item.stop)}` : ""
          }`
        : "";
    const meta = [
      episodeLabel(item.episode),
      item.year ? String(item.year) : "",
      item.start && item.stop ? fmtDuration(hass, item.stop - item.start) : "",
    ].filter(Boolean);
    const channelName = this.channel?.name ?? item.channel_name ?? "";
    return html`
      <div class="backdrop" @click=${() => this.remove()}></div>
      <div class="panel" role="dialog" aria-modal="true" aria-label=${item.title}>
        <button class="close" @click=${() => this.remove()} aria-label=${t(hass, "close")}>
          ${icon(ICONS.close, "icon")}
        </button>
        <div class="image" style=${imageStyle(item.image, item.series_title || item.title)}></div>
        <div class="body">
          ${channelName || when
            ? html`<div class="channel">
                ${this.channel ? channelBadge(this.channel) : nothing}
                <div>
                  <div class="ch-name">${channelName}</div>
                  <div class="muted">${when}</div>
                </div>
              </div>`
            : nothing}
          <h2>${item.title}</h2>
          ${item.subtitle ? html`<div class="subtitle">${item.subtitle}</div>` : nothing}
          ${meta.length ? html`<div class="meta muted">${meta.join(" · ")}</div>` : nothing}
          ${item.description ? html`<p class="desc">${item.description}</p>` : nothing}
          <div class="path muted">${[...item.folder, item.title].join(" / ")}</div>
          <div class="actions">
            ${this.players.map(
              (player) => html`<button
                class="action tv"
                ?disabled=${this.busy || hass.states[player]?.state === "unavailable"}
                @click=${() => this.play(player)}
              >
                ${icon(ICONS.play, "icon")}<span>${t(hass, "rec_play_on", { p: playerName(hass, player) })}</span>
              </button>`,
            )}
            <button class="action" ?disabled=${this.busy} @click=${() => this.setWatched(!item.watched)}>
              ${icon(item.watched ? ICONS.dot : ICONS.check, "icon")}
              <span>${t(hass, item.watched ? "rec_mark_new" : "rec_mark_seen")}</span>
            </button>
          </div>
          ${!this.players.length ? html`<div class="muted small">${t(hass, "rec_no_players")}</div>` : nothing}
          ${this.message ? html`<div class="ok">${this.message}</div>` : nothing}
          ${this.error ? html`<div class="error">${this.error}</div>` : nothing}
        </div>
      </div>
    `;
  }

  static styles = [
    cardStyles,
    dialogStyles,
    css`
      .image {
        height: 200px;
      }
      .path {
        font-size: 0.8rem;
        margin: 4px 0 6px;
        word-break: break-word;
      }
      .ok {
        color: var(--success-color, #4caf50);
        margin-top: 10px;
      }
    `,
  ];
}

declare global {
  interface HTMLElementTagNameMap {
    "tv-planner-recording": TvPlannerRecording;
  }
}
