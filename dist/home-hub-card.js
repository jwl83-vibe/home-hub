/* Home hub card. Built from src/ by `npm run build`: don't edit this file. */

// src/lib/font.js
if (!window.__homeHubFont) {
  window.__homeHubFont = true;
  const inter = new FontFace("Inter", `url(${new URL("InterVariable.woff2", import.meta.url)})`, {
    weight: "100 900",
    display: "swap"
  });
  document.fonts.add(inter);
  inter.load().catch(() => {
  });
}

// src/lib/bus.js
var bus = { fns: /* @__PURE__ */ new Set(), on(f) {
  this.fns.add(f);
}, off(f) {
  this.fns.delete(f);
}, emit() {
  this.fns.forEach((f) => f());
} };

// src/lib/format.js
var formatters = /* @__PURE__ */ new Map();
var formatter = (locale, options) => {
  const key = `${locale} ${JSON.stringify(options)}`;
  if (!formatters.has(key)) formatters.set(key, new Intl.DateTimeFormat(locale, options));
  return formatters.get(key);
};
var dateText = (date, locale, options) => formatter(locale, options).format(date);
var dateParts = (date, locale, options) => Object.fromEntries(formatter(locale, options).formatToParts(date).map((p) => [p.type, p.value]));
var num = (v) => Number(v).toFixed(1);
var temp = (v) => v == null ? "" : `${Math.round(v)}°`;
var mm = (v) => v > 0 ? `<span class="mm">${num(v)} mm</span>` : `<span class="mm none">0 mm</span>`;
var timeOf = (iso, hass) => dateText(new Date(iso), "en-GB", { hour: "2-digit", minute: "2-digit", timeZone: hass.config.time_zone });
var dayOf = (iso, hass) => dateText(new Date(iso), "en-GB", { weekday: "short", timeZone: hass.config.time_zone });
var whenOf = (date, hass) => {
  const tz = hass.config.time_zone;
  const key = (d) => dayKey(d, tz);
  const time = timeOf(date, hass);
  const now = /* @__PURE__ */ new Date();
  if (key(date) === key(now)) return `Today ${time}`;
  if (now - date < 6 * 864e5) return `${dayOf(date, hass)} ${time}`;
  return dateText(date, "en-GB", { day: "numeric", month: "short", timeZone: tz });
};
var ordinal = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
var clockOf = (date, tz) => {
  const parts = dateParts(date, "en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: tz });
  return {
    time: dateText(date, "en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23", timeZone: tz }),
    date: `${ordinal(Number(parts.day))} ${parts.month} ${parts.year}`
  };
};
var dateOf = (s) => {
  if (s?.attributes.timestamp) return new Date(s.attributes.timestamp * 1e3);
  const d = new Date(s?.state);
  return s && !isNaN(d) ? d : null;
};
var shown = (s, hass) => {
  if (!s || ["unknown", "unavailable"].includes(s.state)) return "–";
  const unit = s.attributes.unit_of_measurement;
  if (s.state !== "" && Number.isFinite(Number(s.state)) && unit) return `${Number(Number(s.state).toFixed(1))} ${unit}`;
  return hass.formatEntityState ? hass.formatEntityState(s) : s.state;
};
var dayKey = (date, tz) => dateText(date, "en-CA", { timeZone: tz });
var addDays = (key, n) => {
  const d = /* @__PURE__ */ new Date(`${key}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
var shortDate = (key) => dateText(/* @__PURE__ */ new Date(`${key}T12:00:00Z`), "en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

// src/lib/styles.js
var STYLES = `
  :host {
    /* cqw: the card's own width, which Home Assistant's sidebar can make less than the window's */
    container-type: inline-size;
    --u: calc(min(100cqw, 100vh, 720px) / 720); /* the short side sets the scale */
    --bg: #16181d;
    --text: #ffffff;
    --text-2: rgba(255,255,255,0.72);
    --card: rgba(255,255,255,0.08);
    --divider: rgba(255,255,255,0.08);
    --green: #6fe3a0;
    --red: #ff9b9b;
    --amber: #ffc56b;
    display: block;
    background: var(--bg);
  }
  * { box-sizing: border-box; }
  /* The frame fills the visible space below the card's top (the element sets its
   * height; 100dvh until then). The screen scrolls inside it, under the tab bar,
   * which stays pinned to the frame's bottom. */
  .frame {
    --bar-space: calc(170 * var(--u) + env(safe-area-inset-bottom, 0px)); /* tab bar + gap */
    position: relative; overflow: hidden;
    width: calc(720 * var(--u)); height: 100vh; height: 100dvh; margin: 0 auto;
    background: var(--bg); color: var(--text);
    font-family: Inter, system-ui, sans-serif;
    line-height: normal; /* Home Assistant's page sets a taller one, which inherits into the card */
    -webkit-font-smoothing: antialiased;
  }
  .screen {
    height: 100%; overflow-x: hidden; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: none;
    padding: calc(40 * var(--u)) calc(40 * var(--u)) var(--bar-space); /* top matches the sides */
    display: flex; flex-direction: column; gap: calc(28 * var(--u));
  }
  .screen::-webkit-scrollbar { display: none; }
  .screen > * { flex-shrink: 0; } /* overflow scrolls rather than squashing blocks */
  /* Background behind and below the floating tab bar, so scrolled content doesn't
   * show through the gap beneath it */
  .bar {
    position: absolute; left: 0; right: 0; bottom: 0;
    height: calc(140 * var(--u) + env(safe-area-inset-bottom, 0px)); background: var(--bg);
  }
  .bar:empty { display: none; }
  .bar::before { /* content fades out as it scrolls under the bar */
    content: ""; position: absolute; left: 0; right: 0; bottom: 100%; height: calc(20 * var(--u));
    background: linear-gradient(to bottom, transparent, var(--bg)); pointer-events: none;
  }
  .icon { width: 100%; height: 100%; display: block; }

  /* Header */
  .header { display: flex; align-items: center; justify-content: space-between; gap: calc(16 * var(--u)); }
  .header h1 { margin: 0; font-size: calc(72 * var(--u)); font-weight: 800; letter-spacing: calc(-1.5 * var(--u)); }
  .clock { display: flex; flex-direction: column; align-items: flex-end; line-height: 1.15; }
  .clock .time { font-size: calc(32 * var(--u)); font-weight: 700; font-variant-numeric: tabular-nums; }
  .clock .date { font-size: calc(24 * var(--u)); font-weight: 600; color: var(--text-2); }
  /* Clock (night): large and dim on black; the whole screen is a link to Home */
  .frame:has(.clock.big) { --bg: #000; --bar-space: calc(40 * var(--u)); }
  .clock.big { flex: 1; align-items: center; justify-content: center; color: rgba(255,255,255,0.5); text-decoration: none; }
  .clock.big .time { font-size: calc(180 * var(--u)); font-weight: 600; }
  .clock.big .date { font-size: calc(40 * var(--u)); color: inherit; }

  /* Banner */
  .banner {
    display: flex; align-items: center; gap: calc(16 * var(--u));
    padding: calc(22 * var(--u)) calc(24 * var(--u)); border-radius: calc(28 * var(--u));
  }
  .banner .dot {
    flex: none; width: calc(48 * var(--u)); height: calc(48 * var(--u)); border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
  }
  .banner .dot .icon { width: calc(26 * var(--u)); height: calc(26 * var(--u)); stroke-width: 2.6; }
  .banner .text {
    font-size: calc(28 * var(--u)); font-weight: 700;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .banner.green   { background: rgba(111,227,160,0.16); }
  .banner.green .dot { background: #6fe3a0; color: #10301f; }
  .banner.green .text { color: #c4f5d8; }
  .banner.red     { background: rgba(255,107,107,0.18); }
  .banner.red .dot { background: #ff7b7b; color: #3a0d0d; }
  .banner.red .text { color: #ffc9c9; }
  .banner.blue    { background: rgba(100,170,255,0.18); }
  .banner.blue .dot { background: #7db8ff; color: #0b2440; }
  .banner.blue .text { color: #d4e7ff; }
  .banner.amber   { background: rgba(255,184,77,0.18); }
  .banner.amber .dot { background: #ffb84d; color: #3a2400; }
  .banner.amber .text { color: #ffe0b3; }
  .banner.neutral { background: rgba(255,255,255,0.10); }
  .banner.neutral .dot { background: rgba(255,255,255,0.24); color: var(--text); }
  .banner.neutral .text { color: var(--text-2); }

  /* Section with a list card */
  .section { display: flex; flex-direction: column; gap: calc(16 * var(--u)); min-height: 0; }
  .section h2 { margin: 0; font-size: calc(32 * var(--u)); font-weight: 700; }
  .list { border-radius: calc(28 * var(--u)); background: var(--card); overflow: hidden; }
  .list .row { padding: calc(20 * var(--u)) calc(22 * var(--u)); border-bottom: 1px solid var(--divider); }
  .list .row:last-child { border-bottom: none; }

  /* Departures: five rows show (and the top of the sixth, faded); the rest scroll */
  .list.deps { max-height: calc(403 * var(--u)); overflow-y: auto; scrollbar-width: none; position: relative; }
  .list.deps::-webkit-scrollbar { display: none; }
  .list.deps.more { -webkit-mask-image: linear-gradient(#000 calc(100% - 28 * var(--u)), transparent); mask-image: linear-gradient(#000 calc(100% - 28 * var(--u)), transparent); }
  .list.deps .row { padding-block: 0; min-height: calc(75 * var(--u)); box-sizing: border-box; display: flex; flex-direction: column; justify-content: center; }
  .list.deps .dep { min-height: calc(74 * var(--u)); }
  .list.deps .dep-more { padding: 0 0 calc(18 * var(--u)); }

  /* Departure row */
  .dep {
    display: grid; align-items: center; gap: calc(12 * var(--u));
    grid-template-columns: calc(92 * var(--u)) minmax(0, 1fr) calc(54 * var(--u)) calc(126 * var(--u)) calc(20 * var(--u));
  }
  /* A departure with more to show is a button (› at the end); tapped, it shows its details below */
  button.dep { border: 0; margin: 0; padding: 0; width: 100%; background: none; color: inherit; font: inherit; text-align: left;
    cursor: pointer; -webkit-tap-highlight-color: transparent; }
  .dep > .icon { width: calc(20 * var(--u)); height: calc(20 * var(--u)); color: var(--text-2); transition: transform 0.15s; }
  .dep.open > .icon { transform: rotate(90deg); }
  .dep-more { padding-top: calc(10 * var(--u)); display: flex; flex-direction: column; gap: calc(4 * var(--u));
    font-size: calc(24 * var(--u)); font-weight: 600; color: var(--text-2); }
  .dep-more .reason { color: var(--text); }
  /* Station messages: one line under the station heading; tapped, every message in full */
  button.msgline { all: unset; box-sizing: border-box; cursor: pointer; -webkit-tap-highlight-color: transparent; width: 100%;
    display: flex; align-items: flex-start; gap: calc(12 * var(--u)); padding: calc(14 * var(--u)) calc(20 * var(--u));
    border-radius: calc(20 * var(--u)); background: rgba(255,255,255,0.08); font-size: calc(24 * var(--u)); font-weight: 600; }
  .msgline > .icon { flex: none; width: calc(28 * var(--u)); height: calc(28 * var(--u)); color: #7db8ff; }
  .msgline .text { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: calc(8 * var(--u)); }
  .msgline:not(.open) .text span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .msgline:not(.open) .text span + span { display: none; }
  .dep .time { font-size: calc(32 * var(--u)); font-weight: 700; font-variant-numeric: tabular-nums; }
  .dep .time.cancelled { text-decoration: line-through; color: rgba(255,255,255,0.5); }
  .dep .dest {
    font-size: calc(26 * var(--u)); font-weight: 500;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .dep .plat {
    justify-self: center; font-size: calc(22 * var(--u)); font-weight: 700;
    padding: calc(4 * var(--u)) calc(14 * var(--u)); border-radius: calc(12 * var(--u));
    background: rgba(255,255,255,0.14);
  }
  .dep .status { justify-self: end; font-size: calc(25 * var(--u)); font-weight: 700; color: var(--red); }
  .dep .status.on_time { color: var(--green); }
  .dep .status.late { color: var(--amber); } /* 5-9 minutes; very_late and cancelled stay red */

  /* Weather */
  .wx { display: block; color: rgba(255,255,255,0.88); }
  .wx.wet { color: #7db8ff; }
  .now { display: flex; align-items: center; gap: calc(28 * var(--u)); }
  .now .wx { width: calc(110 * var(--u)); height: calc(110 * var(--u)); }
  .now .wx .icon { stroke-width: 1.8; }
  .now .readings { display: flex; flex-direction: column; gap: calc(6 * var(--u)); }
  .now .temp { font-size: calc(96 * var(--u)); font-weight: 800; letter-spacing: calc(-2 * var(--u)); line-height: 1; }
  .now .place { margin-left: auto; display: flex; align-items: center; gap: calc(12 * var(--u)); font-size: calc(28 * var(--u)); font-weight: 700; text-align: right; }
  .now .cond { font-size: calc(28 * var(--u)); font-weight: 600; color: var(--text-2); }
  .card { border-radius: calc(28 * var(--u)); background: var(--card); padding: calc(24 * var(--u)) calc(12 * var(--u)); }
  /* Hours scroll sideways, five at a time */
  .hours {
    display: grid; grid-auto-flow: column; grid-auto-columns: calc((100% - 4 * 4 * var(--u)) / 5); gap: calc(4 * var(--u));
    overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; overscroll-behavior-x: contain;
  }
  .hours::-webkit-scrollbar { display: none; }
  .hour { scroll-snap-align: start; }
  /* A heading with a button: the same height as a plain heading (the button reaches into the gaps) */
  .sechead { display: flex; align-items: center; justify-content: space-between; gap: calc(12 * var(--u)); min-height: calc(39 * var(--u)); }
  .sechead > button { margin-block: calc(-6 * var(--u)); } /* a 50-tall button takes 38, so it never adds height; a long title can still wrap */
  .sechead .round, .now .round { flex: none; width: calc(50 * var(--u)); height: calc(50 * var(--u)); }
  .sechead .round .icon, .now .round .icon { width: calc(26 * var(--u)); height: calc(26 * var(--u)); }
  .sechead .chip { height: calc(50 * var(--u)); }
  .sechead h2 { margin: 0; font-size: calc(32 * var(--u)); font-weight: 700; }
  .list.days .row:has(.day.selected) { background: rgba(100,170,255,0.14); }
  button.day { border: 0; margin: 0; background: none; color: inherit; font: inherit; text-align: left; width: 100%;
    cursor: pointer; -webkit-tap-highlight-color: transparent; padding: 0; }
  .day > .icon { width: calc(26 * var(--u)); height: calc(26 * var(--u)); color: var(--text-2); }
  .day.selected .name { color: #b5d6ff; }
  .hour { display: flex; flex-direction: column; align-items: center; gap: calc(10 * var(--u)); }
  .hour .t { font-size: calc(22 * var(--u)); font-weight: 600; color: var(--text-2); }
  .hour .wx { width: calc(40 * var(--u)); height: calc(40 * var(--u)); }
  .hour .temp { font-size: calc(30 * var(--u)); font-weight: 700; }
  .mm { font-size: calc(22 * var(--u)); font-weight: 700; color: #b5d6ff; }
  .mm.none { visibility: hidden; }
  .list.days .row { padding: calc(14 * var(--u)) calc(24 * var(--u)); }
  .day {
    display: grid; align-items: center; gap: calc(14 * var(--u));
    grid-template-columns: calc(80 * var(--u)) calc(48 * var(--u)) minmax(0, 1fr) calc(150 * var(--u)) calc(26 * var(--u));
  }
  .day .name { font-size: calc(28 * var(--u)); font-weight: 700; }
  .day .wx { width: calc(36 * var(--u)); height: calc(36 * var(--u)); }
  .day .mm { font-size: calc(25 * var(--u)); }
  /* High and low in right-aligned columns; the low's is two digits wide, so the highs line up */
  .day .temps { justify-self: end; display: grid; grid-template-columns: auto 2.3em; column-gap: 0.45em; justify-items: end;
    font-size: calc(28 * var(--u)); font-weight: 700; font-variant-numeric: tabular-nums; }
  .day .low { font-weight: 500; color: rgba(255,255,255,0.6); }

  /* Tiles */
  .grid { display: grid; gap: calc(16 * var(--u)); }
  .tile {
    all: unset; box-sizing: border-box; height: calc(180 * var(--u));
    padding: calc(22 * var(--u)) calc(24 * var(--u)); border-radius: calc(28 * var(--u));
    background: rgba(255,255,255,0.10); color: var(--text);
    display: flex; flex-direction: column; justify-content: space-between; min-width: 0;
    -webkit-tap-highlight-color: transparent;
  }
  button.tile { cursor: pointer; }
  .tile .ic {
    width: calc(56 * var(--u)); height: calc(56 * var(--u)); border-radius: 50%;
    background: rgba(255,255,255,0.14); display: flex; align-items: center; justify-content: center;
  }
  .tile .ic .icon { width: calc(30 * var(--u)); height: calc(30 * var(--u)); }
  .tile .words { display: flex; flex-direction: column; gap: calc(2 * var(--u)); min-width: 0; }
  .tile .name, .tile .status { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .tile .name { font-size: calc(28 * var(--u)); font-weight: 700; }
  .tile .status { font-size: calc(25 * var(--u)); font-weight: 600; color: var(--text-2); }
  .tile.on { background: #f5f5f7; color: #1d1d1f; }
  .tile.on .ic { background: rgba(0,0,0,0.08); }
  .tile.on .status { color: rgba(29,29,31,0.7); }
  .tile.blue { background: rgba(100,170,255,0.22); }
  .tile.blue .status { color: #b5d6ff; font-weight: 700; }
  .tile.red { background: rgba(255,107,107,0.24); }
  .tile.red .status { color: #ffb3b3; font-weight: 700; }
  .tile.amber { background: rgba(255,184,77,0.22); }
  .tile.amber .status { color: #ffd699; font-weight: 700; }
  a.tile { cursor: pointer; }
  .tile.unavailable { opacity: 0.5; }
  /* A command waiting for its device: a spinner in the tile's or card's top-right corner */
  .tile, .zonecard { position: relative; }
  .tile > .busy, .zonecard > .busy {
    position: absolute; top: calc(14 * var(--u)); right: calc(14 * var(--u));
    width: calc(24 * var(--u)); height: calc(24 * var(--u)); box-sizing: border-box;
    border: calc(3 * var(--u)) solid currentColor; border-right-color: transparent; border-radius: 50%;
    opacity: 0.7; animation: busy 0.9s linear infinite;
  }
  .zonecard > .busy { top: calc(24 * var(--u)); right: calc(24 * var(--u)); }
  @keyframes busy { to { transform: rotate(360deg); } }
  .stat {
    box-sizing: border-box; height: calc(170 * var(--u)); padding: calc(24 * var(--u));
    border-radius: calc(28 * var(--u)); background: rgba(255,255,255,0.10);
    display: flex; flex-direction: column; justify-content: space-between; min-width: 0;
  }
  .stat .label {
    display: flex; align-items: center; gap: calc(12 * var(--u));
    font-size: calc(25 * var(--u)); font-weight: 600; color: var(--text-2); white-space: nowrap;
  }
  .stat .label .icon { flex: none; width: calc(30 * var(--u)); height: calc(30 * var(--u)); }
  .stat .value { font-size: calc(40 * var(--u)); font-weight: 700; white-space: nowrap; }

  /* Camera (the live stream is mounted into the slot once and kept) */
  .camera-slot {
    width: 100%; aspect-ratio: 4 / 3; border-radius: calc(28 * var(--u)); overflow: hidden;
    background: #2a2e37; --ha-card-border-radius: 0; --ha-card-border-width: 0;
  }

  /* Entrance recordings: a clip plays in the camera's place; Recent lists ring and person clips */
  button.stat { border: 0; margin: 0; color: inherit; font: inherit; text-align: left; cursor: pointer;
    -webkit-tap-highlight-color: transparent; display: block; width: 100%; }
  .player { position: relative; width: 100%; aspect-ratio: 4 / 3; border-radius: calc(28 * var(--u)); overflow: hidden; background: #000; }
  .player video { width: 100%; height: 100%; object-fit: contain; display: block; }
  .player .clipinfo { position: absolute; top: calc(16 * var(--u)); left: calc(16 * var(--u)); right: calc(16 * var(--u));
    display: flex; align-items: center; justify-content: space-between; gap: calc(12 * var(--u)); pointer-events: none; }
  .player .clipinfo > * { pointer-events: auto; }
  .player .what { padding: calc(8 * var(--u)) calc(16 * var(--u)); border-radius: calc(20 * var(--u)); background: rgba(0,0,0,0.55);
    font-size: calc(24 * var(--u)); font-weight: 700; }
  .player .chip { background: rgba(0,0,0,0.55); }
  .clip { display: grid; align-items: center; gap: calc(16 * var(--u)); width: 100%;
    grid-template-columns: calc(36 * var(--u)) minmax(0, 1fr) auto calc(70 * var(--u)); }
  .clip > .icon { width: calc(32 * var(--u)); height: calc(32 * var(--u)); color: var(--text-2); }
  .clip.ring > .icon { color: #7db8ff; }
  .clip .kind { font-size: calc(28 * var(--u)); font-weight: 700; }
  .clip .at { font-size: calc(28 * var(--u)); font-weight: 600; font-variant-numeric: tabular-nums; }
  .clip .len { justify-self: end; font-size: calc(24 * var(--u)); font-weight: 600; color: var(--text-2); font-variant-numeric: tabular-nums; }
  button.clip { border: 0; margin: 0; padding: 0; background: none; color: inherit; font: inherit; text-align: left; cursor: pointer;
    -webkit-tap-highlight-color: transparent; }
  .list .row:has(.clip.selected) { background: rgba(100,170,255,0.14); }
  .note.small { font-size: calc(24 * var(--u)); }

  /* Entrance: countdown along the top edge while the doorbell has just rung */
  .countdown { position: absolute; top: 0; left: 0; right: 0; height: calc(8 * var(--u)); background: rgba(100,170,255,0.18); }
  .countdown span { display: block; height: 100%; background: #7db8ff; animation: countdown linear forwards; }
  @keyframes countdown { from { width: 100%; } to { width: 0; } }
  .stat.active { background: rgba(100,170,255,0.22); }
  .stat.active .label { color: #b5d6ff; }
  .stat.active .value { color: #d4e7ff; }

  /* Heating */
  /* Heating: the selected zone (temperature, mode, controls; 12-hour line behind) */
  .zonecard {
    position: relative; overflow: hidden; display: grid; grid-template-columns: minmax(0, 1fr) auto;
    /* rows line up across the columns: name | –, temperature | target, mode | boost */
    grid-template-areas: "name ." "temp step" "mode boost";
    align-items: center; column-gap: calc(20 * var(--u)); row-gap: calc(4 * var(--u));
    padding: calc(22 * var(--u)) calc(24 * var(--u)); border-radius: calc(28 * var(--u)); background: rgba(255,255,255,0.10);
  }
  .zonecard > :not(.trend, .busy) { position: relative; }
  .zonecard .trend { height: 100%; }
  .zonecard .label { grid-area: name; font-size: calc(28 * var(--u)); font-weight: 600; color: var(--text-2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .zonecard .big { grid-area: temp; font-size: calc(104 * var(--u)); font-weight: 800; letter-spacing: calc(-2 * var(--u)); line-height: 1; }
  .zonecard .modes { grid-area: mode; display: flex; align-items: center; flex-wrap: wrap; gap: calc(12 * var(--u)); min-height: calc(56 * var(--u)); }
  .zonecard .mode { font-size: calc(25 * var(--u)); font-weight: 700; color: var(--text-2); }
  .zonecard .mode.blue { color: #b5d6ff; }
  .zonecard .set { font-size: calc(28 * var(--u)); font-weight: 600; color: var(--text-2); }
  .zonecard .boost { grid-area: boost; justify-self: center; }
  .zonecard .stepper { grid-area: step; display: flex; align-items: center; gap: calc(10 * var(--u)); }
  .zonecard .target { display: flex; flex-direction: column; align-items: center; min-width: calc(116 * var(--u)); }
  .zonecard .target .v { font-size: calc(44 * var(--u)); font-weight: 800; font-variant-numeric: tabular-nums; line-height: 1.1; }
  .zonecard .target .k { font-size: calc(20 * var(--u)); font-weight: 600; color: var(--text-2); }
  .zonecard .target.pending .v { color: #b5d6ff; }
  .heat { color: #ffb84d; font-weight: 700; }

  /* Heating: the boiler, one slim row */
  .boilerbar {
    display: flex; align-items: center; gap: calc(16 * var(--u));
    padding: calc(16 * var(--u)) calc(24 * var(--u)); border-radius: calc(28 * var(--u)); background: rgba(255,255,255,0.10);
  }
  .boilerbar .flame {
    flex: none; width: calc(48 * var(--u)); height: calc(48 * var(--u)); border-radius: 50%;
    background: rgba(255,255,255,0.14); display: flex; align-items: center; justify-content: center;
  }
  .boilerbar .flame .icon { width: calc(26 * var(--u)); height: calc(26 * var(--u)); }
  .boilerbar .flame.on { background: #ffb84d; color: #3a2400; }
  .boilerbar .what { flex: 1; min-width: 0; display: flex; align-items: baseline; gap: calc(12 * var(--u)); white-space: nowrap; overflow: hidden; }
  .boilerbar .what b { font-size: calc(28 * var(--u)); font-weight: 700; }
  .boilerbar .sub { font-size: calc(24 * var(--u)); font-weight: 600; color: var(--text-2); white-space: nowrap; }
  .chip {
    all: unset; box-sizing: border-box; cursor: pointer; -webkit-tap-highlight-color: transparent;
    height: calc(60 * var(--u)); padding: 0 calc(22 * var(--u)); border-radius: calc(30 * var(--u));
    background: rgba(255,255,255,0.14); color: var(--text); font-size: calc(24 * var(--u)); font-weight: 700;
    display: inline-flex; align-items: center; gap: calc(8 * var(--u)); white-space: nowrap;
  }
  .chip .icon { width: calc(24 * var(--u)); height: calc(24 * var(--u)); }
  .chip.blue { background: rgba(100,170,255,0.30); color: #d4e7ff; }
  .list.rooms .row { padding: 0; }
  button.room { border: 0; margin: 0; background: none; color: inherit; font: inherit; text-align: left;
    box-sizing: border-box; width: 100%; cursor: pointer; -webkit-tap-highlight-color: transparent;
    padding: calc(13 * var(--u)) calc(24 * var(--u)); }
  .list.rooms .row:has(.room.selected) { background: rgba(100,170,255,0.14); }
  .room.selected .name { color: #b5d6ff; font-weight: 700; }
  .room {
    display: grid; align-items: center; gap: calc(12 * var(--u));
    grid-template-columns: minmax(0, 1fr) calc(32 * var(--u)) calc(100 * var(--u)) calc(160 * var(--u));
  }
  .room .name { font-size: calc(28 * var(--u)); font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .room .heat .icon { width: calc(28 * var(--u)); height: calc(28 * var(--u)); }
  .room .cur { justify-self: end; font-size: calc(30 * var(--u)); font-weight: 700; font-variant-numeric: tabular-nums; }
  .room .set { justify-self: end; font-size: calc(24 * var(--u)); font-weight: 600; color: var(--text-2); white-space: nowrap; }

  /* Energy */
  .fuel {
    display: flex; flex-direction: column; gap: calc(18 * var(--u));
    padding: calc(24 * var(--u)) calc(28 * var(--u)); border-radius: calc(28 * var(--u)); background: rgba(255,255,255,0.10);
  }
  .fuel .head { display: flex; align-items: center; gap: calc(14 * var(--u)); }
  .fuel .head .ic {
    width: calc(52 * var(--u)); height: calc(52 * var(--u)); border-radius: 50%;
    background: rgba(255,255,255,0.14); display: flex; align-items: center; justify-content: center;
  }
  .fuel .head .ic .icon { width: calc(28 * var(--u)); height: calc(28 * var(--u)); }
  .fuel .head h2 { margin: 0; font-size: calc(32 * var(--u)); font-weight: 700; }
  .fuel .head .note { margin-left: auto; font-size: calc(22 * var(--u)); font-weight: 600; color: var(--text-2); }
  .fuel .today { display: flex; align-items: baseline; gap: calc(16 * var(--u)); flex-wrap: wrap; }
  .fuel .today .big { font-size: calc(64 * var(--u)); font-weight: 800; letter-spacing: calc(-1 * var(--u)); }
  .fuel .today .avg { font-size: calc(25 * var(--u)); font-weight: 600; color: var(--text-2); }
  .fuel .periods { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: calc(12 * var(--u)); }
  .fuel .period { display: flex; flex-direction: column; gap: calc(4 * var(--u)); }
  .fuel .period .label { font-size: calc(22 * var(--u)); font-weight: 600; color: var(--text-2); }
  .fuel .period .value { font-size: calc(30 * var(--u)); font-weight: 700; font-variant-numeric: tabular-nums; }
  .fuel .empty { font-size: calc(28 * var(--u)); font-weight: 600; color: var(--text-2); }
  .fuel.nodata .head .ic, .fuel.nodata h2 { opacity: 0.6; }

  /* Trend graph drawn behind a card's lower part (see trend()) */
  .has-trend { position: relative; overflow: hidden; }
  .has-trend > :not(.trend) { position: relative; }
  .trend { position: absolute; left: 0; right: 0; bottom: 0; height: 62%; width: 100%; pointer-events: none; }
  .trend .t-bar { fill: rgba(255,255,255,0.07); }
  .trend .t-bar.last { fill: rgba(255,255,255,0.20); }
  .trend .t-area { fill: rgba(255,255,255,0.06); }
  .trend .t-line { fill: none; stroke: rgba(255,255,255,0.28); stroke-width: 2; vector-effect: non-scaling-stroke; }
  .trend.spark { height: 100%; }
  .trend.spark .t-line { stroke: rgba(255,255,255,0.16); }
  .trend.spark .t-area { fill: rgba(255,255,255,0.035); }
  .trend .t-ref { stroke: rgba(255,255,255,0.30); stroke-width: 1.5; stroke-dasharray: 4 4; vector-effect: non-scaling-stroke; }

  /* Washing */
  .progress { height: calc(16 * var(--u)); border-radius: calc(8 * var(--u)); background: rgba(255,255,255,0.14); overflow: hidden; }
  .progress span { display: block; height: 100%; border-radius: inherit; background: #7db8ff; }
  .cycle { display: flex; flex-direction: column; gap: calc(16 * var(--u)); padding: calc(24 * var(--u)) calc(28 * var(--u));
    border-radius: calc(28 * var(--u)); background: rgba(255,255,255,0.10); }
  .cycle .line { display: flex; justify-content: space-between; gap: calc(16 * var(--u)); font-size: calc(28 * var(--u)); font-weight: 700; }
  .cycle .line .pct { color: var(--text-2); font-variant-numeric: tabular-nums; }

  /* Action buttons (e.g. All on, Mark unloaded) */
  .button {
    all: unset; box-sizing: border-box; cursor: pointer; -webkit-tap-highlight-color: transparent;
    height: calc(88 * var(--u)); border-radius: calc(24 * var(--u)); padding: 0 calc(20 * var(--u));
    background: rgba(255,255,255,0.10); color: var(--text);
    display: flex; align-items: center; justify-content: center; gap: calc(12 * var(--u));
    font-size: calc(28 * var(--u)); font-weight: 700;
  }
  .button .icon { flex: none; width: calc(30 * var(--u)); height: calc(30 * var(--u)); }
  .button.primary { background: #f5f5f7; color: #1d1d1f; }
  .button[disabled] { opacity: 0.35; cursor: default; }

  /* Tube lines with problems: small tiles in the line's colour */
  .lines { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: calc(12 * var(--u)); }
  .line-tile {
    min-height: calc(96 * var(--u)); padding: calc(14 * var(--u)) calc(16 * var(--u)); border-radius: calc(18 * var(--u));
    display: flex; flex-direction: column; justify-content: space-between; gap: calc(4 * var(--u)); min-width: 0;
    color: #ffffff;
  }
  .line-tile.dark-text { color: #1d1d1f; }
  .line-tile .name { font-size: calc(23 * var(--u)); font-weight: 800; line-height: 1.15; overflow-wrap: anywhere; }
  .line-tile .status {
    font-size: calc(20 * var(--u)); font-weight: 600; line-height: 1.2;
    display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
  }
  /* A line tile is a button; tapped, it spans the row and shows TfL's description */
  button.line-tile { border: 0; margin: 0; font: inherit; text-align: left; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  .line-tile.open { grid-column: 1 / -1; }
  .line-tile.open .status { -webkit-line-clamp: unset; }
  .line-tile .detail { font-size: calc(22 * var(--u)); font-weight: 500; line-height: 1.3; margin-top: calc(6 * var(--u)); }
  .note { font-size: calc(25 * var(--u)); font-weight: 600; color: var(--text-2); }

  /* Music: now playing, browsing, search */
  .np .text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: calc(2 * var(--u)); }
  .np .text > span:first-child { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .np .text .sub { font-size: calc(22 * var(--u)); font-weight: 600; opacity: 0.75; }
  .np .vol { font-size: calc(22 * var(--u)); font-weight: 700; min-width: calc(64 * var(--u)); text-align: center; font-variant-numeric: tabular-nums; }
  .round {
    all: unset; box-sizing: border-box; cursor: pointer; -webkit-tap-highlight-color: transparent; flex: none;
    width: calc(68 * var(--u)); height: calc(68 * var(--u)); border-radius: 50%;
    background: rgba(255,255,255,0.16); color: var(--text); display: flex; align-items: center; justify-content: center;
  }
  .round .icon { width: calc(30 * var(--u)); height: calc(30 * var(--u)); }
  .round.primary { background: #f5f5f7; color: #1d1d1f; }
  /* A screen-level block (so the search box keeps focus), pulled up to the usual 16 above its list */
  .crumbs { display: flex; align-items: center; gap: calc(16 * var(--u)); min-width: 0; margin-bottom: calc(-12 * var(--u)); }
  .crumbs h2 { margin: 0; font-size: calc(32 * var(--u)); font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .search { position: relative; }
  .search .icon { position: absolute; left: calc(24 * var(--u)); top: 50%; transform: translateY(-50%);
    width: calc(30 * var(--u)); height: calc(30 * var(--u)); color: var(--text-2); pointer-events: none; }
  .search input {
    all: unset; box-sizing: border-box; width: 100%; height: calc(84 * var(--u));
    padding: 0 calc(24 * var(--u)) 0 calc(72 * var(--u)); border-radius: calc(24 * var(--u));
    background: rgba(255,255,255,0.10); color: var(--text); font-size: calc(28 * var(--u)); font-weight: 600;
  }
  .search input::placeholder { color: var(--text-2); }
  .list.items .row { padding: 0; }
  .item {
    all: unset; box-sizing: border-box; width: 100%; cursor: pointer; -webkit-tap-highlight-color: transparent;
    display: flex; align-items: center; gap: calc(18 * var(--u)); min-height: calc(76 * var(--u));
    padding: calc(8 * var(--u)) calc(22 * var(--u));
  }
  .item .thumb {
    flex: none; width: calc(60 * var(--u)); height: calc(60 * var(--u)); border-radius: calc(14 * var(--u));
    background: rgba(255,255,255,0.12); display: flex; align-items: center; justify-content: center; overflow: hidden; position: relative;
  }
  .item .thumb .icon { width: calc(28 * var(--u)); height: calc(28 * var(--u)); color: var(--text-2); }
  .item .thumb img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; background: #fff; }
  .item .title { flex: 1; min-width: 0; font-size: calc(28 * var(--u)); font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .item > .icon { flex: none; width: calc(28 * var(--u)); height: calc(28 * var(--u)); color: var(--text-2); }
  .item.current .title { color: #b5d6ff; font-weight: 700; }
  .item.current > .icon { color: #7db8ff; }

  /* Placeholder */
  .placeholder { font-size: calc(28 * var(--u)); font-weight: 600; color: var(--text-2); }

  /* Tab bar */
  .tabs {
    --gap: calc(6 * var(--u)); --visible: 4; /* scrolling tabs shown at once (match the 4fr below) */
    position: absolute; left: calc(32 * var(--u)); right: calc(32 * var(--u));
    bottom: calc(32 * var(--u) + env(safe-area-inset-bottom, 0px));
    display: grid; gap: var(--gap);
    grid-template-columns: repeat(var(--fixed), minmax(0, 1fr)) minmax(0, 4fr);
    padding: calc(10 * var(--u)); border-radius: calc(36 * var(--u));
    background: #323438; /* rgba(255,255,255,0.12) on the background, but solid: content scrolls under it */
  }
  .strip-wrap { position: relative; min-width: 0; }
  .strip {
    position: relative; display: grid; grid-auto-flow: column; gap: var(--gap);
    grid-auto-columns: calc((100% - (var(--visible) - 1) * var(--gap)) / var(--visible));
    overflow-x: auto; overscroll-behavior-x: contain; scroll-snap-type: x mandatory;
    scrollbar-width: none; border-radius: calc(26 * var(--u));
  }
  .strip::-webkit-scrollbar { display: none; }
  .strip .tab { scroll-snap-align: start; }
  /* Fades where more tabs are hidden */
  .strip.more-left { -webkit-mask-image: linear-gradient(to right, transparent, #000 calc(18 * var(--u))); }
  .strip.more-right { -webkit-mask-image: linear-gradient(to left, transparent, #000 calc(18 * var(--u))); }
  .strip.more-left.more-right {
    -webkit-mask-image: linear-gradient(to right, transparent, #000 calc(18 * var(--u)), #000 calc(100% - 18 * var(--u)), transparent);
  }
  /* Marker at an edge while a hidden tab on that side has an alert */
  .edge {
    position: absolute; top: 50%; transform: translateY(-50%); display: none;
    width: calc(5 * var(--u)); height: calc(48 * var(--u)); border-radius: calc(3 * var(--u));
  }
  .edge.left { left: calc(-5.5 * var(--u)); }
  .edge.right { right: calc(-7 * var(--u)); }
  .edge.amber, .edge.red { display: block; }
  .edge.amber { background: #ffb84d; box-shadow: 0 0 calc(10 * var(--u)) #ffb84d; }
  .edge.red { background: #ff7b7b; box-shadow: 0 0 calc(10 * var(--u)) #ff7b7b; }
  .tab {
    position: relative; display: flex; flex-direction: column; align-items: center; gap: calc(6 * var(--u));
    padding: calc(12 * var(--u)) 0; border-radius: calc(26 * var(--u));
    color: var(--text-2); text-decoration: none; -webkit-tap-highlight-color: transparent;
  }
  .tab .icon { width: calc(34 * var(--u)); height: calc(34 * var(--u)); }
  .tab span { font-size: calc(21 * var(--u)); font-weight: 600; }
  .tab.blue { background: rgba(100,170,255,0.22); color: #b5d6ff; }
  .tab.red { background: rgba(255,107,107,0.24); color: #ffb3b3; }
  .tab.amber { background: rgba(255,184,77,0.22); color: #ffd699; }
  .tab.selected { background: #f5f5f7; color: #1d1d1f; }
  .tab.selected span { font-weight: 700; }

  /* Landscape: the frame widens to twice the design width, tile grids get 4 columns
   * and the tab bar shows every tab, as a slim ribbon (icon beside its name) */
  @media (min-aspect-ratio: 3/2) {
    :host { --u: calc(min(56.25cqw, 100vh, 720px) / 720); } /* at least 1280 design px wide */
    .frame { width: min(100%, calc(1440 * var(--u))); --bar-space: calc(128 * var(--u) + env(safe-area-inset-bottom, 0px)); }
    .grid.tiles { grid-template-columns: repeat(4, minmax(0, 1fr)) !important; }
    .tabs { --visible: 8; grid-template-columns: repeat(var(--fixed), minmax(0, 1fr)) minmax(0, 8fr);
      bottom: calc(20 * var(--u) + env(safe-area-inset-bottom, 0px)); padding: calc(8 * var(--u)); border-radius: calc(30 * var(--u)); }
    .tab { flex-direction: row; justify-content: center; gap: calc(10 * var(--u)); padding: calc(14 * var(--u)) 0; border-radius: calc(22 * var(--u)); }
    .tab .icon { width: calc(30 * var(--u)); height: calc(30 * var(--u)); }
    .bar { height: calc(108 * var(--u) + env(safe-area-inset-bottom, 0px)); }

    /* Two columns below the header on screens that mark blocks: "right" goes in the right
     * column, others in the left; each column stacks in order (side by side blocks share a
     * row). "span" fills its column's height, so the other column stacks freely beside it.
     * Rows have no gap (blocks carry it as a margin), so unused rows take no space. */
    .screen:has(> .right) {
      display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); grid-template-rows: repeat(8, max-content); align-content: start; /* content height: the screen scrolls rather than squeezing rows */
      grid-auto-flow: row dense; column-gap: calc(28 * var(--u)); row-gap: 0; align-items: start;
    }
    .screen:has(> .right) > * { grid-column: 1; margin-bottom: calc(28 * var(--u)); }
    .screen:has(> .right) > .header { grid-column: 1 / -1; }
    .screen:has(> .right) > .right { grid-column: 2; }
    .screen:has(> .right) > .span { grid-row: 2 / -1; }
    .screen:has(> .right) .grid.tiles { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
    .screen:has(> .right) .lines { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
`;

// src/lib/icons.js
var ICONS = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  train: '<rect x="5" y="3" width="14" height="13" rx="3"/><path d="M5 10h14M8 20l-2 2M16 20l2 2"/>',
  rain: '<path d="M20 15.5A4.5 4.5 0 0 0 16 9a6 6 0 0 0-11.6 2A4 4 0 0 0 5 19h11"/><path d="M8 21l1-2M12 21l1-2M16 21l1-2"/>',
  doorbell: '<rect x="7" y="2" width="10" height="20" rx="3"/><circle cx="12" cy="8" r="2"/><circle cx="12" cy="16" r="1.5"/>',
  grid: '<rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  alert: '<path d="M12 8v5M12 16.5v.5"/><path d="M10.3 3.9L2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
  // Weather
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  cloud: '<path d="M20 16.5A4.5 4.5 0 0 0 16 10a6 6 0 0 0-11.6 2A4 4 0 0 0 5 20h11"/>',
  partlycloudy: '<path d="M8 3v1M3.5 5.5l.7.7M2 10h1M12.5 5.5l-.7.7"/><path d="M5.2 10.3A3 3 0 0 1 11 9"/><path d="M20 17.5A3.5 3.5 0 0 0 17 12a5 5 0 0 0-9.6 1.5A3.5 3.5 0 0 0 8 20.5h9"/>',
  partlycloudynight: '<g transform="translate(1 1) scale(.45)" stroke-width="4.4"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></g><path d="M20 17.5A3.5 3.5 0 0 0 17 12a5 5 0 0 0-9.6 1.5A3.5 3.5 0 0 0 8 20.5h9"/>',
  snow: '<path d="M20 15.5A4.5 4.5 0 0 0 16 9a6 6 0 0 0-11.6 2A4 4 0 0 0 5 19h11"/><path d="M8 21.5h.01M12 21.5h.01M16 21.5h.01"/>',
  lightning: '<path d="M20 15.5A4.5 4.5 0 0 0 16 9a6 6 0 0 0-11.6 2A4 4 0 0 0 5 19h2.5"/><path d="M13 12.5l-3 5h4l-3 5"/>',
  // Entrance and home
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  flame: '<path d="M12 22c4 0 7-2.7 7-6.6 0-3.6-2.6-6.1-4.1-8.4-.6 1.8-1.6 3-2.9 3.5.3-3.2-1-6.4-3.5-8.5C8.4 5.6 5 8.7 5 15.4 5 19.3 8 22 12 22z"/>',
  bolt: '<path d="M13 2L4.5 13.5H11L10 22l8.5-11.5H12z"/>',
  washer: '<rect x="4" y="2" width="16" height="20" rx="3"/><circle cx="12" cy="13.5" r="4.5"/><path d="M8 6h.01M11 6h.01"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.6.6 1 1.4 1 2.5h6c0-1.1.4-1.9 1-2.5A6 6 0 0 0 12 3z"/>',
  music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  play: '<path d="M7 4.5l12 7.5-12 7.5z"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  chevron: '<path d="M9 6l6 6-6 6"/>',
  back: '<path d="M15 6l-6 6 6 6"/>',
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  swap: '<path d="M7 4L3 8l4 4M3 8h14M17 12l4 4-4 4M21 16H7"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'
};
var icon = (name) => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
     stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`;
var CONDITION_ICONS = {
  sunny: "sun",
  "clear-night": "sun",
  // the moon comes from the time of day (NIGHT_ICONS)
  partlycloudy: "partlycloudy",
  cloudy: "cloud",
  fog: "cloud",
  windy: "cloud",
  "windy-variant": "cloud",
  exceptional: "cloud",
  rainy: "rain",
  pouring: "rain",
  "snowy-rainy": "rain",
  hail: "rain",
  snowy: "snow",
  lightning: "lightning",
  "lightning-rainy": "lightning"
};
var WET_ICONS = /* @__PURE__ */ new Set(["rain", "snow", "lightning"]);
var NIGHT_ICONS = { sun: "moon", partlycloudy: "partlycloudynight" };
var isNight = (time, { latitude, longitude }) => {
  const rad = Math.PI / 180;
  const days = time.getTime() / 864e5 - 10957.5;
  const g = (357.53 + 0.9856003 * days) * rad;
  const l = (280.46 + 0.9856474 * days + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad;
  const tilt = 23.44 * rad;
  const dec = Math.asin(Math.sin(tilt) * Math.sin(l));
  const ra = Math.atan2(Math.cos(tilt) * Math.sin(l), Math.cos(l));
  const hour = (280.46062 + 360.98564737 * days + longitude) * rad - ra;
  const sin = Math.sin(latitude * rad) * Math.sin(dec) + Math.cos(latitude * rad) * Math.cos(dec) * Math.cos(hour);
  return sin < Math.sin(-0.833 * rad);
};
var weatherIcon = (condition, mm2 = 0, night = false) => {
  const day = CONDITION_ICONS[condition] || "cloud";
  const name = night && NIGHT_ICONS[day] || day;
  return `<span class="wx ${mm2 > 0 || WET_ICONS.has(name) ? "wet" : ""}">${icon(name)}</span>`;
};

// src/lib/html.js
var esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
var header = (title) => `<div class="header"><h1>${esc(title)}</h1><div class="clock"><span class="time"></span><span class="date"></span></div></div>`;
var banner = (tone, iconName, text) => `<div class="banner ${tone}" role="status"><span class="dot">${icon(iconName)}</span>
     <span class="text">${esc(text)}</span></div>`;
var mark = (cls, html) => html ? html.replace('class="', `class="${cls} `) : html;
var section = (title, content) => `<section class="section"><h2>${esc(title)}</h2>${content}</section>`;
var listCard = (title, rows, cls = "") => section(title, `<div class="list ${cls}">${rows.map((r) => `<div class="row">${r}</div>`).join("")}</div>`);
var grid = (cols, items, cls = "") => `<div class="grid ${cls}" style="grid-template-columns: repeat(${cols}, minmax(0, 1fr))">${items.join("")}</div>`;
var action = (service, entity) => service ? `data-service="${esc(service)}" data-entity="${esc(entity)}"` : "";
var link = (screen) => `href="/${esc(location.pathname.split("/")[1])}/${esc(screen)}" data-nav`;
var spinner = (busy) => busy ? `<i class="busy" role="status" aria-label="Waiting for the device"></i>` : "";
var tile = ({ icon: ic, name, status, tone = "", service, entity, screen, act, busy = false }) => {
  const tag = screen ? "a" : service || act ? "button" : "div";
  const attrs = screen ? link(screen) : act ? `data-act="${esc(act)}" data-entity="${esc(entity)}"` : action(service, entity);
  return `<${tag} class="tile ${tone}" ${attrs}><span class="ic">${icon(ic)}</span>
    <span class="words"><span class="name">${esc(name)}</span><span class="status">${esc(status)}</span></span>${spinner(busy)}</${tag}>`;
};
var button = ({ label, icon: ic, service, entity, act, disabled = false, cls = "" }) => `<button class="button ${cls}" ${disabled ? "disabled" : act ? `data-act="${esc(act)}"` : action(service, entity)}>${ic ? icon(ic) : ""}${esc(label)}</button>`;
var statTile = (label, value, ic, cls = "", act = "") => {
  const tag = act ? "button" : "div";
  return `<${tag} class="stat ${cls}" ${act}><span class="label">${ic ? icon(ic) : ""}${esc(label)}</span>
     <span class="value">${esc(value)}</span></${tag}>`;
};
var toneOf = (s) => ({ active: "blue", minor: "amber", major: "red" })[s?.attributes.severity];
var alertTone = (s, tint) => {
  if (!s) return "";
  if (s.attributes.severity) return toneOf(s) || "";
  return s.state === "on" ? tint || "blue" : "";
};

// src/lib/player.js
var player = {
  audio: null,
  item: null,
  state: "stopped",
  volume: Math.min(1, Math.max(0.1, Number(localStorage.getItem("home-hub-volume")) || 0.7)),
  set(state) {
    this.state = state;
    bus.emit();
  },
  async play(hass, item) {
    this.item = item;
    this.set("loading");
    try {
      const r = await hass.callWS({ type: "media_source/resolve_media", media_content_id: item.id });
      if (this.item !== item || this.state !== "loading") return;
      const a = this.audio || this._make();
      a.src = r.url.startsWith("/") ? hass.hassUrl(r.url) : r.url;
      a.volume = this.volume;
      await a.play();
    } catch (err) {
      console.warn("home-hub-card: can't play", item, err);
      if (this.item === item && this.state !== "stopped") this.set("error");
    }
  },
  stop() {
    this.set("stopped");
    if (this.audio) {
      this.audio.pause();
      this.audio.removeAttribute("src");
      this.audio.load();
    }
  },
  step(d) {
    this.volume = Math.round(Math.min(1, Math.max(0.1, this.volume + d)) * 10) / 10;
    localStorage.setItem("home-hub-volume", this.volume);
    if (this.audio) this.audio.volume = this.volume;
    bus.emit();
  },
  _make() {
    const a = this.audio = new Audio();
    a.preload = "none";
    a.addEventListener("playing", () => this.state !== "stopped" && this.set("playing"));
    a.addEventListener("waiting", () => this.state === "playing" && this.set("loading"));
    a.addEventListener("error", () => this.state !== "stopped" && a.getAttribute("src") && this.set("error"));
    a.addEventListener("ended", () => this.set("stopped"));
    return a;
  }
};
var LOCAL = {
  music: () => ({
    tone: ["playing", "loading"].includes(player.state) ? "blue" : "",
    status: player.state === "playing" ? `Playing · ${player.item.title}` : player.state === "loading" ? "Connecting…" : "Radio"
  })
};
var localOf = (key) => LOCAL[key] ? LOCAL[key]() : { tone: "", status: "" };

// src/lib/tabs.js
var tabBar = (tabs, current, hass) => {
  if (!tabs.length) return "";
  const tab = (t) => {
    const selected = t.screen === current;
    const cls = selected ? "selected" : alertTone(hass.states[t.alert], t.tint) || localOf(t.local).tone;
    return `<a class="tab ${cls}" ${link(t.screen)} ${selected ? 'aria-current="page"' : ""}>
              ${icon(t.icon)}<span>${esc(t.name)}</span></a>`;
  };
  const fixed = tabs.filter((t) => t.fixed);
  return `<nav class="tabs" aria-label="Tabs" style="--fixed: ${fixed.length}">
    ${fixed.map(tab).join("")}
    <div class="strip-wrap"><div class="strip">${tabs.filter((t) => !t.fixed).map(tab).join("")}</div>
      <i class="edge left"></i><i class="edge right"></i></div></nav>`;
};
var tilesOf = (tabs) => tabs.filter((t) => t.screen !== "home").map((t) => ({ ...t, status: t.status || (t.count_on || t.local || t.text || t.climate ? void 0 : t.alert) }));
var stripState = { left: 0 };

// src/screens/clock.js
var clock_default = {
  entities: () => [],
  render: () => `<a class="clock big" ${link("home")}><span class="time"></span><span class="date"></span></a>`
};

// src/lib/trend.js
var PERIOD_MS = { "5minute": 3e5, hour: 36e5, day: 864e5 };
var trendRequest = (ids, { count = 30, period = "day", stat = "mean" } = {}) => ({
  type: "recorder/statistics_during_period",
  start_time: new Date(Date.now() - (count + 1) * PERIOD_MS[period]).toISOString(),
  statistic_ids: [].concat(ids),
  period,
  types: [stat]
});
var trendSeries = (rows, { days = 30, count = days, period = "day", stat = "mean", tz, last } = {}) => {
  const daily = period === "day";
  const key = (d) => daily ? dayKey(d, tz) : Math.floor(d.getTime() / PERIOD_MS[period]);
  const byKey = {};
  (rows || []).forEach((r) => {
    if (r[stat] != null) byKey[key(new Date(r.start))] = r[stat];
  });
  const now = key(/* @__PURE__ */ new Date());
  const out = [];
  for (let i = count - 1; i >= 0; i--) out.push(byKey[daily ? addDays(now, -i) : now - i] ?? null);
  if (Number.isFinite(last)) out[out.length - 1] = last;
  return out;
};
var trend = (values, { kind = "bars", ref = null, minSpan = 0, cls = "" } = {}) => {
  const nums = values.filter((v) => Number.isFinite(v));
  if (nums.length < 2) return "";
  const n = values.length;
  const refs = (Array.isArray(ref) ? ref : [ref]).filter((v) => Number.isFinite(v));
  let lo = kind === "bars" ? 0 : Math.min(...nums, ...refs);
  let hi = Math.max(...nums, ...refs);
  if (hi - lo < minSpan) {
    const mid = (hi + lo) / 2;
    lo = mid - minSpan / 2;
    hi = mid + minSpan / 2;
  }
  const y = (v) => 100 - (v - lo) / (hi - lo || 1) * 96;
  let body = "";
  if (kind === "bars") {
    const w = 100 / n;
    body = values.map((v, i) => Number.isFinite(v) && v > 0 ? `<rect class="t-bar ${i === n - 1 ? "last" : ""}" x="${(i * w + w * 0.15).toFixed(2)}" width="${(w * 0.7).toFixed(2)}" y="${y(v).toFixed(2)}" height="${(100 - y(v)).toFixed(2)}"/>` : "").join("");
  } else {
    const pts = values.map((v, i) => Number.isFinite(v) ? `${(i / (n - 1) * 100).toFixed(2)},${y(v).toFixed(2)}` : null).filter(Boolean);
    body = `<polygon class="t-area" points="${pts[0].split(",")[0]},100 ${pts.join(" ")} ${pts[pts.length - 1].split(",")[0]},100"/>
      <polyline class="t-line" points="${pts.join(" ")}"/>`;
  }
  if (Array.isArray(ref)) {
    const x = (i) => kind === "bars" ? i / n * 100 : i / (n - 1) * 100;
    let seg = [];
    const flush = () => {
      if (seg.length > 1) body += `<polyline class="t-ref" fill="none" points="${seg.join(" ")}"/>`;
      seg = [];
    };
    ref.forEach((v, i) => {
      if (!Number.isFinite(v)) return flush();
      const yy = y(v).toFixed(2);
      if (seg.length && ref[i - 1] !== v) seg.push(`${x(i).toFixed(2)},${y(ref[i - 1]).toFixed(2)}`);
      seg.push(`${x(i).toFixed(2)},${yy}`);
      if (i === n - 1) seg.push(`100,${yy}`);
    });
    flush();
  } else if (Number.isFinite(ref)) {
    body += `<line class="t-ref" x1="0" x2="100" y1="${y(ref).toFixed(2)}" y2="${y(ref).toFixed(2)}"/>`;
  }
  return `<svg class="trend ${cls}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${body}</svg>`;
};
var histories = {};
var historyOf = (hass, id, hours = 24) => {
  const h = histories[id];
  if (h && (h.loading || Date.now() - h.at < 15 * 6e4)) return h.rows;
  histories[id] = { ...h, loading: true };
  hass.callWS({
    type: "history/history_during_period",
    entity_ids: [id],
    minimal_response: false,
    no_attributes: false,
    significant_changes_only: false,
    start_time: new Date(Date.now() - (hours + 1) * 36e5).toISOString()
  }).then((r) => {
    histories[id] = { rows: r[id] || [], at: Date.now() };
    bus.emit();
  }).catch((err) => {
    console.warn("home-hub-card: history failed", id, err);
    histories[id] = { rows: [], at: Date.now() };
  });
  return h?.rows;
};
var stepsOf = (rows, pick, { count, period }) => {
  if (!rows) return null;
  const ms = PERIOD_MS[period];
  const first = (Math.floor(Date.now() / ms) - count + 1) * ms;
  const out = [];
  let k = -1;
  for (let i = 0; i < count; i++) {
    const t = Math.min(Date.now(), first + (i + 1) * ms) / 1e3;
    while (k + 1 < rows.length && rows[k + 1].lu <= t) k++;
    out.push(k >= 0 ? pick(rows[k]) : null);
  }
  return out;
};
var tempTrend = (c) => {
  const hours = Number(c.trend_hours) || 12;
  return { hours, count: hours * 12, period: "5minute" };
};

// src/screens/energy.js
var TO_KWH = { Wh: 1e-3, kWh: 1, MWh: 1e3 };
var liveUse = (s) => s && !["unknown", "unavailable", ""].includes(s.state) ? Number(s.state) * (TO_KWH[s.attributes.unit_of_measurement] ?? 1) : NaN;
var unitOf = (s) => {
  const u = s?.attributes.unit_of_measurement;
  return !u || u in TO_KWH ? "kWh" : u;
};
var energyTotals = (rows, live, tz) => {
  const today = dayKey(/* @__PURE__ */ new Date(), tz);
  const days = (rows || []).map((r) => ({ key: dayKey(new Date(r.start), tz), use: r.change })).filter((d) => d.use != null && d.key < today);
  const todayRow = (rows || []).find((r) => dayKey(new Date(r.start), tz) === today);
  const todayUse = Number.isFinite(live) ? live : todayRow?.change ?? null;
  const sum = (from) => days.filter((d) => d.key >= from).reduce((a, d) => a + d.use, 0) + (todayUse || 0);
  const last30 = days.filter((d) => d.key >= addDays(today, -30));
  const weekday = ((/* @__PURE__ */ new Date(`${today}T12:00:00Z`)).getUTCDay() + 6) % 7;
  const withData = days.filter((d) => d.use > 0);
  return {
    today: todayUse,
    average: last30.length >= 7 ? last30.reduce((a, d) => a + d.use, 0) / last30.length : null,
    week: sum(addDays(today, -weekday)),
    month: sum(today.slice(0, 8) + "01"),
    year: sum(today.slice(0, 5) + "01-01"),
    first: days[0]?.key,
    last: todayUse > 0 ? today : withData[withData.length - 1]?.key,
    stale: !(todayUse > 0) && (withData[withData.length - 1]?.key || "") < addDays(today, -1)
  };
};
var amount = (v, unit) => v == null ? "–" : `${v >= 100 ? Math.round(v) : num(v)} ${unit}`;
var energy_default = {
  entities: (c) => (c.fuels || []).map((f) => f.today || f.meter),
  polls: (c) => (c.fuels || []).map((f) => {
    const now = /* @__PURE__ */ new Date();
    const from = new Date(Math.min(new Date(now.getFullYear(), 0, 1), now - 32 * 864e5));
    return {
      key: f.today || f.meter,
      every: 30 * 6e4,
      message: {
        type: "recorder/statistics_during_period",
        start_time: from.toISOString(),
        statistic_ids: [f.today || f.meter],
        period: "day",
        types: ["change"],
        units: { energy: "kWh" }
      }
    };
  }),
  render(c, hass, data) {
    const tz = hass.config.time_zone;
    const cards = (c.fuels || []).map((f) => {
      const head = (cls) => `<div class="fuel has-trend ${cls}"><div class="head"><span class="ic">${icon(f.icon || "bolt")}</span>
        <h2>${esc(f.name)}</h2>${f.note ? `<span class="note">${esc(f.note)}</span>` : ""}</div>`;
      const id = f.today || f.meter;
      const unit = unitOf(hass.states[id]);
      const result = data[id];
      if (!result) return head("") + `<div class="empty">Loading…</div></div>`;
      const t = energyTotals(result[id], f.today ? liveUse(hass.states[id]) : NaN, tz);
      if (t.stale) {
        return head("nodata") + `<div class="empty">${t.last ? `No data since ${esc(shortDate(t.last))}` : "No data"}</div></div>`;
      }
      const yearLabel = t.first && t.first > dayKey(/* @__PURE__ */ new Date(), tz).slice(0, 5) + "01-01" ? `Since ${shortDate(t.first)}` : "This year";
      const period = (label, v) => `<div class="period"><span class="label">${esc(label)}</span><span class="value">${esc(amount(v, unit))}</span></div>`;
      const days = f.trend_days ?? 30;
      const graph = days > 1 ? trend(trendSeries(result[id], { days, stat: "change", tz, last: t.today }), { kind: "bars", ref: t.average }) : "";
      return head("") + graph + `<div class="today"><span class="big">${esc(amount(t.today, unit))}</span><span class="avg">today${t.average != null ? ` · 30-day average ${esc(amount(t.average, unit))}` : ""}</span></div>
        <div class="periods">${period("This week", t.week)}${period("This month", t.month)}${period(yearLabel, t.year)}</div></div>`;
    });
    return header("Energy") + cards.map((h, i) => i ? mark("right", h) : h).join("");
  }
};

// src/lib/recordings.js
var door = { lists: {}, at: {}, loading: {}, failed: {}, clip: null, note: "" };
var RECENT = 5;
var recList = (hass, id, maxAge) => {
  const fresh = door.at[id] && (maxAge == null || Date.now() - door.at[id] < maxAge);
  const resting = Date.now() - (door.failed[id] || 0) < 3e4;
  if (!fresh && !resting && !door.loading[id]) {
    door.loading[id] = true;
    hass.callWS({ type: "media_source/browse_media", media_content_id: id }).then((r) => {
      door.lists[id] = r.children || [];
      door.at[id] = Date.now();
      delete door.failed[id];
    }).catch((err) => {
      console.warn("home-hub-card: recordings", id, err);
      door.failed[id] = Date.now();
    }).finally(() => {
      delete door.loading[id];
      bus.emit();
      setTimeout(() => bus.emit(), 31e3);
    });
  }
  return door.lists[id];
};
var clipOf = (it) => {
  const [start, end] = it.media_content_id.split("|").slice(-2);
  const [, len = "", ...tags] = it.title.trim().split(/\s+/);
  return {
    id: it.media_content_id,
    title: it.title,
    start,
    end,
    length: len.replace(/^0:0?/, ""),
    ring: tags.includes("Doorbell"),
    person: tags.includes("Person")
  };
};
var stampOf = (date, tz) => {
  const p = dateParts(date, "en-GB", {
    timeZone: tz,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });
  return `${p.year}${p.month}${p.day}${p.hour}${p.minute}${p.second}`;
};
var clipWhen = (start, hass) => {
  const key = `${start.slice(0, 4)}-${start.slice(4, 6)}-${start.slice(6, 8)}`;
  const time = `${start.slice(8, 10)}:${start.slice(10, 12)}`;
  const today = dayKey(/* @__PURE__ */ new Date(), hass.config.time_zone);
  const noon = /* @__PURE__ */ new Date(`${key}T12:00:00Z`);
  if (key === today) return `Today ${time}`;
  if (/* @__PURE__ */ new Date(`${today}T12:00:00Z`) - noon < 6 * 864e5) return `${dateText(noon, "en-GB", { weekday: "short", timeZone: "UTC" })} ${time}`;
  return dateText(noon, "en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
};
var folderKey = (key) => key.split("-").map(Number).join("/");
var folderDate = (day) => day.title.trim().split("/").map((n) => n.padStart(2, "0")).join("-");
var recDays = (hass, root) => (recList(hass, root, 10 * 6e4) || []).slice().sort((a, b) => folderDate(b).localeCompare(folderDate(a)));
var isTodayFolder = (day, hass) => day.title.trim() === folderKey(dayKey(/* @__PURE__ */ new Date(), hass.config.time_zone));
var playClip = async (hass, clip) => {
  door.note = "";
  try {
    const r = await hass.callWS({ type: "media_source/resolve_media", media_content_id: clip.id });
    door.clip = { ...clip, url: r.url };
  } catch (err) {
    console.warn("home-hub-card: clip", err);
    door.note = "Couldn't load that recording";
  }
  bus.emit();
};
var recentSection = (c, hass) => {
  const found = [];
  let pending = false;
  for (const day of recDays(hass, c.recordings).slice(0, 7)) {
    const items = recList(hass, day.media_content_id, isTodayFolder(day, hass) ? 6e4 : null);
    if (!items) {
      pending = true;
      break;
    }
    found.push(...items.map(clipOf).filter((x) => x.ring || x.person).reverse());
    if (found.length >= RECENT) break;
  }
  const rows = found.slice(0, RECENT).map((x) => `<button class="clip ${x.ring ? "ring" : ""} ${door.clip?.id === x.id ? "selected" : ""}" data-act="play" data-top
       data-id="${esc(x.id)}" data-title="${esc(x.title)}">
       ${icon(x.ring ? "doorbell" : "person")}<span class="kind">${x.ring ? "Ring" : "Person"}</span>
       <span class="at">${esc(clipWhen(x.start, hass))}</span><span class="len">${esc(x.length)}</span></button>`);
  if (rows.length) return listCard("Recent", rows);
  const failed = door.failed[c.recordings] || Object.keys(door.failed).length;
  return section("Recent", `<div class="note small">${failed ? "Couldn't load recordings" : pending || !door.at[c.recordings] ? "Loading…" : "No recordings this week"}</div>`);
};

// src/screens/entrance.js
var cameraSlot = () => `<div class="camera-slot"></div>`;
var entrance_default = {
  entities: (c) => [c.last_ring, c.last_presence, c.status],
  render(c, hass) {
    const tz = hass.config.time_zone;
    const when = (id) => {
      const d = dateOf(hass.states[id]);
      return d ? whenOf(d, hass) : "–";
    };
    const ring = dateOf(hass.states[c.last_ring]);
    const total = c.ring_seconds || 60;
    const elapsed = ring ? (Date.now() - ring) / 1e3 : total;
    const ringing = hass.states[c.status]?.attributes.ringing === true && elapsed < total;
    if (ringing) door.clip = null;
    const tileAct = (id) => {
      const d = dateOf(hass.states[id]);
      return c.recordings && d ? `data-act="clip" data-at="${stampOf(d, tz)}"` : "";
    };
    const clip = door.clip;
    const view = clip ? `<div class="player"><video src="${esc(clip.url)}" controls playsinline data-play></video>
           <div class="clipinfo"><span class="what">${clip.ring ? "Ring" : "Person"} · ${esc(clipWhen(clip.start, hass))}</span>
             <button class="chip" data-act="live">${icon("back")}Live</button></div></div>` : cameraSlot();
    return header("Entrance") + (ringing ? `<div class="right countdown"><span style="animation-duration: ${total}s; animation-delay: -${Math.max(0, elapsed).toFixed(1)}s"></span></div>` : "") + mark("span", view) + mark("right", grid(2, [
      statTile("Last ring", when(c.last_ring), "clock", ringing ? "active" : "", tileAct(c.last_ring)),
      statTile("Last presence", when(c.last_presence), "person", "", tileAct(c.last_presence))
    ])) + (door.note ? `<div class="right note small">${esc(door.note)}</div>` : "") + (c.recordings ? mark("right", recentSection(c, hass)) : "");
  },
  async act(name, d, hass, c) {
    if (name === "live") {
      door.clip = null;
      door.note = "";
    } else if (name === "play") return playClip(hass, clipOf({ media_content_id: d.id, title: d.title }));
    else if (name === "clip") {
      const at = d.at, pad = (t, s) => String(Number(t) + s);
      const key = folderKey(`${at.slice(0, 4)}-${at.slice(4, 6)}-${at.slice(6, 8)}`);
      const day = recDays(hass, c.recordings).find((x) => x.title.trim() === key);
      let items = day && door.lists[day.media_content_id];
      if (day && (!items || isTodayFolder(day, hass))) {
        const r = await hass.callWS({ type: "media_source/browse_media", media_content_id: day.media_content_id }).catch(() => null);
        if (r) {
          items = door.lists[day.media_content_id] = r.children || [];
          door.at[day.media_content_id] = Date.now();
        }
      }
      const hit = (items || []).map(clipOf).find((x) => x.start <= pad(at, 15) && pad(x.end, 15) >= at);
      if (hit) return playClip(hass, hit);
      door.note = "No recording found for that moment";
    }
    bus.emit();
    return null;
  },
  leave() {
    door.clip = null;
    door.note = "";
  }
};

// src/lib/climate.js
var heat = { sel: null, last: {} };
var zoneState = (id, hass) => {
  const s = hass.states[id];
  if (!s || ["unavailable", "off"].includes(s.state) || s.attributes.temperature != null) return heat.last[id] = s;
  return heat.last[id]?.attributes.temperature != null ? heat.last[id] : null;
};
var heatZones = (c) => [c.main, ...c.zones || []].filter(Boolean);
var can = (a) => ({
  auto: (a?.hvac_modes || []).includes("auto"),
  boost: (a?.preset_modes || []).includes("boost"),
  step: Math.max(0.5, a?.target_temp_step || 0.5)
});
var heatWord = (a) => ({ heating: "Heating", preheating: "Heating", idle: "Idle", cooling: "Cooling", off: "Off" })[a?.hvac_action];

// src/lib/commands.js
var KINDS = {
  light: { delay: 0, settle: 2e3, echoes: false, timeout: 15e3 },
  // Tuya: 0.7 s
  mode: { delay: 1200, settle: 12e3, echoes: true, timeout: 9e4 },
  // Steinel: can flip back after 9 s
  zone: { delay: 0, settle: 2e4, echoes: true, timeout: 18e4 },
  // Bosch: polled every 60 s
  target: { delay: 1200, settle: 2e4, echoes: true, timeout: 18e4 },
  // Thermostats that answer promptly (the default; the two above are for `slow: true`)
  zoneFast: { delay: 0, settle: 2e3, echoes: false, timeout: 6e4 },
  targetFast: { delay: 1200, settle: 2e3, echoes: false, timeout: 6e4 }
};
var SPIN_AFTER = 1e3;
var SAY_FAILED = 4e3;
var NO_REPLY = "Didn't respond";
var commands = {
  held: {},
  failures: {},
  set(key, value, { kind, matches, send }) {
    const k = KINDS[kind];
    clearTimeout(this.held[key]?.timer);
    delete this.failures[key];
    const it = this.held[key] = { value, k, matches, at: Date.now(), sent: null, okSince: null };
    const go = () => {
      it.sent = Date.now();
      setTimeout(() => bus.emit(), k.timeout + 50);
      Promise.resolve(send()).catch((err) => {
        console.warn("home-hub-card: command failed", key, err);
        if (this.held[key] === it) this._fail(key, Date.now());
      });
    };
    if (k.delay) it.timer = setTimeout(go, k.delay);
    else go();
    setTimeout(() => bus.emit(), SPIN_AFTER + 50);
    bus.emit();
  },
  drop(key) {
    clearTimeout(this.held[key]?.timer);
    delete this.held[key];
  },
  get(key, hass) {
    const it = this.held[key];
    if (!it) return null;
    const now = Date.now();
    if (it.sent) {
      const ok = it.matches(hass);
      if (!ok) it.okSince = null;
      else if (!it.okSince) {
        it.okSince = now;
        setTimeout(() => bus.emit(), it.k.settle + 50);
      }
      const late = now - it.sent >= it.k.timeout;
      if (ok && (late || now - it.okSince >= it.k.settle)) {
        this.drop(key);
        return null;
      }
      if (late) {
        this._fail(key, it.sent + it.k.timeout);
        return null;
      }
    }
    return { value: it.value, busy: now - it.at >= SPIN_AFTER && (it.k.echoes || !it.okSince) };
  },
  failed(key) {
    return Date.now() < (this.failures[key] || 0);
  },
  _fail(key, at) {
    this.drop(key);
    this.failures[key] = at + SAY_FAILED;
    setTimeout(() => bus.emit(), Math.max(0, at + SAY_FAILED - Date.now()) + 50);
    setTimeout(() => bus.emit(), 0);
  }
};

// src/screens/heating.js
var heating_default = {
  entities: (c) => [c.boiler, c.schedule, ...heatZones(c).map((z) => z.entity)],
  // Each zone's recent temperature (5-minute means), for the trend lines
  polls: (c) => {
    const ids = heatZones(c).map((z) => z.history).filter(Boolean);
    return ids.length ? [{ key: "temps", every: 10 * 6e4, message: trendRequest(ids, tempTrend(c)) }] : [];
  },
  render(c, hass, data) {
    const line = (z, opts) => {
      const rows2 = data.temps?.[z.history];
      if (!rows2) return "";
      const live = Number(hass.states[z.entity]?.attributes.current_temperature);
      return trend(trendSeries(rows2, { ...tempTrend(c), last: live }), { kind: "line", minSpan: 3, ...opts });
    };
    const zones = heatZones(c);
    const zone = (z) => {
      const s = zoneState(z.entity, hass);
      const a = s?.attributes || {};
      const plan = hass.states[c.schedule]?.attributes.zones?.[z.entity];
      const held = Object.fromEntries(["target", "auto", "boost", "on"].map((k) => [k, commands.get(`${z.entity} ${k}`, hass)]));
      const mode = held.auto ? "auto" : held.on ? "heat" : s?.state;
      const target = held.target?.value ?? (held.auto && plan?.target) ?? a.temperature;
      return {
        entity: z.entity,
        name: z.name || a.friendly_name || z.entity,
        cur: a.current_temperature != null ? `${num(a.current_temperature)}°` : "–",
        target: mode === "off" && !held.target ? "Off" : target != null ? `${num(target)}°` : "–",
        pending: !!held.target,
        // system_action: the zone reports the whole system's heating, not its own
        heating: a.hvac_action === "heating" && !z.system_action,
        mode,
        // On the schedule but not at its temperature: changed until the next switch point
        until: mode === "auto" && plan?.target != null && target !== plan.target ? plan.until : null,
        boost: held.boost?.value ?? a.preset_mode === "boost",
        busy: Object.values(held).some((h) => h?.busy),
        failed: ["target", "auto", "boost", "on"].some((k) => commands.failed(`${z.entity} ${k}`)),
        ok: !!s && s.state !== "unavailable",
        can: can(a),
        doing: z.system_action ? null : heatWord(a)
      };
    };
    const out = [header("Heating")];
    const b = hass.states[c.boiler];
    if (b?.attributes.problem) out.push(banner(toneOf(b) || "red", "alert", b.attributes.problem));
    const selected = zones.find((z) => z.entity === heat.sel) || zones[0];
    if (selected) {
      const m = zone(selected);
      const mode = m.failed ? NO_REPLY : m.boost ? "Boosting" : m.until ? `Until ${m.until}` : m.mode === "auto" ? "On schedule" : m.can.auto ? null : m.mode === "off" ? "Off" : m.doing;
      const resume = !m.failed && !m.boost && m.can.auto && (m.mode !== "auto" || m.until);
      const turnOn = m.mode === "off" && !m.can.auto;
      const graph = line(selected, {
        cls: "full",
        // The target as it was at each point (from the zone's history), not today's value
        ref: stepsOf(historyOf(hass, selected.entity, tempTrend(c).hours), (r) => r.s === "off" ? null : r.a?.temperature ?? null, tempTrend(c)) || null
      });
      const controls = m.ok && !turnOn ? `<div class="stepper">
               <button class="round" data-act="temp" data-step="-${m.can.step}" aria-label="Lower">${icon("minus")}</button>
               <span class="target ${m.pending ? "pending" : ""}"><span class="v">${esc(m.target)}</span><span class="k">Target</span></span>
               <button class="round" data-act="temp" data-step="${m.can.step}" aria-label="Higher">${icon("plus")}</button></div>${m.can.boost ? `
           <button class="chip boost ${m.boost ? "blue" : ""}" data-act="boost">${icon("flame")}${m.boost ? "Stop boost" : "Boost"}</button>` : ""}` : "";
      out.push(`<div class="zonecard">${graph}
        <span class="label">${esc(m.name)}</span><span class="big">${esc(m.cur)}</span>
        <div class="modes">${!m.ok ? `<span class="set">Unavailable</span>` : (mode ? `<span class="mode ${m.boost && !m.failed ? "blue" : ""}">${esc(mode)}</span>` : "") + (resume ? `<button class="chip" data-act="schedule">${icon("clock")}Resume schedule</button>` : "") + (turnOn ? `<button class="chip" data-act="on">${icon("flame")}Turn on</button>` : "")}</div>
        ${controls}${spinner(m.busy)}</div>`);
    }
    if (b) {
      const firing = b.attributes.firing === true;
      const gas = b.attributes.gas_today_kwh;
      out.push(`<div class="boilerbar"><span class="flame ${firing ? "on" : ""}">${icon("flame")}</span>
        <span class="what"><b>${esc({ Heating: "Boiler heating", "Hot water": "Boiler hot water", Idle: "Boiler idle" }[b.state] || `Boiler: ${b.state}`)}</b></span>
        ${gas != null ? `<span class="sub">${num(gas)} kWh today</span>` : ""}</div>`);
    }
    const rows = zones.map((z) => {
      const r = zone(z);
      return `<button class="room has-trend ${z === selected ? "selected" : ""}" data-act="zone" data-entity="${esc(z.entity)}">
        ${line(z, { cls: "spark" })}<span class="name">${esc(r.name)}</span>
        <span class="heat">${r.boost || r.heating ? icon("flame") : ""}</span>
        <span class="cur">${esc(r.cur)}</span><span class="set">${r.boost ? "Boost" : `Target ${esc(r.target)}`}</span></button>`;
    });
    if (rows.length) out.push(`<div class="right span list rooms">${rows.map((r) => `<div class="row">${r}</div>`).join("")}</div>`);
    return out.join("");
  },
  act(name, d, hass, c) {
    const zones = heatZones(c);
    const sel = (zones.find((z) => z.entity === heat.sel) || zones[0])?.entity;
    if (name === "zone") heat.sel = d.entity;
    else if (sel) {
      const s = zoneState(sel, hass);
      const a = s?.attributes || {};
      const plan = hass.states[c.schedule]?.attributes.zones?.[sel];
      const key = (k) => `${sel} ${k}`;
      const set = (k, value, kind, matches, service, data) => commands.set(key(k), value, {
        kind: c.slow ? kind : `${kind}Fast`,
        matches: (h) => matches(zoneState(sel, h)),
        send: () => hass.callService("climate", service, { entity_id: sel, ...data })
      });
      if (name === "temp") {
        commands.drop(key("auto"));
        const base = commands.get(key("target"), hass)?.value ?? a.temperature ?? 20;
        const t = Math.min(a.max_temp ?? 30, Math.max(a.min_temp ?? 5, Math.round((base + Number(d.step)) * 2) / 2));
        set("target", t, "target", (z) => z?.attributes.temperature === t, "set_temperature", { temperature: t });
      } else if (name === "boost") {
        const on = !(commands.get(key("boost"), hass)?.value ?? a.preset_mode === "boost");
        set("boost", on, "zone", (z) => z?.attributes.preset_mode === "boost" === on, "set_preset_mode", { preset_mode: on ? "boost" : "none" });
      } else if (name === "on") {
        const modes = a.hvac_modes || [];
        const to = modes.includes("heat") ? "heat" : modes.find((m) => m !== "off") || "heat";
        set("on", true, "zone", (z) => !!z && !["off", "unavailable"].includes(z.state), "set_hvac_mode", { hvac_mode: to });
      } else if (name === "schedule") {
        commands.drop(key("target"));
        const undo = s?.state === "auto" && plan?.target != null;
        set(
          "auto",
          true,
          "zone",
          (z) => z?.state === "auto" && (plan?.target == null || z.attributes.temperature === plan.target),
          ...undo ? ["set_temperature", { temperature: plan.target }] : ["set_hvac_mode", { hvac_mode: "auto" }]
        );
      }
    }
    bus.emit();
  }
};

// src/lib/lights.js
var lightKey = (l) => l.mode || l.entity;
var lightState = (l, hass) => {
  const real = hass.states[lightKey(l)]?.state;
  if (l.mode ? !real || ["unknown", "unavailable"].includes(real) : !["on", "off"].includes(real)) {
    return { label: "Unavailable", tone: "unavailable" };
  }
  const held = commands.get(lightKey(l), hass);
  const value = held?.value ?? real;
  const name = l.mode ? (l.modes || {})[value] || value : value === "on" ? "On" : "Off";
  return {
    value,
    label: commands.failed(lightKey(l)) ? NO_REPLY : name,
    on: name === "On",
    busy: !!held?.busy,
    tone: name === "On" ? "on" : l.mode && name === "Sensor" ? "blue" : ""
  };
};
var switchLights = (hass, ids, value) => {
  const sent = hass.callService("light", `turn_${value}`, { entity_id: ids });
  ids.forEach((id) => commands.set(id, value, { kind: "light", matches: (h) => h.states[id]?.state === value, send: () => sent }));
};
var stepMode = (hass, l) => {
  const opts = hass.states[l.mode]?.attributes.options || [];
  if (!opts.length) return;
  const option = opts[(opts.indexOf(lightState(l, hass).value) + 1) % opts.length];
  commands.set(l.mode, option, {
    kind: "mode",
    matches: (h) => h.states[l.mode]?.state === option,
    send: () => hass.callService("select", "select_option", { entity_id: l.mode, option })
  });
};

// src/screens/home.js
var home_default = {
  entities: (c) => (c.tiles || []).flatMap((t) => [t.status, t.alert, t.temperature, t.climate, ...(t.count_on || []).flatMap((l) => [l.entity, l.mode])]),
  render(c, hass) {
    const statusOf = (t) => {
      if (t.climate) {
        const s2 = zoneState(t.climate, hass);
        if (!s2 || s2.state === "unavailable") return "–";
        const now = s2.attributes.current_temperature;
        return [now != null && `${num(now)}°`, heatWord(s2.attributes)].filter(Boolean).join(" · ");
      }
      if (t.count_on) {
        const on = t.count_on.filter((l) => lightState(l, hass).on).length;
        return on ? `${on} on` : "All off";
      }
      if (t.local) return localOf(t.local).status;
      if (!t.status) return t.text || "";
      const s = hass.states[t.status];
      const text = s?.attributes.status ?? shown(s, hass);
      const w = t.temperature && hass.states[t.temperature];
      const lead = w?.attributes.temperature != null ? `${temp(w.attributes.temperature)} · ` : "";
      return lead + (t.prefix || "") + text;
    };
    const tiles = (c.tiles || []).map(
      (t) => tile({ icon: t.icon, name: t.name, status: statusOf(t), tone: alertTone(hass.states[t.alert]) || localOf(t.local).tone, screen: t.screen })
    );
    return header("Home") + grid(2, tiles, "tiles");
  }
};

// src/screens/lights.js
var lights_default = {
  entities: (c) => (c.lights || []).flatMap((l) => [l.entity, l.mode]),
  render(c, hass) {
    const lightTile = (l) => {
      const st = lightState(l, hass);
      return tile({
        icon: "bulb",
        name: l.name || hass.states[l.entity]?.attributes.friendly_name || l.entity,
        status: st.label,
        tone: st.tone,
        busy: st.busy,
        act: st.value && "light",
        entity: lightKey(l)
      });
    };
    const indoor = (c.lights || []).filter((l) => !l.mode);
    const outdoor = (c.lights || []).filter((l) => l.mode);
    const shownAs = indoor.map((l) => lightState(l, hass).value).filter(Boolean);
    return header("Lights") + grid(2, indoor.map(lightTile), "span tiles") + (shownAs.length ? grid(2, [
      button({ label: "All on", icon: "bulb", act: "all-on", disabled: !shownAs.includes("off") }),
      button({ label: "All off", icon: "close", act: "all-off", disabled: !shownAs.includes("on") })
    ], "right") : "") + (outdoor.length ? mark("right", section("Outdoor", grid(2, outdoor.map(lightTile), "tiles"))) : "");
  },
  act(name, d, hass, c) {
    const lights = c.lights || [];
    if (name === "light") {
      const l = lights.find((x) => lightKey(x) === d.entity);
      if (l?.mode) stepMode(hass, l);
      else if (l) switchLights(hass, [l.entity], lightState(l, hass).value === "on" ? "off" : "on");
    } else {
      const to = name === "all-on" ? "on" : "off";
      const ids = lights.filter((l) => !l.mode && ![void 0, to].includes(lightState(l, hass).value)).map((l) => l.entity);
      if (ids.length) switchLights(hass, ids, to);
    }
  }
};

// src/screens/music.js
var music = { stack: [], cache: {}, loading: {}, failed: {}, filter: "", limit: 50 };
var PAGE = 50;
var browse = (hass, id) => {
  if (music.cache[id] || music.loading[id] || music.failed[id]) return;
  music.loading[id] = true;
  hass.callWS({ type: "media_source/browse_media", media_content_id: id }).then((r) => {
    music.cache[id] = r.children || [];
  }).catch((err) => {
    console.warn("home-hub-card: browse failed", id, err);
    music.failed[id] = true;
  }).finally(() => {
    delete music.loading[id];
    bus.emit();
  });
};
var fold = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
var music_default = {
  entities: () => [],
  render(c, hass) {
    const root = c.source || "media-source://radio_browser";
    const here = music.stack[music.stack.length - 1] || { id: root, title: "Radio" };
    const COUNTRIES = `${root}#countries`;
    const isCountry = (it) => it.media_content_id.includes("/country/");
    const source = here.id === COUNTRIES ? root : here.id;
    browse(hass, source);
    const st = player.state;
    const p = player.item;
    const np = p ? `<div class="banner np ${st === "error" ? "red" : st === "stopped" ? "neutral" : "blue"}" role="status">
           <span class="dot">${icon(st === "error" ? "alert" : "music")}</span>
           <span class="text"><span>${esc(p.title)}</span><span class="sub">${{ playing: "Playing", loading: "Connecting…", stopped: "Stopped", error: "Couldn't play this station" }[st]}</span></span>
           ${st === "stopped" || st === "error" ? "" : `<button class="round" data-act="vol" data-step="-0.1" aria-label="Quieter">${icon("minus")}</button>
             <span class="vol">${Math.round(player.volume * 100)}%</span>
             <button class="round" data-act="vol" data-step="0.1" aria-label="Louder">${icon("plus")}</button>`}
           ${st === "playing" || st === "loading" ? `<button class="round primary" data-act="stop" aria-label="Stop">${icon("stop")}</button>` : `<button class="round primary" data-act="replay" aria-label="Play">${icon("play")}</button>`}
         </div>` : banner("neutral", "music", "Nothing playing");
    const crumbs = music.stack.length ? `<div class="crumbs"><button class="round" data-act="back" aria-label="Back">${icon("back")}</button><h2>${esc(here.title)}</h2></div>` : `<div class="crumbs"><h2>Radio</h2></div>`;
    const fetched = music.cache[source];
    const items = fetched && here.id === COUNTRIES ? fetched.filter(isCountry) : fetched;
    if (!items) {
      const note = music.failed[source] ? "Couldn't load this list" : "Loading…";
      return header("Music") + np + crumbs + `<div class="note">${note}</div>`;
    }
    const row = (it) => {
      const current = p && p.id === it.media_content_id && st !== "stopped";
      const data = `data-id="${esc(it.media_content_id)}" data-title="${esc(it.title)}"`;
      if (it.can_expand) {
        return `<button class="item" data-act="open" ${data}><span class="title">${esc(it.title)}</span>${icon("chevron")}</button>`;
      }
      const img = it.thumbnail ? `<img src="${esc(it.thumbnail)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : "";
      return `<button class="item ${current ? "current" : ""}" data-act="play" ${data}>
        <span class="thumb">${icon("music")}${img}</span><span class="title">${esc(it.title)}</span>${current ? icon("music") : ""}</button>`;
    };
    const list = (rows) => `<div class="list items">${rows.map((r) => `<div class="row">${r}</div>`).join("")}</div>`;
    const searchable = (arr, label) => {
      const q = fold(music.filter.trim());
      const hits = q ? arr.filter((it) => fold(it.title).includes(q)) : arr;
      const more = hits.length - music.limit;
      return `<div class="search" data-level="${esc(here.id)}">${icon("search")}<input type="search" data-act="filter"
                placeholder="Search ${esc(label)}" autocomplete="off" enterkeyhint="search"></div>` + (hits.length ? list(hits.slice(0, music.limit).map(row)) : `<div class="note">No matches</div>`) + (more > 0 ? `<button class="button" data-act="more">Show ${Math.min(more, PAGE)} more (${more} left)</button>` : "");
    };
    let body;
    if (!music.stack.length) {
      const folders = items.filter((it) => !isCountry(it));
      folders.sort((a, b) => (b.media_content_id.endsWith("/local") ? 1 : 0) - (a.media_content_id.endsWith("/local") ? 1 : 0));
      folders.push({ media_content_id: COUNTRIES, title: "By Country", can_expand: true });
      body = list(folders.map(row));
    } else if (here.id === COUNTRIES) {
      body = searchable(items, "countries");
    } else {
      const label = items.every((it) => it.can_expand) ? "this list" : "stations";
      body = items.length > 12 ? searchable(items, label) : list(items.map(row));
    }
    return header("Music") + np + crumbs + body;
  },
  act(name, d, hass) {
    const reset = () => {
      music.filter = "";
      music.limit = PAGE;
    };
    if (name === "open") {
      music.stack.push({ id: d.id, title: d.title });
      reset();
    } else if (name === "back") {
      music.stack.pop();
      reset();
    } else if (name === "filter") {
      music.filter = d.value;
      music.limit = PAGE;
    } else if (name === "more") music.limit += PAGE;
    else if (name === "play") return player.play(hass, { id: d.id, title: d.title });
    else if (name === "replay" && player.item) return player.play(hass, player.item);
    else if (name === "stop") return player.stop();
    else if (name === "vol") return player.step(Number(d.step));
    bus.emit();
    return null;
  }
};

// src/screens/travel.js
var travel = { i: 0, dep: null, msg: false, tube: null, at: null, reveal: false };
var TUBE_COLOURS = {
  Bakerloo: "#B36305",
  Central: "#E32017",
  Circle: "#FFD300",
  District: "#00782A",
  DLR: "#00A4A7",
  Elizabeth: "#6950A1",
  "Hammersmith & City": "#F3A9BB",
  Jubilee: "#A0A5A9",
  Metropolitan: "#9B0056",
  Northern: "#000000",
  Piccadilly: "#003688",
  Victoria: "#0098D4",
  "Waterloo & City": "#95CDBA"
};
var TUBE_DARK_TEXT = /* @__PURE__ */ new Set(["Circle", "Hammersmith & City", "Waterloo & City", "Jubilee"]);
var tubeSection = (s, open) => {
  if (!s) return "";
  const lines = s.attributes.lines || [];
  if (!lines.length) {
    return section("Tube", `<div class="note">${s.attributes.available === false ? "Tube status unavailable" : "Good service on all lines"}</div>`);
  }
  const ordered = open ? [...lines.filter((l) => l.line === open), ...lines.filter((l) => l.line !== open)] : lines;
  const tiles = ordered.map((l) => {
    const isOpen = open === l.line && l.detail;
    return `<button class="line-tile ${TUBE_DARK_TEXT.has(l.line) ? "dark-text" : ""} ${isOpen ? "open" : ""}" data-act="tube" data-line="${esc(l.line)}"
       style="background: ${TUBE_COLOURS[l.line] || "#555a64"}">
       <span class="name">${esc(l.line)}</span><span class="status">${esc(l.status)}</span>${isOpen ? `<span class="detail">${esc(l.detail)}</span>` : ""}</button>`;
  });
  return section("Tube", `<div class="lines">${tiles.join("")}</div>`);
};
var travel_default = {
  entities: (c) => [c.trains, c.tube],
  render(c, hass) {
    const tube = tubeSection(hass.states[c.tube], travel.tube);
    if (!c.trains) return header("Travel") + tube;
    const s = hass.states[c.trains];
    const stations = s?.attributes.stations || [];
    if (travel.i >= stations.length) travel.i = 0;
    const st = stations[travel.i];
    const deps = st?.departures || [];
    const head = `<div class="sechead"><h2>${esc(st?.station ? `Departures from ${st.station}` : "Departures")}</h2>${stations.length > 1 ? `<button class="round" data-act="station" aria-label="Next station">${icon("swap")}</button>` : ""}</div>`;
    const reasonOf = (r) => (r || "").replace(/^This (service|train) has been (delayed|cancelled)/i, (m, a, b) => b[0].toUpperCase() + b.slice(1));
    const rows = deps.map((d) => {
      const key = `${d.time} ${d.destination}`;
      const info = [d.operator, d.origin && `from ${d.origin}`, d.coaches && `${d.coaches} coaches`].filter(Boolean).join(" · ");
      const more = d.reason || info;
      const open = more && travel.dep === key;
      const cells = `<span class="time ${d.kind === "cancelled" ? "cancelled" : ""}">${esc(d.time)}</span>
        <span class="dest">${esc(d.destination)}</span>
        ${d.platform ? `<span class="plat">${esc(d.platform)}</span>` : "<span></span>"}
        <span class="status ${esc(d.kind)}">${esc(d.status)}</span>`;
      const row = (html) => `<div class="row" data-key="${esc(key)}">${html}</div>`;
      if (!more) return row(`<div class="dep">${cells}<span></span></div>`);
      return row(`<button class="dep ${open ? "open" : ""}" data-act="dep" data-key="${esc(key)}">${cells}${icon("chevron")}</button>` + (open ? `<div class="dep-more">${d.reason ? `<span class="reason">${esc(reasonOf(d.reason))}</span>` : ""}${info ? `<span>${esc(info)}</span>` : ""}</div>` : ""));
    });
    const msgs = st?.messages || [];
    const msgLine = msgs.length ? `<button class="msgline ${travel.msg ? "open" : ""}" data-act="msg">${icon("alert")}<span class="text">${msgs.map((m) => `<span>${esc(m)}</span>`).join("")}</span></button>` : "";
    const sev = st?.severity;
    const status = sev === "none" ? banner("green", "check", st.summary) : banner({ minor: "amber", major: "red" }[sev] || "neutral", "alert", st?.summary || "No train information");
    return header("Travel") + mark("right", status) + // The station's messages under its heading, above its departures
    `<section class="span section">${head}${msgLine}${rows.length ? `<div class="list deps">${rows.join("")}</div>` : `<div class="note">No departures listed</div>`}</section>` + mark("right", tube);
  },
  // A redrawn list starts at its top: put it back to the departure it was scrolled to
  after(root) {
    const list = root.querySelector(".list.deps");
    if (!list) return;
    const rows = [...list.children];
    const mark2 = () => list.classList.toggle("more", list.scrollTop + list.clientHeight < list.scrollHeight - 2);
    if (!list._wired) {
      list._wired = true;
      const row = travel.at && rows.find((r) => r.dataset.key === travel.at.key);
      if (row) list.scrollTop = row.offsetTop + travel.at.offset;
      list.addEventListener("scroll", () => {
        const top = [...list.children].find((r) => r.offsetTop + r.offsetHeight > list.scrollTop);
        travel.at = list.scrollTop > 0 && top ? { key: top.dataset.key, offset: list.scrollTop - top.offsetTop } : null;
        mark2();
      }, { passive: true });
    }
    const open = travel.reveal && rows.find((r) => r.dataset.key === travel.dep);
    if (open) list.scrollTop = Math.max(list.scrollTop, open.offsetTop + open.offsetHeight - list.clientHeight * 0.9);
    travel.reveal = false;
    mark2();
  },
  act(name, d) {
    if (name === "station") Object.assign(travel, { i: travel.i + 1, dep: null, msg: false, at: null });
    else if (name === "dep") {
      travel.dep = travel.dep === d.key ? null : d.key;
      travel.reveal = true;
    } else if (name === "msg") travel.msg = !travel.msg;
    else if (name === "tube") travel.tube = travel.tube === d.line ? null : d.line;
    bus.emit();
  },
  leave() {
    Object.assign(travel, { i: 0, dep: null, msg: false, tube: null, at: null });
  }
};

// src/screens/washing.js
var washing_default = {
  entities: (c) => [c.status, c.programme, c.progress, c.remaining, c.started, c.finished, c.unload],
  render(c, hass) {
    const s = hass.states[c.status];
    const active = s?.attributes.active === true;
    const out = [header("Washing"), banner(toneOf(s) || (active ? "blue" : "neutral"), "washer", s ? s.state : "Unavailable")];
    if (active && c.progress) {
      const pct = Math.max(0, Math.min(100, Number(hass.states[c.progress]?.state) || 0));
      const programme = hass.states[c.programme];
      const name = programme && !["off", "unknown", "unavailable"].includes(programme.state) ? shown(programme, hass) : "Cycle";
      out.push(`<div class="cycle"><div class="line"><span>${esc(name)}</span><span class="pct">${Math.round(pct)}%</span></div>
        <div class="progress"><span style="width: ${pct}%"></span></div></div>`);
    }
    const when = (id) => {
      const d = dateOf(hass.states[id]);
      const tz = hass.config.time_zone;
      return d && dayKey(d, tz) === dayKey(/* @__PURE__ */ new Date(), tz) ? whenOf(d, hass) : "–";
    };
    out.push(grid(2, [
      statTile("Started", when(c.started), "clock"),
      active ? statTile("Time left", c.remaining ? shown(hass.states[c.remaining], hass) : s.attributes.minutes_left != null ? `${s.attributes.minutes_left} min` : "–", "clock") : statTile("Finished", when(c.finished), "check")
    ]));
    if (s?.attributes.unload === true && c.unload) {
      out.push(button({ label: "Mark unloaded", icon: "check", service: "button.press", entity: c.unload, cls: "primary" }));
    }
    return out.join("");
  }
};

// src/screens/weather.js
var wx = { i: 0, day: null };
var NEXT_HOURS = 24;
var DAYS = 5;
var rainBanner = (a) => {
  if (!a?.available) return banner("neutral", "alert", "Rain forecast unavailable");
  if (!a.on) return banner("green", "sun", "Dry for the rest of today");
  const text = [a.intensity || "Rain", a.first && (a.first === "now" ? "now" : `from ${a.first}`)].filter(Boolean).join(" ") + (a.mm > 0 ? ` · ${num(a.mm)} mm` : "");
  return banner({ minor: "amber", major: "red" }[a.severity] || "blue", /snow/i.test(a.intensity || "") ? "snow" : "rain", text);
};
var currentWeather = (w, place, hass, graph, more) => {
  if (!w) return "";
  const night = isNight(/* @__PURE__ */ new Date(), place);
  const state = ["sunny", "clear-night"].includes(w.state) ? night ? "clear-night" : "sunny" : w.state;
  return `<div class="now has-trend">${graph}${weatherIcon(state, 0, night)}<div class="readings">
         <span class="temp">${temp(w.attributes.temperature)}</span>
         <span class="cond">${esc(hass.formatEntityState ? hass.formatEntityState(w, state) : state)}</span></div>
       <div class="place">${esc(place.name)}${more ? `<button class="round" data-act="place" aria-label="Next place">${icon("swap")}</button>` : ""}</div></div>`;
};
var weather_default = {
  entities: (c) => [...c.locations.map((l) => l.weather), c.rain, c.outdoor],
  polls: (c) => c.outdoor ? [{ key: "outdoor", every: 10 * 6e4, message: trendRequest(c.outdoor, tempTrend(c)) }] : [],
  // Every place's forecasts, so switching is instant
  subscriptions: (c) => c.locations.flatMap((l) => ["hourly", "daily"].map((type) => ({
    key: `${l.weather} ${type}`,
    message: { type: "weather/subscribe_forecast", entity_id: l.weather, forecast_type: type }
  }))),
  render(c, hass, data) {
    const home = wx.i === 0;
    const place = { latitude: hass.config.latitude, longitude: hass.config.longitude, time_zone: hass.config.time_zone, ...c.locations[wx.i] };
    const tz = place.time_zone;
    const outdoor = home && c.outdoor && data.outdoor?.[c.outdoor] ? trend(
      trendSeries(data.outdoor[c.outdoor], { ...tempTrend(c), last: Number(hass.states[c.outdoor]?.state) }),
      { kind: "line", minSpan: 4 }
    ) : "";
    const rain = hass.states[c.rain]?.attributes.locations?.find((l) => l.entity === place.weather);
    const out = [
      header("Weather"),
      c.rain ? mark("right", rainBanner(rain)) : "",
      currentWeather(hass.states[place.weather], place, hass, outdoor, c.locations.length > 1)
    ];
    const today = dayKey(/* @__PURE__ */ new Date(), tz);
    const hourly = data[`${place.weather} hourly`]?.forecast || [];
    const hoursOn = (key) => hourly.filter((h) => dayKey(new Date(h.datetime), tz) === key);
    if (wx.day && (wx.day <= today || !hoursOn(wx.day).length)) wx.day = null;
    const tomorrow = addDays(today, 1);
    const dayName = (key) => key === tomorrow ? "Tomorrow" : dateText(/* @__PURE__ */ new Date(`${key}T12:00:00Z`), "en-GB", { weekday: "long", timeZone: "UTC" });
    const hours = wx.day ? hoursOn(wx.day) : hourly.slice(0, NEXT_HOURS);
    if (hours.length) {
      const cols = hours.map(
        (h) => `<div class="hour"><span class="t">${timeOf(h.datetime, { config: place })}</span>
          ${weatherIcon(h.condition, h.precipitation, isNight(new Date(h.datetime), place))}<span class="temp">${temp(h.temperature)}</span>
          ${mm(h.precipitation)}</div>`
      );
      const head = wx.day ? `<div class="sechead"><h2>${esc(dayName(wx.day))}</h2><button class="chip" data-act="now">${icon("back")}Next hours</button></div>` : `<div class="sechead"><h2>Next hours${tz === hass.config.time_zone ? "" : " (local time)"}</h2></div>`;
      out.push(`<section class="section" data-day="${esc(`${place.name} ${wx.day || "now"}`)}">${head}<div class="card"><div class="hours">${cols.join("")}</div></div></section>`);
    }
    const daily = data[`${place.weather} daily`]?.forecast?.filter((d) => dayKey(new Date(d.datetime), tz) > today);
    if (daily?.length) {
      const rows = daily.slice(0, DAYS).map((d) => {
        const key = dayKey(new Date(d.datetime), tz);
        const tappable = hoursOn(key).length > 0;
        const inner = `<span class="name">${dayOf(d.datetime, hass)}</span>
          ${weatherIcon(d.condition, d.precipitation)}
          ${d.precipitation > 0 ? mm(d.precipitation) : "<span></span>"}
          <span class="temps"><span>${temp(d.temperature)}</span><span class="low">${temp(d.templow)}</span></span>`;
        return tappable ? `<button class="day ${wx.day === key ? "selected" : ""}" data-act="day" data-day="${key}">${inner}${icon("chevron")}</button>` : `<div class="day">${inner}<span></span></div>`;
      });
      out.push(mark("right", listCard("Next days", rows, "days")));
    }
    return out.join("");
  },
  act(name, d, hass, c) {
    if (name === "day") wx.day = wx.day === d.day ? null : d.day;
    else if (name === "now") wx.day = null;
    else if (name === "place") {
      wx.i = (wx.i + 1) % c.locations.length;
      wx.day = null;
    }
    bus.emit();
  },
  leave() {
    wx.i = 0;
    wx.day = null;
  }
};

// src/screens/index.js
var SCREENS = { clock: clock_default, energy: energy_default, entrance: entrance_default, heating: heating_default, home: home_default, lights: lights_default, music: music_default, travel: travel_default, washing: washing_default, weather: weather_default };
var placeholder = (screen) => ({
  entities: () => [],
  render: () => header(screen) + `<div class="placeholder">There's no screen with this name</div>`
});

// src/home-hub-card.js
var patch = (container, html) => {
  const tpl = document.createElement("template");
  tpl.innerHTML = html;
  const next = [...tpl.content.children];
  const prev = [...container.children];
  next.forEach((node, i) => {
    const source = node.outerHTML;
    if (prev[i] && prev[i]._source === source) return;
    node._source = source;
    if (prev[i]) prev[i].replaceWith(node);
    else container.appendChild(node);
  });
  prev.slice(next.length).forEach((node) => node.remove());
};
var HomeHubCard = class extends HTMLElement {
  setConfig(config) {
    if (!config.screen) throw new Error("home-hub-card: 'screen' is required");
    this._config = { tabs: [], ...config };
    if (config.screen === "home" && !config.tiles) this._config.tiles = tilesOf(this._config.tabs);
    this._screen = SCREENS[config.screen] || placeholder(config.screen);
    this._watched = null;
    this._unsubscribe();
    this._subscribe();
    if (this._hass) this._render();
  }
  connectedCallback() {
    this._onBus = this._onBus || (() => this._renderSoon());
    bus.on(this._onBus);
    if (this._hass && this.shadowRoot) this._renderSoon();
    this._subscribe();
    this._poll();
    this._tick();
    this._onResize = this._onResize || (() => this._fit());
    window.addEventListener("resize", this._onResize);
    requestAnimationFrame(() => this._fit());
    const strip = this.shadowRoot?.querySelector(".strip");
    if (strip) {
      strip.scrollLeft = stripState.left;
      requestAnimationFrame(() => this._revealSelected(strip));
    }
  }
  disconnectedCallback() {
    this._screen.leave?.();
    bus.off(this._onBus);
    this._unsubscribe();
    window.removeEventListener("resize", this._onResize);
    clearTimeout(this._clockTimer);
    this._clockTimer = null;
    clearTimeout(this._pollTimer);
    this._pollTimer = null;
  }
  /* One-off WebSocket requests (e.g. statistics), repeated every `every` ms while
   * the card is on screen. Results arrive in `data` under each key. */
  _poll() {
    clearTimeout(this._pollTimer);
    if (!this._hass || !this.isConnected || !this._screen.polls) return;
    const polls = this._screen.polls(this._config);
    if (!polls.length) return;
    this._data = this._data || {};
    polls.forEach(
      ({ key, message }) => this._hass.callWS(message).then((result) => {
        this._data[key] = result;
        this._renderSoon();
      }).catch((err) => console.warn("home-hub-card: request failed", message, err))
    );
    const every = Math.min(...polls.map((p) => p.every || 30 * 6e4));
    this._pollTimer = setTimeout(() => this._poll(), every);
  }
  /* Update the header clock just after each second starts, while on screen.
   * Only the clock's text changes; the rest of the screen is not redrawn. */
  _tick() {
    clearTimeout(this._clockTimer);
    if (!this.isConnected) return;
    const el = this.shadowRoot?.querySelector(".clock");
    if (el && this._hass) {
      const { time, date } = clockOf(/* @__PURE__ */ new Date(), this._hass.config.time_zone);
      el.querySelector(".time").textContent = el.classList.contains("big") ? time.slice(0, 5) : time;
      el.querySelector(".date").textContent = date;
    }
    this._clockTimer = setTimeout(() => this._tick(), 1005 - Date.now() % 1e3);
  }
  /* Subscriptions run only while the card is on screen. Home Assistant's
   * connection re-subscribes by itself after a reconnect. */
  _subscribe() {
    if (this._subs || !this._hass || !this.isConnected || !this._screen.subscriptions) return;
    this._data = {};
    this._subs = this._screen.subscriptions(this._config).map(
      ({ key, message }) => this._hass.connection.subscribeMessage((event) => {
        this._data[key] = event;
        this._renderSoon();
      }, message).catch((err) => console.warn("home-hub-card: subscription failed", message, err))
    );
  }
  _unsubscribe() {
    (this._subs || []).forEach((p) => p.then((unsub) => unsub && unsub()));
    this._subs = null;
  }
  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    this._subscribe();
    if (first) this._poll();
    const ids = [
      ...this._screen.entities(this._config),
      ...this._config.tabs.map((t) => t.alert)
    ].filter(Boolean);
    const now = ids.map((id) => hass.states[id]);
    if (this._camera) this._camera.hass = hass;
    if (this._watched && now.every((s, i) => s === this._watched[i])) return;
    this._watched = now;
    if (this.shadowRoot) this._renderSoon();
    else this._render();
  }
  /* Redraw once for everything that arrives together (e.g. Weather's eight
   * forecasts come within a few milliseconds of each other): a redraw takes
   * tens of milliseconds on a small wall panel. The wait is about one frame. */
  _renderSoon() {
    if (this._renderTimer) return;
    this._renderTimer = setTimeout(() => {
      this._renderTimer = null;
      if (this._hass) this._render();
    }, 16);
  }
  // Draw a waiting redraw straight away (after a tap)
  _renderNow() {
    if (this._renderTimer) this._render();
  }
  _render() {
    clearTimeout(this._renderTimer);
    this._renderTimer = null;
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" }).innerHTML = `<style>${STYLES}</style><div class="frame"><div class="screen"></div><div class="bar"></div></div>`;
      this.shadowRoot.addEventListener("click", (e) => this._onClick(e));
      this.shadowRoot.addEventListener("input", (e) => {
        const el = e.target.closest("[data-act]");
        if (el && this._screen.act) {
          this._screen.act(el.dataset.act, { ...el.dataset, value: el.value }, this._hass, this._config);
          this._renderNow();
        }
      });
      this.shadowRoot.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && e.target.matches("input")) e.target.blur();
      });
    }
    const c = this._config;
    const screen = this.shadowRoot.querySelector(".screen");
    patch(screen, this._screen.render(c, this._hass, this._data || {}));
    this._screen.after?.(screen);
    screen.querySelectorAll("video[data-play]").forEach((v) => {
      if (v._started) return;
      v._started = true;
      v.play().catch(() => {
        v.muted = true;
        v.play().catch(() => {
        });
      });
    });
    patch(this.shadowRoot.querySelector(".bar"), tabBar(c.tabs, c.screen, this._hass));
    this._tick();
    this._fit();
    this._syncStrip();
    this._mountCamera();
  }
  /* Size the frame to the visible space below the card's top, so the tab bar is
   * always on screen (Home Assistant's top bar may or may not be shown). */
  _fit() {
    const frame = this.shadowRoot?.querySelector(".frame");
    if (!frame || !this.isConnected) return;
    const top = frame.getBoundingClientRect().top + window.scrollY;
    const height = Math.round((window.visualViewport?.height || window.innerHeight) - Math.max(0, top));
    if (height > 200) frame.style.height = `${height}px`;
  }
  /* Tab strip: restore the shared scroll position on a newly drawn strip, bring the
   * selected tab into view if it's hidden, and keep the fades and edge markers current. */
  _syncStrip() {
    const strip = this.shadowRoot?.querySelector(".strip");
    if (!strip) return;
    if (!strip._wired) {
      strip._wired = true;
      strip.scrollLeft = stripState.left;
      strip.addEventListener("scroll", () => {
        stripState.left = strip.scrollLeft;
        this._markStrip(strip);
      }, { passive: true });
      strip.addEventListener("wheel", (e) => {
        if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
        e.preventDefault();
        const tab = strip.querySelector(".tab");
        strip.scrollBy({ left: Math.sign(e.deltaY) * (tab ? tab.offsetWidth : 100), behavior: "smooth" });
      }, { passive: false });
      requestAnimationFrame(() => {
        this._revealSelected(strip);
        this._markStrip(strip);
      });
    }
    this._markStrip(strip);
  }
  _revealSelected(strip) {
    if (!strip.clientWidth) return;
    const tab = strip.querySelector(".tab.selected");
    if (!tab) {
      if (strip.scrollLeft > 0) strip.scrollTo({ left: 0, behavior: "smooth" });
      return;
    }
    const step = tab.offsetWidth + parseFloat(getComputedStyle(strip).columnGap || 0);
    const left = tab.offsetLeft;
    const right = left + tab.offsetWidth;
    if (left < strip.scrollLeft) strip.scrollTo({ left: Math.max(0, left - step), behavior: "smooth" });
    else if (right > strip.scrollLeft + strip.clientWidth) {
      strip.scrollTo({ left: right + step - strip.clientWidth, behavior: "smooth" });
    }
  }
  _markStrip(strip) {
    if (!strip.clientWidth) return;
    const wrap = strip.parentElement;
    const start = strip.scrollLeft;
    const end = start + strip.clientWidth;
    const hidden = { left: [], right: [] };
    for (const tab of strip.querySelectorAll(".tab")) {
      const left = tab.offsetLeft;
      if (left + tab.offsetWidth <= start + 2) hidden.left.push(tab);
      else if (left >= end - 2) hidden.right.push(tab);
    }
    strip.classList.toggle("more-left", hidden.left.length > 0);
    strip.classList.toggle("more-right", hidden.right.length > 0);
    for (const side of ["left", "right"]) {
      const tones = hidden[side].map((t) => ["red", "amber"].find((c) => t.classList.contains(c)));
      const tone = ["red", "amber"].find((c) => tones.includes(c)) || "";
      wrap.querySelector(`.edge.${side}`).className = `edge ${side} ${tone}`;
    }
  }
  _onClick(e) {
    const tab = e.target.closest("a[data-nav]");
    if (tab) {
      e.preventDefault();
      history.pushState(null, "", tab.getAttribute("href"));
      window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
      return;
    }
    const act = e.target.closest("button[data-act]");
    if (act && this._screen.act) {
      const scroll = act.dataset.act === "open" || act.dataset.act === "back";
      this._screen.act(act.dataset.act, { ...act.dataset }, this._hass, this._config);
      this._renderNow();
      if (scroll) this.shadowRoot.querySelector(".screen").scrollTop = 0;
      else if ("top" in act.dataset) this.shadowRoot.querySelector(".screen").scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const btn = e.target.closest("[data-service]");
    if (btn) {
      const [domain, service] = btn.dataset.service.split(".");
      this._hass.callService(domain, service, { entity_id: btn.dataset.entity.split(",") });
    }
  }
  /* The live stream is Home Assistant's own picture-entity card, created once
   * and mounted into the screen's camera slot. */
  async _mountCamera() {
    const slot = this.shadowRoot.querySelector(".camera-slot");
    if (!slot || slot.firstElementChild || !this._config.camera) return;
    if (!this._camera) {
      const helpers = await window.loadCardHelpers();
      this._camera = helpers.createCardElement({
        type: "picture-entity",
        entity: this._config.camera,
        camera_view: "live",
        show_name: false,
        show_state: false,
        fit_mode: "cover",
        aspect_ratio: "4:3",
        tap_action: { action: "none" },
        hold_action: { action: "none" }
      });
      this._camera.hass = this._hass;
    }
    if (!slot.firstElementChild) slot.appendChild(this._camera);
  }
  getCardSize() {
    return 20;
  }
};
if (!customElements.get("home-hub-card")) customElements.define("home-hub-card", HomeHubCard);
