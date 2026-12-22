import { icon } from "./icons.js";

/* Building blocks: each returns an HTML string */
export const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/* Screen title with the clock on the right (the element fills in and ticks the clock) */
export const header = (title) =>
  `<div class="header"><h1>${esc(title)}</h1><div class="clock"><span class="time"></span><span class="date"></span></div></div>`;

/* tone: green | amber | red | blue | neutral */
export const banner = (tone, iconName, text) =>
  `<div class="banner ${tone}" role="status"><span class="dot">${icon(iconName)}</span>
     <span class="text">${esc(text)}</span></div>`;

/* Adds classes to a block's first tag, e.g. mark("right", html): its place in landscape */
export const mark = (cls, html) => (html ? html.replace('class="', `class="${cls} `) : html);

/* A titled section around any content */
export const section = (title, content) => `<section class="section"><h2>${esc(title)}</h2>${content}</section>`;

/* rows: array of HTML strings; cls: optional extra class for the list */
export const listCard = (title, rows, cls = "") =>
  section(title, `<div class="list ${cls}">${rows.map((r) => `<div class="row">${r}</div>`).join("")}</div>`);

/* A grid of tiles; cols: number of columns. cls "tiles": 4 columns in landscape */
export const grid = (cols, items, cls = "") =>
  `<div class="grid ${cls}" style="grid-template-columns: repeat(${cols}, minmax(0, 1fr))">${items.join("")}</div>`;

/* Tapping an element with data-service="domain.service" calls it for data-entity
 * (handled once in the element). */
const action = (service, entity) => (service ? `data-service="${esc(service)}" data-entity="${esc(entity)}"` : "");

/* Link to another screen of this dashboard (handled once in the element) */
export const link = (screen) => `href="/${esc(location.pathname.split("/")[1])}/${esc(screen)}" data-nav`;

/* A function tile: icon, name, one-line status. tone: "" | on | amber | red | blue | unavailable.
 * screen: opens that screen; service + entity: calls the action on tap. */
/* busy: a command is waiting for the device */
export const spinner = (busy) => (busy ? `<i class="busy" role="status" aria-label="Waiting for the device"></i>` : "");

export const tile = ({ icon: ic, name, status, tone = "", service, entity, screen, act, busy = false }) => {
  const tag = screen ? "a" : service || act ? "button" : "div";
  const attrs = screen ? link(screen) : act ? `data-act="${esc(act)}" data-entity="${esc(entity)}"` : action(service, entity);
  return `<${tag} class="tile ${tone}" ${attrs}><span class="ic">${icon(ic)}</span>
    <span class="words"><span class="name">${esc(name)}</span><span class="status">${esc(status)}</span></span>${spinner(busy)}</${tag}>`;
};

/* An action button: label, icon; service + entity (comma-separated for several);
 * or act (a screen action); disabled when it would do nothing. cls: "" | primary */
export const button = ({ label, icon: ic, service, entity, act, disabled = false, cls = "" }) =>
  `<button class="button ${cls}" ${disabled ? "disabled" : act ? `data-act="${esc(act)}"` : action(service, entity)}>${ic ? icon(ic) : ""}${esc(label)}</button>`;

/* A stat tile: small label (optional icon), large value */
/* act: optional data-act attributes (e.g. 'data-act="clip" data-at="…"'): the tile becomes a button */
export const statTile = (label, value, ic, cls = "", act = "") => {
  const tag = act ? "button" : "div";
  return `<${tag} class="stat ${cls}" ${act}><span class="label">${ic ? icon(ic) : ""}${esc(label)}</span>
     <span class="value">${esc(value)}</span></${tag}>`;
};

/* A sensor's severity attribute (set in packages/) -> banner and tab tone */
export const toneOf = (s) => ({ active: "blue", minor: "amber", major: "red" })[s?.attributes.severity];

/* Tint for a tab or tile from its alert entity: the severity if it has one,
 * otherwise `tint` (default blue) while the entity is on. */
export const alertTone = (s, tint) => {
  if (!s) return "";
  if (s.attributes.severity) return toneOf(s) || "";
  return s.state === "on" ? tint || "blue" : "";
};
