import { bus } from "../lib/bus.js";
import { dateOf, whenOf } from "../lib/format.js";
import { esc, grid, header, mark, statTile } from "../lib/html.js";
import { icon } from "../lib/icons.js";
import { clipOf, clipWhen, door, folderKey, isTodayFolder, playClip, recDays, recentSection, stampOf } from "../lib/recordings.js";

/* Placeholder for the live camera; the element mounts the stream into it. */
const cameraSlot = () => `<div class="camera-slot"></div>`;

/* Entrance: live camera, last ring and last presence. While the doorbell has
 * just rung (the status entity's `ringing`), a countdown runs along the top
 * edge for ring_seconds (the doorbell automation's delay) and Last ring is
 * highlighted. */
export default {
  entities: (c) => [c.last_ring, c.last_presence, c.status],
  render(c, hass) {
    const tz = hass.config.time_zone;
    const when = (id) => {
      const d = dateOf(hass.states[id]);
      return d ? whenOf(d, hass) : "–";
    };
    const ring = dateOf(hass.states[c.last_ring]);
    const total = c.ring_seconds || 60;
    const elapsed = ring ? (Date.now() - ring) / 1000 : total;
    const ringing = hass.states[c.status]?.attributes.ringing === true && elapsed < total;
    if (ringing) door.clip = null; // a new ring shows the live view
    // Tiles play the clip covering their moment (when there are recordings)
    const tileAct = (id) => {
      const d = dateOf(hass.states[id]);
      return c.recordings && d ? `data-act="clip" data-at="${stampOf(d, tz)}"` : "";
    };
    const clip = door.clip;
    const view = clip
      ? `<div class="player"><video src="${esc(clip.url)}" controls playsinline data-play></video>
           <div class="clipinfo"><span class="what">${clip.ring ? "Ring" : "Person"} · ${esc(clipWhen(clip.start, hass))}</span>
             <button class="chip" data-act="live">${icon("back")}Live</button></div></div>`
      : cameraSlot();
    return (
      header("Entrance") +
      (ringing
        ? `<div class="right countdown"><span style="animation-duration: ${total}s; animation-delay: -${Math.max(0, elapsed).toFixed(1)}s"></span></div>`
        : "") +
      mark("span", view) +
      mark("right", grid(2, [
        statTile("Last ring", when(c.last_ring), "clock", ringing ? "active" : "", tileAct(c.last_ring)),
        statTile("Last presence", when(c.last_presence), "person", "", tileAct(c.last_presence)),
      ])) +
      (door.note ? `<div class="right note small">${esc(door.note)}</div>` : "") +
      (c.recordings ? mark("right", recentSection(c, hass)) : "")
    );
  },
  async act(name, d, hass, c) {
    if (name === "live") { door.clip = null; door.note = ""; }
    else if (name === "play") return playClip(hass, clipOf({ media_content_id: d.id, title: d.title }));
    else if (name === "clip") {
      // The clip whose span covers the moment (15 s either side), in that day's folder
      const at = d.at, pad = (t, s) => String(Number(t) + s);
      const key = folderKey(`${at.slice(0, 4)}-${at.slice(4, 6)}-${at.slice(6, 8)}`);
      const day = recDays(hass, c.recordings).find((x) => x.title.trim() === key);
      let items = day && door.lists[day.media_content_id];
      if (day && (!items || isTodayFolder(day, hass))) {
        const r = await hass.callWS({ type: "media_source/browse_media", media_content_id: day.media_content_id }).catch(() => null);
        if (r) { items = door.lists[day.media_content_id] = r.children || []; door.at[day.media_content_id] = Date.now(); }
      }
      const hit = (items || []).map(clipOf).find((x) => x.start <= pad(at, 15) && pad(x.end, 15) >= at);
      if (hit) return playClip(hass, hit);
      door.note = "No recording found for that moment";
    }
    bus.emit();
    return null;
  },
  leave() { door.clip = null; door.note = ""; },
};
