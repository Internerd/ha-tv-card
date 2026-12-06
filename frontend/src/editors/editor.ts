import { LitElement, css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";

import { ICONS, icon } from "../components/icons";
import { TvPlannerStore } from "../data";
import { t } from "../i18n";
import type { Channel, HomeAssistant } from "../types";

type Config = Record<string, any>;

let haFormLoaded: Promise<void> | undefined;

/** Make sure Home Assistant's ha-form (and selectors) are defined. */
function loadHaForm(): Promise<void> {
  if (customElements.get("ha-form") && customElements.get("ha-entity-picker")) {
    return Promise.resolve();
  }
  haFormLoaded ??= (async () => {
    const helpers = await (window as any).loadCardHelpers?.();
    if (!helpers) return;
    const card = await helpers.createCardElement({ type: "entities", entities: [] });
    await card?.constructor?.getConfigElement?.();
  })();
  return haFormLoaded;
}

@customElement("tv-planner-card-editor")
export class TvPlannerCardEditor extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @state() private config: Config = {};
  @state() private allChannels: Channel[] = [];
  @state() private ready = false;

  setConfig(config: Config): void {
    this.config = config;
  }

  connectedCallback(): void {
    super.connectedCallback();
    loadHaForm().then(() => (this.ready = true));
  }

  protected updated(): void {
    if (this.hass && !this.allChannels.length) {
      TvPlannerStore.get(this.hass)
        .info()
        .then((info) => (this.allChannels = info.channels))
        .catch(() => undefined);
    }
  }

  private get kind(): "now" | "next" | "epg" | "recordings" {
    const type = String(this.config.type ?? "");
    if (type.includes("recordings")) return "recordings";
    if (type.includes("next")) return "next";
    if (type.includes("epg")) return "epg";
    return "now";
  }

  private schema() {
    const hass = this.hass;
    const select = (options: [string, string][]) => ({
      select: { mode: "dropdown", options: options.map(([value, label]) => ({ value, label })) },
    });
    const common = [
      { name: "title", selector: { text: {} } },
      { name: "media_player", selector: { entity: { domain: "media_player" } } },
      {
        name: "tap_action",
        selector: select([
          ["details", t(hass, "e_tap_details")],
          ["switch", t(hass, "e_tap_switch")],
          ["none", t(hass, "e_tap_none")],
        ]),
      },
    ];
    if (this.kind === "now") {
      const forYou = this.config.mode === "for_you";
      const items: any[] = [
        {
          name: "mode",
          selector: select([
            ["channels", t(hass, "e_mode_channels")],
            ["for_you", t(hass, "e_mode_for_you")],
          ]),
        },
        ...common,
        { name: "max_items", selector: { number: { min: 1, max: 50, mode: "box" } } },
        { name: "show_progress", selector: { boolean: {} } },
        { name: "show_next", selector: { boolean: {} } },
      ];
      if (forYou) {
        items.push(
          { name: "hours_ahead", selector: { number: { min: 1, max: 48, mode: "box" } } },
          { name: "twitch_show", selector: { boolean: {} } },
        );
        if (this.config.twitch?.show) {
          items.push(
            {
              name: "twitch_entities",
              selector: { entity: { multiple: true, filter: { integration: "twitch", domain: "sensor" } } },
            },
            { name: "twitch_todo", selector: { entity: { domain: "todo" } } },
            {
              name: "twitch_sort",
              selector: select([
                ["list", t(hass, "e_sort_list")],
                ["viewers", t(hass, "e_sort_viewers")],
                ["started", t(hass, "e_sort_started")],
                ["name", t(hass, "e_sort_name")],
              ]),
            },
            { name: "twitch_max", selector: { number: { min: 0, max: 50, mode: "box" } } },
          );
        }
      }
      return items;
    }
    if (this.kind === "recordings") {
      return [
        { name: "title", selector: { text: {} } },
        { name: "players", selector: { entity: { multiple: true, filter: { domain: "media_player" } } } },
        {
          name: "group_by",
          selector: select([
            ["rule", t(hass, "e_group_rule")],
            ["title", t(hass, "e_group_title")],
          ]),
        },
        { name: "show_scheduled", selector: { boolean: {} } },
        { name: "show_failed", selector: { boolean: {} } },
        { name: "height", selector: { number: { min: 0, max: 2000, step: 10, mode: "box" } } },
      ];
    }
    if (this.kind === "next") {
      return [
        ...common,
        { name: "times", selector: { text: {} } },
        { name: "max_items", selector: { number: { min: 1, max: 50, mode: "box" } } },
      ];
    }
    return [
      ...common,
      { name: "show_preview", selector: { boolean: {} } },
      { name: "days", selector: { number: { min: 1, max: 14, mode: "box" } } },
      { name: "hour_width", selector: { number: { min: 120, max: 600, step: 10, mode: "box" } } },
      { name: "row_height", selector: { number: { min: 40, max: 100, mode: "box" } } },
      { name: "height", selector: { number: { min: 0, max: 2000, step: 10, mode: "box" } } },
    ];
  }

  private formData(): Config {
    const c = this.config;
    return {
      ...c,
      mode: c.mode ?? "channels",
      tap_action: c.tap_action ?? "details",
      show_progress: c.show_progress ?? true,
      show_next: c.show_next ?? true,
      show_preview: c.show_preview ?? true,
      show_scheduled: c.show_scheduled ?? true,
      show_failed: c.show_failed ?? true,
      group_by: c.group_by ?? "rule",
      players: c.players ?? [],
      times: (c.times ?? ["next", "20:15", "22:00"]).join(", "),
      twitch_show: c.twitch?.show ?? false,
      twitch_entities: c.twitch?.entities ?? [],
      twitch_todo: c.twitch?.todo ?? "",
      twitch_sort: c.twitch?.sort ?? "list",
      twitch_max: c.twitch?.max ?? 0,
    };
  }

  private label = (item: { name: string }): string => {
    const keys: Record<string, string> = {
      title: "e_title",
      mode: "e_mode",
      max_items: "e_max_items",
      show_progress: "e_show_progress",
      show_next: "e_show_next",
      hours_ahead: "e_hours_ahead",
      media_player: "e_media_player",
      tap_action: "e_tap_action",
      twitch_show: "e_twitch",
      twitch_entities: "e_twitch_entities",
      twitch_todo: "e_twitch_todo",
      twitch_sort: "e_twitch_sort",
      twitch_max: "e_twitch_max",
      times: "e_times",
      hour_width: "e_hour_width",
      row_height: "e_row_height",
      height: "e_height",
      show_preview: "e_show_preview",
      days: "e_days",
      players: "e_players",
      group_by: "e_group_by",
      show_scheduled: "e_show_scheduled",
      show_failed: "e_show_failed",
    };
    return t(this.hass, (keys[item.name] ?? item.name) as any);
  };

  private changed(ev: CustomEvent): void {
    const value = ev.detail.value as Config;
    const out: Config = { type: this.config.type };
    if (this.config.channels?.length) out.channels = this.config.channels;
    for (const [key, raw] of Object.entries(value)) {
      if (key.startsWith("twitch_") || key === "type" || key === "channels" || key === "twitch") continue;
      if (raw === "" || raw === undefined || raw === null) continue;
      if (Array.isArray(raw) && !raw.length) continue;
      if (key === "times") {
        out.times = String(raw)
          .split(/[,\s]+/)
          .map((v) => v.trim())
          .filter(Boolean);
        continue;
      }
      out[key] = raw;
    }
    if (this.kind === "now" && value.mode === "for_you") {
      const twitch: Config = { show: !!value.twitch_show };
      if (value.twitch_entities?.length) twitch.entities = value.twitch_entities;
      if (value.twitch_todo) twitch.todo = value.twitch_todo;
      if (value.twitch_sort && value.twitch_sort !== "list") twitch.sort = value.twitch_sort;
      if (value.twitch_max) twitch.max = Number(value.twitch_max);
      out.twitch = twitch;
    }
    this.fire(out);
  }

  private fire(config: Config): void {
    this.config = config;
    this.dispatchEvent(
      new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }),
    );
  }

  private setChannels(channels: string[]): void {
    const config = { ...this.config };
    if (channels.length) config.channels = channels;
    else delete config.channels;
    this.fire(config);
  }

  private move(index: number, delta: number): void {
    const list = [...(this.config.channels ?? [])];
    const target = index + delta;
    if (target < 0 || target >= list.length) return;
    [list[index], list[target]] = [list[target], list[index]];
    this.setChannels(list);
  }

  protected render() {
    if (!this.hass) return nothing;
    const selected: string[] = this.config.channels ?? [];
    const byKey = new Map(this.allChannels.map((c) => [c.key, c]));
    const others = this.allChannels.filter((c) => !selected.includes(c.key));
    return html`
      ${this.ready
        ? html`<ha-form
            .hass=${this.hass}
            .data=${this.formData()}
            .schema=${this.schema()}
            .computeLabel=${this.label}
            @value-changed=${this.changed}
          ></ha-form>`
        : nothing}
      ${this.kind === "recordings" ? nothing : this.renderChannels(selected, byKey, others)}
    `;
  }

  private renderChannels(selected: string[], byKey: Map<string, Channel>, others: Channel[]) {
    if (!this.hass) return nothing;
    return html`
      <div class="channels">
        <div class="label">${t(this.hass, "e_channels")}</div>
        ${selected.map(
          (key, index) => html`<div class="sel">
            <span class="name">${byKey.get(key)?.name ?? key}</span>
            <button @click=${() => this.move(index, -1)} ?disabled=${index === 0}>${icon(ICONS.arrowUp, "i")}</button>
            <button @click=${() => this.move(index, 1)} ?disabled=${index === selected.length - 1}>
              ${icon(ICONS.arrowDown, "i")}
            </button>
            <button @click=${() => this.setChannels(selected.filter((k) => k !== key))}>${icon(ICONS.close, "i")}</button>
          </div>`,
        )}
        <div class="pool">
          ${others.map(
            (c) => html`<button class="add" @click=${() => this.setChannels([...selected, c.key])}>+ ${c.name}</button>`,
          )}
        </div>
        ${selected.length
          ? html`<button class="link" @click=${() => this.setChannels([])}>${t(this.hass, "e_all")}</button>`
          : nothing}
      </div>
    `;
  }

  static styles = css`
    .channels {
      margin-top: 16px;
    }
    .label {
      font-weight: 500;
      margin-bottom: 6px;
    }
    .sel {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 2px 0;
    }
    .sel .name {
      flex: 1;
    }
    .sel button {
      border: none;
      background: none;
      color: var(--primary-text-color);
      cursor: pointer;
      padding: 4px;
    }
    .sel button:disabled {
      opacity: 0.3;
    }
    .i {
      width: 18px;
      height: 18px;
    }
    .pool {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 8px;
    }
    .add {
      font: inherit;
      font-size: 0.85rem;
      border: 1px solid var(--divider-color);
      background: none;
      color: var(--primary-text-color);
      border-radius: 14px;
      padding: 3px 10px;
      cursor: pointer;
    }
    .link {
      margin-top: 8px;
      border: none;
      background: none;
      color: var(--primary-color);
      cursor: pointer;
      padding: 0;
      font: inherit;
    }
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    "tv-planner-card-editor": TvPlannerCardEditor;
  }
}
