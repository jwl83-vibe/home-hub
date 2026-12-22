import { bus } from "../lib/bus.js";
import { banner, esc, header, mark, section } from "../lib/html.js";
import { icon } from "../lib/icons.js";

/* Travel: which station's departures show (index into the trains entity's `stations`,
 * home first). The switch button steps through them; leaving the tab goes back home. */
const travel = { i: 0, dep: null, msg: false, tube: null, at: null, reveal: false };

// dep: the open departure; msg: messages open; tube: the open line; at: the departure at the
// top of the scrolled list {key, offset} (null: the top); reveal: scroll to the one just opened

/* TfL line colours (official), by the line names in sensor.home_hub_tube; the light
 * ones take dark text. */
const TUBE_COLOURS = {
  Bakerloo: "#B36305", Central: "#E32017", Circle: "#FFD300", District: "#00782A", DLR: "#00A4A7",
  Elizabeth: "#6950A1", "Hammersmith & City": "#F3A9BB", Jubilee: "#A0A5A9", Metropolitan: "#9B0056",
  Northern: "#000000", Piccadilly: "#003688", Victoria: "#0098D4", "Waterloo & City": "#95CDBA",
};

const TUBE_DARK_TEXT = new Set(["Circle", "Hammersmith & City", "Waterloo & City", "Jubilee"]);

/* Tube section: one small tile per line with problems, or a one-line note */
const tubeSection = (s, open) => {
  if (!s) return "";
  const lines = s.attributes.lines || [];
  if (!lines.length) {
    return section("Tube", `<div class="note">${s.attributes.available === false ? "Tube status unavailable" : "Good service on all lines"}</div>`);
  }
  // The open line moves to the top, full width, so it doesn't split the other tiles
  const ordered = open ? [...lines.filter((l) => l.line === open), ...lines.filter((l) => l.line !== open)] : lines;
  const tiles = ordered.map((l) => {
    const isOpen = open === l.line && l.detail;
    return `<button class="line-tile ${TUBE_DARK_TEXT.has(l.line) ? "dark-text" : ""} ${isOpen ? "open" : ""}" data-act="tube" data-line="${esc(l.line)}"
       style="background: ${TUBE_COLOURS[l.line] || "#555a64"}">
       <span class="name">${esc(l.line)}</span><span class="status">${esc(l.status)}</span>${
       isOpen ? `<span class="detail">${esc(l.detail)}</span>` : ""}</button>`;
  });
  return section("Tube", `<div class="lines">${tiles.join("")}</div>`);
};


export default {
  entities: (c) => [c.trains, c.tube],
  render(c, hass) {
    const tube = tubeSection(hass.states[c.tube], travel.tube);
    if (!c.trains) return header("Travel") + tube; // Tube only
    const s = hass.states[c.trains];
    // Each station: {station, departures, severity, summary}, home first
    const stations = s?.attributes.stations || [];
    if (travel.i >= stations.length) travel.i = 0;
    const st = stations[travel.i];
    const deps = st?.departures || [];
    // Title, with the switch to the next station when there's more than one
    const head = `<div class="sechead"><h2>${esc(st?.station ? `Departures from ${st.station}` : "Departures")}</h2>${
      stations.length > 1 ? `<button class="round" data-act="station" aria-label="Next station">${icon("swap")}</button>` : ""}</div>`;
    // "This service has been delayed by …" -> "Delayed by …" (display wording only)
    const reasonOf = (r) => (r || "").replace(/^This (service|train) has been (delayed|cancelled)/i, (m, a, b) => b[0].toUpperCase() + b.slice(1));
    const rows = deps.map((d) => {
      const key = `${d.time} ${d.destination}`; // stays on the same train when the list refreshes
      const info = [d.operator, d.origin && `from ${d.origin}`, d.coaches && `${d.coaches} coaches`].filter(Boolean).join(" · ");
      const more = d.reason || info;
      const open = more && travel.dep === key;
      const cells = `<span class="time ${d.kind === "cancelled" ? "cancelled" : ""}">${esc(d.time)}</span>
        <span class="dest">${esc(d.destination)}</span>
        ${d.platform ? `<span class="plat">${esc(d.platform)}</span>` : "<span></span>"}
        <span class="status ${esc(d.kind)}">${esc(d.status)}</span>`;
      const row = (html) => `<div class="row" data-key="${esc(key)}">${html}</div>`;
      if (!more) return row(`<div class="dep">${cells}<span></span></div>`);
      return row(`<button class="dep ${open ? "open" : ""}" data-act="dep" data-key="${esc(key)}">${cells}${icon("chevron")}</button>` +
        (open ? `<div class="dep-more">${d.reason ? `<span class="reason">${esc(reasonOf(d.reason))}</span>` : ""}${
          info ? `<span>${esc(info)}</span>` : ""}</div>` : ""));
    });
    const msgs = st?.messages || [];
    const msgLine = msgs.length
      ? `<button class="msgline ${travel.msg ? "open" : ""}" data-act="msg">${icon("alert")}<span class="text">${
          msgs.map((m) => `<span>${esc(m)}</span>`).join("")}</span></button>`
      : "";
    // Banner from the station's severity (packages/): unknown is grey (no trains overnight, no information)
    const sev = st?.severity;
    const status = sev === "none" ? banner("green", "check", st.summary)
      : banner({ minor: "amber", major: "red" }[sev] || "neutral", "alert", st?.summary || "No train information");
    return (
      header("Travel") + mark("right", status) +
      // The station's messages under its heading, above its departures
      `<section class="span section">${head}${msgLine}${rows.length ? `<div class="list deps">${rows.join("")}</div>`
        : `<div class="note">No departures listed</div>`}</section>` +
      mark("right", tube)
    );
  },
  // A redrawn list starts at its top: put it back to the departure it was scrolled to
  after(root) {
    const list = root.querySelector(".list.deps");
    if (!list) return;
    const rows = [...list.children];
    const mark = () => list.classList.toggle("more", list.scrollTop + list.clientHeight < list.scrollHeight - 2);
    if (!list._wired) {
      list._wired = true;
      const row = travel.at && rows.find((r) => r.dataset.key === travel.at.key);
      if (row) list.scrollTop = row.offsetTop + travel.at.offset;
      list.addEventListener("scroll", () => {
        const top = [...list.children].find((r) => r.offsetTop + r.offsetHeight > list.scrollTop);
        travel.at = list.scrollTop > 0 && top ? { key: top.dataset.key, offset: list.scrollTop - top.offsetTop } : null;
        mark();
      }, { passive: true });
    }
    const open = travel.reveal && rows.find((r) => r.dataset.key === travel.dep);
    if (open) list.scrollTop = Math.max(list.scrollTop, open.offsetTop + open.offsetHeight - list.clientHeight * 0.9); // clear of the fade
    travel.reveal = false;
    mark();
  },
  act(name, d) {
    if (name === "station") Object.assign(travel, { i: travel.i + 1, dep: null, msg: false, at: null }); // wraps to the first in render
    else if (name === "dep") { travel.dep = travel.dep === d.key ? null : d.key; travel.reveal = true; }
    else if (name === "msg") travel.msg = !travel.msg;
    else if (name === "tube") travel.tube = travel.tube === d.line ? null : d.line;
    bus.emit();
  },
  leave() { Object.assign(travel, { i: 0, dep: null, msg: false, tube: null, at: null }); },
};
