import { css } from "lit";

export const cardStyles = css`
  :host {
    --tvp-accent: var(--primary-color, #03a9f4);
    --tvp-fav: var(--tv-planner-favorite-color, #ff5c7a);
    --tvp-rec: var(--tv-planner-recording-color, #f44336);
    --tvp-series: var(--tv-planner-series-color, #ff9800);
    --tvp-reminder: var(--tv-planner-reminder-color, #ffd54f);
    --tvp-now: var(--tv-planner-now-color, #ff5252);
    --tvp-twitch: #9146ff;
    --tvp-muted: var(--secondary-text-color, #9a9ca3);
    --tvp-line: var(--divider-color, rgba(255, 255, 255, 0.08));
    --tvp-surface: color-mix(in srgb, var(--primary-text-color, #fff) 5%, transparent);
    --tvp-surface-2: color-mix(in srgb, var(--primary-text-color, #fff) 9%, transparent);
    display: block;
  }
  ha-card {
    overflow: hidden;
    height: 100%;
    display: flex;
    flex-direction: column;
  }
  .header {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 14px 16px 6px;
  }
  .header .title {
    font-size: 1.15rem;
    font-weight: 600;
    flex: 1;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .header .clock {
    color: var(--tvp-muted);
    font-variant-numeric: tabular-nums;
  }
  .message {
    padding: 16px;
    color: var(--tvp-muted);
  }
  .badge {
    flex: none;
    width: 64px;
    height: 36px;
    border-radius: 8px;
    background: var(--tvp-surface);
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.02em;
    color: var(--primary-text-color);
    text-align: center;
    line-height: 1.05;
    padding: 2px 4px;
    box-sizing: border-box;
  }
  .badge img {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
  }
  .flags {
    display: inline-flex;
    gap: 4px;
    align-items: center;
    vertical-align: middle;
  }
  .flag {
    width: 14px;
    height: 14px;
    flex: none;
  }
  .flag.fav {
    color: var(--tvp-fav);
  }
  .flag.rec {
    color: var(--tvp-rec);
  }
  .flag.scheduled {
    color: var(--tvp-series);
  }
  .flag.series {
    color: var(--tvp-series);
  }
  .flag.rem {
    color: var(--tvp-reminder);
  }
  .rec-dot {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: var(--tvp-rec);
    display: inline-block;
    box-shadow: 0 0 0 2px color-mix(in srgb, var(--tvp-rec) 30%, transparent);
  }
  .rec-dot.scheduled {
    background: transparent;
    border: 2px solid var(--tvp-series);
    box-shadow: none;
    width: 6px;
    height: 6px;
  }
  .progress {
    height: 4px;
    border-radius: 2px;
    background: var(--tvp-surface-2);
    overflow: hidden;
  }
  .progress > div {
    height: 100%;
    background: var(--tvp-accent);
    border-radius: 2px;
  }
  .muted {
    color: var(--tvp-muted);
  }
  .ellipsis {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  button.chip {
    font: inherit;
    font-size: 0.85rem;
    color: var(--primary-text-color);
    background: var(--tvp-surface);
    border: 1px solid transparent;
    border-radius: 16px;
    padding: 5px 12px;
    cursor: pointer;
    white-space: nowrap;
  }
  button.chip:hover {
    background: var(--tvp-surface-2);
  }
  button.chip[aria-pressed="true"] {
    background: color-mix(in srgb, var(--tvp-accent) 22%, transparent);
    border-color: color-mix(in srgb, var(--tvp-accent) 60%, transparent);
  }
  .clickable {
    cursor: pointer;
  }
`;
