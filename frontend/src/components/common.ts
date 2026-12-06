import { html, nothing, type TemplateResult } from "lit";

import type { Channel, Flags } from "../types";
import { ICONS, icon } from "./icons";

function initials(name: string): string {
  return name.length <= 8 ? name : name.replace(/\s+(HD|SD|UHD)$/i, "").slice(0, 10);
}

export function channelBadge(channel: Channel | undefined): TemplateResult {
  if (!channel) return html`<div class="badge"></div>`;
  if (channel.logo) {
    return html`<div class="badge" title=${channel.name}>
      <img
        src=${channel.logo}
        alt=${channel.name}
        loading="lazy"
        referrerpolicy="no-referrer"
        @error=${(ev: Event) => {
          const img = ev.target as HTMLImageElement;
          const parent = img.parentElement;
          if (parent) parent.textContent = initials(channel.name);
        }}
      />
    </div>`;
  }
  return html`<div class="badge" title=${channel.name}>${initials(channel.name)}</div>`;
}

export function flagIcons(flags: Flags | undefined): TemplateResult | typeof nothing {
  if (!flags) return nothing;
  const items: TemplateResult[] = [];
  if (flags.rec === "recording") items.push(html`<span class="rec-dot" title="REC"></span>`);
  else if (flags.rec === "scheduled" || flags.once)
    items.push(html`<span class="rec-dot scheduled"></span>`);
  if (flags.series && !flags.rec) items.push(icon(ICONS.series, "flag series"));
  if (flags.fav) items.push(icon(ICONS.heart, "flag fav"));
  if (flags.rem) items.push(icon(ICONS.bell, "flag rem"));
  return items.length ? html`<span class="flags">${items}</span>` : nothing;
}
