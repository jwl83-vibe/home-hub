import { button, grid, header, mark, section, tile } from "../lib/html.js";
import { lightKey, lightState, stepMode, switchLights } from "../lib/lights.js";

/* Lights: one tile per light (see lightState); tap switches it or steps its mode. */
export default {
  entities: (c) => (c.lights || []).flatMap((l) => [l.entity, l.mode]),
  render(c, hass) {
    const lightTile = (l) => {
      const st = lightState(l, hass);
      return tile({
        icon: "bulb",
        name: l.name || hass.states[l.entity]?.attributes.friendly_name || l.entity,
        status: st.label, tone: st.tone, busy: st.busy,
        act: st.value && "light", entity: lightKey(l),
      });
    };
    // Lights with a mode (outdoor lights with a motion sensor) are kept apart and
    // aren't touched by All on / All off.
    const indoor = (c.lights || []).filter((l) => !l.mode);
    const outdoor = (c.lights || []).filter((l) => l.mode);
    const shownAs = indoor.map((l) => lightState(l, hass).value).filter(Boolean);
    return (
      header("Lights") +
      grid(2, indoor.map(lightTile), "span tiles") +
      (shownAs.length
        ? grid(2, [
            button({ label: "All on", icon: "bulb", act: "all-on", disabled: !shownAs.includes("off") }),
            button({ label: "All off", icon: "close", act: "all-off", disabled: !shownAs.includes("on") }),
          ], "right")
        : "") +
      (outdoor.length ? mark("right", section("Outdoor", grid(2, outdoor.map(lightTile), "tiles"))) : "")
    );
  },
  act(name, d, hass, c) {
    const lights = c.lights || [];
    if (name === "light") {
      const l = lights.find((x) => lightKey(x) === d.entity);
      if (l?.mode) stepMode(hass, l);
      else if (l) switchLights(hass, [l.entity], lightState(l, hass).value === "on" ? "off" : "on");
    } else {
      const to = name === "all-on" ? "on" : "off";
      const ids = lights.filter((l) => !l.mode && ![undefined, to].includes(lightState(l, hass).value)).map((l) => l.entity);
      if (ids.length) switchLights(hass, ids, to);
    }
  },
};
