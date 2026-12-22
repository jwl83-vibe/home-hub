import { bus } from "./bus.js";
import { dateParts, dateText, dayKey } from "./format.js";
import { esc, listCard, section } from "./html.js";
import { icon } from "./icons.js";

/* Entrance recordings (Reolink, through Home Assistant's media browser). `recordings` is
 * the camera's folder of days; each day lists clips titled "19:13:07 0:01:27 Motion Person
 * Doorbell", whose ids end in "|<start>|<end>" (YYYYMMDDhhmmss, local time). Lists are
 * cached: the list of days and today's clips for a minute, earlier days for good.
 * door.clip is the clip playing in the camera's place (null = live). */
export const door = { lists: {}, at: {}, loading: {}, failed: {}, clip: null, note: "" };

const RECENT = 5;

const recList = (hass, id, maxAge) => {
  const fresh = door.at[id] && (maxAge == null || Date.now() - door.at[id] < maxAge);
  const resting = Date.now() - (door.failed[id] || 0) < 30e3; // a failed fetch is retried after 30 s
  if (!fresh && !resting && !door.loading[id]) {
    door.loading[id] = true;
    hass.callWS({ type: "media_source/browse_media", media_content_id: id })
      .then((r) => { door.lists[id] = r.children || []; door.at[id] = Date.now(); delete door.failed[id]; })
      .catch((err) => { console.warn("home-hub-card: recordings", id, err); door.failed[id] = Date.now(); })
      .finally(() => { delete door.loading[id]; bus.emit(); setTimeout(() => bus.emit(), 31e3); });
  }
  return door.lists[id];
};

// A clip: {id, title, start, end (YYYYMMDDhhmmss), length ("1:27"), ring, person}
export const clipOf = (it) => {
  const [start, end] = it.media_content_id.split("|").slice(-2);
  const [, len = "", ...tags] = it.title.trim().split(/\s+/);
  return { id: it.media_content_id, title: it.title, start, end, length: len.replace(/^0:0?/, ""),
           ring: tags.includes("Doorbell"), person: tags.includes("Person") };
};

// A moment as the camera's local "YYYYMMDDhhmmss"
export const stampOf = (date, tz) => {
  const p = dateParts(date, "en-GB", { timeZone: tz, hourCycle: "h23",
    year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" });
  return `${p.year}${p.month}${p.day}${p.hour}${p.minute}${p.second}`;
};

// "Today 19:13", "Fri 18:38" or "3 Dec", from a clip's start
export const clipWhen = (start, hass) => {
  const key = `${start.slice(0, 4)}-${start.slice(4, 6)}-${start.slice(6, 8)}`;
  const time = `${start.slice(8, 10)}:${start.slice(10, 12)}`;
  const today = dayKey(new Date(), hass.config.time_zone);
  const noon = new Date(`${key}T12:00:00Z`);
  if (key === today) return `Today ${time}`;
  if (new Date(`${today}T12:00:00Z`) - noon < 6 * 864e5) return `${dateText(noon, "en-GB", { weekday: "short", timeZone: "UTC" })} ${time}`;
  return dateText(noon, "en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
};

// Day folders are titled "2026/12/1" (not zero-padded). folderKey: "YYYY-MM-DD" -> that title
export const folderKey = (key) => key.split("-").map(Number).join("/");

const folderDate = (day) => day.title.trim().split("/").map((n) => n.padStart(2, "0")).join("-");

// The day folders, newest first
export const recDays = (hass, root) =>
  (recList(hass, root, 10 * 60e3) || []).slice().sort((a, b) => folderDate(b).localeCompare(folderDate(a)));

export const isTodayFolder = (day, hass) => day.title.trim() === folderKey(dayKey(new Date(), hass.config.time_zone));

export const playClip = async (hass, clip) => {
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

/* Recent: the last RECENT ring and person clips, newest first, looking back up to a week */
export const recentSection = (c, hass) => {
  const found = [];
  let pending = false;
  for (const day of recDays(hass, c.recordings).slice(0, 7)) {
    const items = recList(hass, day.media_content_id, isTodayFolder(day, hass) ? 60e3 : null);
    if (!items) { pending = true; break; }
    found.push(...items.map(clipOf).filter((x) => x.ring || x.person).reverse());
    if (found.length >= RECENT) break;
  }
  const rows = found.slice(0, RECENT).map((x) =>
    `<button class="clip ${x.ring ? "ring" : ""} ${door.clip?.id === x.id ? "selected" : ""}" data-act="play" data-top
       data-id="${esc(x.id)}" data-title="${esc(x.title)}">
       ${icon(x.ring ? "doorbell" : "person")}<span class="kind">${x.ring ? "Ring" : "Person"}</span>
       <span class="at">${esc(clipWhen(x.start, hass))}</span><span class="len">${esc(x.length)}</span></button>`);
  if (rows.length) return listCard("Recent", rows);
  const failed = door.failed[c.recordings] || Object.keys(door.failed).length;
  return section("Recent", `<div class="note small">${failed ? "Couldn't load recordings"
    : pending || !door.at[c.recordings] ? "Loading…" : "No recordings this week"}</div>`);
};
