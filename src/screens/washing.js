import { dateOf, dayKey, shown, whenOf } from "../lib/format.js";
import { banner, button, esc, grid, header, statTile, toneOf } from "../lib/html.js";

/* Washing: status banner, the cycle in progress, and start and finish times. */
export default {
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
    // Only today's start and finish; an older one would just be noise
    const when = (id) => {
      const d = dateOf(hass.states[id]);
      const tz = hass.config.time_zone;
      return d && dayKey(d, tz) === dayKey(new Date(), tz) ? whenOf(d, hass) : "–";
    };
    out.push(grid(2, [
      statTile("Started", when(c.started), "clock"),
      active ? statTile("Time left", c.remaining ? shown(hass.states[c.remaining], hass)
               : s.attributes.minutes_left != null ? `${s.attributes.minutes_left} min` : "–", "clock")
             : statTile("Finished", when(c.finished), "check"),
    ]));
    // Within 6 hours of a finished cycle (the status sensor's `unload`)
    if (s?.attributes.unload === true && c.unload) {
      out.push(button({ label: "Mark unloaded", icon: "check", service: "button.press", entity: c.unload, cls: "primary" }));
    }
    return out.join("");
  },
};
