import { heatWord, zoneState } from "../lib/climate.js";
import { num, shown, temp } from "../lib/format.js";
import { alertTone, grid, header, tile } from "../lib/html.js";
import { lightState } from "../lib/lights.js";
import { localOf } from "../lib/player.js";

/* Home: one tile per function, from the tab list (or `tiles`, to list them separately). Each tile shows its status entity's `status`
 * attribute or its state, opens its screen, and is tinted by its alert entity. */
export default {
  entities: (c) =>
    (c.tiles || []).flatMap((t) => [t.status, t.alert, t.temperature, t.climate, ...(t.count_on || []).flatMap((l) => [l.entity, l.mode])]),
  render(c, hass) {
    const statusOf = (t) => {
      if (t.climate) { // a thermostat: its temperature and what it's doing
        const s = zoneState(t.climate, hass);
        if (!s || s.state === "unavailable") return "–";
        const now = s.attributes.current_temperature;
        return [now != null && `${num(now)}°`, heatWord(s.attributes)].filter(Boolean).join(" · ");
      }
      if (t.count_on) {
        const on = t.count_on.filter((l) => lightState(l, hass).on).length;
        return on ? `${on} on` : "All off";
      }
      if (t.local) return localOf(t.local).status;
      if (!t.status) return t.text || "";
      const s = hass.states[t.status];
      const text = s?.attributes.status ?? shown(s, hass);
      // temperature: a weather entity whose current temperature leads the line
      const w = t.temperature && hass.states[t.temperature];
      const lead = w?.attributes.temperature != null ? `${temp(w.attributes.temperature)} · ` : "";
      return lead + (t.prefix || "") + text;
    };
    const tiles = (c.tiles || []).map((t) =>
      tile({ icon: t.icon, name: t.name, status: statusOf(t), tone: alertTone(hass.states[t.alert]) || localOf(t.local).tone, screen: t.screen })
    );
    return header("Home") + grid(2, tiles, "tiles");
  },
};
