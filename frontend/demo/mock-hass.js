// Mock Home Assistant object for developing the cards without a server.
const CHANNELS = [
  ["daserste", "Das Erste", "1"], ["zdf", "ZDF", "2"], ["rtl", "RTL", "3"], ["sat1", "SAT.1", "4"],
  ["prosieben", "ProSieben", "5"], ["vox", "VOX", "6"], ["kabeleins", "kabel eins", "7"],
  ["rtlzwei", "RTLZWEI", "8"], ["3sat", "3sat", "9"], ["arte", "arte", "10"],
  ["zdfneo", "ZDFneo", "11"], ["one", "ONE", "12"],
];
const SHOWS = [
  ["Tagesschau", 15, "Nachrichten"], ["Tatort", 90, "Krimi"], ["Wetter", 5, "Info"],
  ["Die Sendung mit der Maus", 30, "Kinder"], ["Quizabend", 60, "Show"], ["Dokumentation: Die Alpen", 45, "Doku"],
  ["Spielfilm: Der lange Weg", 105, "Film"], ["Magazin am Abend", 30, "Magazin"], ["Serie: Hafenwache", 50, "Serie"],
  ["Sport aktuell", 25, "Sport"], ["Nachtcafé", 75, "Talk"], ["Kochduell", 40, "Show"], ["Krimi am Mittwoch", 60, "Krimi"],
];

function seeded(i) { const x = Math.sin(i * 9301 + 49297) * 233280; return x - Math.floor(x); }

export function createMockHass() {
  const now = Math.floor(Date.now() / 1000);
  const start = now - (now % 1800) - 6 * 3600;
  const programmes = {};
  const rules = new Map();
  CHANNELS.forEach(([key], ci) => {
    let t = start - Math.floor(seeded(ci) * 3) * 600;
    const list = [];
    let n = 0;
    while (t < now + 36 * 3600) {
      const [title, dur, cat] = SHOWS[Math.floor(seeded(ci * 100 + n) * SHOWS.length)];
      const length = Math.max(5, Math.round(dur * (0.8 + seeded(ci * 7 + n) * 0.5) / 5) * 5) * 60;
      list.push({ id: `${key}:${t}`, s: t, e: t + length, t: title, st: n % 3 === 0 ? `Folge ${n + 1}` : undefined, c: [cat] });
      t += length; n++;
    }
    programmes[key] = list;
  });
  // A few flags for the screenshot.
  const flag = (key, idx, f) => { const p = programmes[key].find((x) => x.e > now + idx * 3600); if (p) p.f = { ...(p.f || {}), ...f }; return p; };
  const fav = flag("daserste", 0, { fav: "r1" }); if (fav) fav.t = "Tatort";
  flag("zdf", 2, { rec: "scheduled", series: "r2" });
  flag("arte", 1, { fav: "r3", rem: "r4" });
  flag("prosieben", 0, { rec: "recording", once: "r5", dvr: "d1" });

  const listeners = new Set();
  const states = {
    "sensor.streamer_one": { entity_id: "sensor.streamer_one", state: "streaming", attributes: { friendly_name: "StreamerOne", game: "Just Chatting", title: "Gemütlicher Abend mit Zuschauerfragen", started_at: new Date((now - 4300) * 1000).toISOString(), viewers: 1240, followers: 50000, channel_picture: "" } },
    "sensor.retro_runs": { entity_id: "sensor.retro_runs", state: "streaming", attributes: { friendly_name: "RetroRuns", game: "Speedrun Klassiker", title: "Weltrekordversuche bis Mitternacht", started_at: new Date((now - 1500) * 1000).toISOString(), viewers: 380, followers: 9000, channel_picture: "" } },
    "sensor.offline_streamer": { entity_id: "sensor.offline_streamer", state: "offline", attributes: { friendly_name: "OfflineStreamer", followers: 100, channel_picture: "" } },
    "media_player.tv": { entity_id: "media_player.tv", state: "on", attributes: { friendly_name: "Fernseher" } },
  };
  const entities = { "sensor.streamer_one": { entity_id: "sensor.streamer_one", platform: "twitch" }, "sensor.retro_runs": { entity_id: "sensor.retro_runs", platform: "twitch" }, "sensor.offline_streamer": { entity_id: "sensor.offline_streamer", platform: "twitch" } };

  const find = (id) => { const [key] = id.split(":"); return [key, programmes[key]?.find((p) => p.id === id)]; };
  const hass = {
    states, entities, language: "de",
    locale: { language: "de", time_zone: "local", time_format: "24" },
    config: { time_zone: Intl.DateTimeFormat().resolvedOptions().timeZone },
    user: { is_admin: true },
    connection: {
      async subscribeMessage(cb) { listeners.add(cb); return async () => listeners.delete(cb); },
    },
    async callService(domain, service, data) { console.log("service", domain, service, data); },
    async callWS(msg) {
      switch (msg.type) {
        case "tv_planner/info":
          return { version: "dev", channels: CHANNELS.map(([key, name, number]) => ({ key, name, number, logo: null })), dvr: true, reminder_lead: 5, can_edit: true, days_ahead: 7 };
        case "tv_planner/programmes": {
          const out = {};
          for (const [key, list] of Object.entries(programmes)) out[key] = list.filter((p) => p.e > msg.start && p.s < msg.end);
          return { channels: out, now };
        }
        case "tv_planner/programme": {
          const [key, p] = find(msg.programme_id);
          const c = CHANNELS.find((x) => x[0] === key);
          return { ...p, d: "Kommissarin Weber ermittelt in einem rätselhaften Fall am Hafen. Eine Spur führt zu einem alten Bekannten, der mehr weiß, als er zugibt.", channel: { key, name: c[1], number: c[2], logo: null }, can_record: true };
        }
        case "tv_planner/search": {
          const q = msg.query.toLowerCase();
          const out = [];
          for (const [key, list] of Object.entries(programmes)) for (const p of list) if (p.s > now && p.t.toLowerCase().includes(q)) out.push({ ...p, ch: key });
          return out.sort((a, b) => a.s - b.s).slice(0, 30);
        }
        case "tv_planner/rule/add": {
          const [, p] = find(msg.programme_id);
          const key = { favorite: "fav", series: "series", once: "once", reminder: "rem" }[msg.rule_type];
          p.f = { ...(p.f || {}), [key]: "x" + Math.random() };
          listeners.forEach((cb) => cb({ what: ["rules"] }));
          return { id: "x" };
        }
        case "tv_planner/rule/remove": {
          for (const list of Object.values(programmes)) for (const p of list) if (p.f) for (const k of Object.keys(p.f)) if (p.f[k] === msg.rule_id) delete p.f[k];
          listeners.forEach((cb) => cb({ what: ["rules"] }));
          return null;
        }
        case "todo/item/list":
          return { items: [{ summary: "RetroRuns", status: "needs_action" }, { summary: "StreamerOne", status: "needs_action" }] };
        default:
          throw new Error("unknown " + msg.type);
      }
    },
  };
  return hass;
}
