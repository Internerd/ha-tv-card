import "./cards/now-card";
import "./cards/next-card";
import "./cards/epg-card";
import "./components/details";

declare global {
  interface Window {
    customCards?: { type: string; name: string; description: string; preview?: boolean }[];
  }
}

window.customCards = window.customCards || [];
window.customCards.push(
  {
    type: "tv-planner-now-card",
    name: "TV Planner: On now",
    description: "What is on now on your channels, or only your favorites and live Twitch streamers.",
    preview: false,
  },
  {
    type: "tv-planner-next-card",
    name: "TV Planner: Up next",
    description: "What comes next, at 20:15 or at any other time.",
    preview: false,
  },
  {
    type: "tv-planner-epg-card",
    name: "TV Planner: Guide",
    description: "Programme guide grid with a line for the current time.",
    preview: false,
  },
);

console.info("%c TV PLANNER %c cards loaded", "background:#03a9f4;color:#fff;border-radius:3px;padding:1px 4px", "");
