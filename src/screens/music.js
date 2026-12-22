import { bus } from "../lib/bus.js";
import { banner, esc, header } from "../lib/html.js";
import { icon } from "../lib/icons.js";
import { player } from "../lib/player.js";

/* Radio browsing: where we are (a stack of folders), what's been fetched, the search
 * text and how many rows to show. Kept for the page, so the screen reopens in place. */
const music = { stack: [], cache: {}, loading: {}, failed: {}, filter: "", limit: 50 };

const PAGE = 50;

const browse = (hass, id) => {
  if (music.cache[id] || music.loading[id] || music.failed[id]) return;
  music.loading[id] = true;
  hass.callWS({ type: "media_source/browse_media", media_content_id: id })
    .then((r) => { music.cache[id] = r.children || []; })
    .catch((err) => { console.warn("home-hub-card: browse failed", id, err); music.failed[id] = true; })
    .finally(() => { delete music.loading[id]; bus.emit(); });
};

const fold = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/* Music: internet radio (Radio Browser) played on this device. Now playing at the
 * top, then folders -> stations. The root splits the source's own folders from
 * its countries; long lists get a search box and are shown 50 at a time. */
export default {
  entities: () => [],
  render(c, hass) {
    const root = c.source || "media-source://radio_browser";
    const here = music.stack[music.stack.length - 1] || { id: root, title: "Radio" };
    // "By Country" isn't a real folder: the source lists its countries at the top level
    const COUNTRIES = `${root}#countries`;
    const isCountry = (it) => it.media_content_id.includes("/country/");
    const source = here.id === COUNTRIES ? root : here.id;
    browse(hass, source);

    // Now playing
    const st = player.state;
    const p = player.item;
    const np = p
      ? `<div class="banner np ${st === "error" ? "red" : st === "stopped" ? "neutral" : "blue"}" role="status">
           <span class="dot">${icon(st === "error" ? "alert" : "music")}</span>
           <span class="text"><span>${esc(p.title)}</span><span class="sub">${
             { playing: "Playing", loading: "Connecting…", stopped: "Stopped", error: "Couldn't play this station" }[st]}</span></span>
           ${st === "stopped" || st === "error" ? "" : `<button class="round" data-act="vol" data-step="-0.1" aria-label="Quieter">${icon("minus")}</button>
             <span class="vol">${Math.round(player.volume * 100)}%</span>
             <button class="round" data-act="vol" data-step="0.1" aria-label="Louder">${icon("plus")}</button>`}
           ${st === "playing" || st === "loading"
             ? `<button class="round primary" data-act="stop" aria-label="Stop">${icon("stop")}</button>`
             : `<button class="round primary" data-act="replay" aria-label="Play">${icon("play")}</button>`}
         </div>`
      : banner("neutral", "music", "Nothing playing");

    const crumbs = music.stack.length
      ? `<div class="crumbs"><button class="round" data-act="back" aria-label="Back">${icon("back")}</button><h2>${esc(here.title)}</h2></div>`
      : `<div class="crumbs"><h2>Radio</h2></div>`;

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
      // The search box's HTML doesn't change while typing, so it keeps focus
      return `<div class="search" data-level="${esc(here.id)}">${icon("search")}<input type="search" data-act="filter"
                placeholder="Search ${esc(label)}" autocomplete="off" enterkeyhint="search"></div>` +
        (hits.length ? list(hits.slice(0, music.limit).map(row)) : `<div class="note">No matches</div>`) +
        (more > 0 ? `<button class="button" data-act="more">Show ${Math.min(more, PAGE)} more (${more} left)</button>` : "");
    };

    let body;
    if (!music.stack.length) {
      const folders = items.filter((it) => !isCountry(it));
      // Local stations first, as they're what's wanted most; By Country last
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
    const reset = () => { music.filter = ""; music.limit = PAGE; };
    if (name === "open") { music.stack.push({ id: d.id, title: d.title }); reset(); }
    else if (name === "back") { music.stack.pop(); reset(); }
    else if (name === "filter") { music.filter = d.value; music.limit = PAGE; }
    else if (name === "more") music.limit += PAGE;
    else if (name === "play") return player.play(hass, { id: d.id, title: d.title });
    else if (name === "replay" && player.item) return player.play(hass, player.item);
    else if (name === "stop") return player.stop();
    else if (name === "vol") return player.step(Number(d.step));
    bus.emit();
    return null;
  },
};
