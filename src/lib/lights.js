import { NO_REPLY, commands } from "./commands.js";

/* A light's display state: { label, tone, on, busy }. A light with a `mode` select (e.g. an
 * outdoor light's Sensor / always-on / off mode) shows the mode, named through `modes`. */
export const lightKey = (l) => l.mode || l.entity;

export const lightState = (l, hass) => {
  const real = hass.states[lightKey(l)]?.state;
  if (l.mode ? !real || ["unknown", "unavailable"].includes(real) : !["on", "off"].includes(real)) {
    return { label: "Unavailable", tone: "unavailable" };
  }
  const held = commands.get(lightKey(l), hass);
  const value = held?.value ?? real;
  const name = l.mode ? (l.modes || {})[value] || value : value === "on" ? "On" : "Off";
  return { value, label: commands.failed(lightKey(l)) ? NO_REPLY : name, on: name === "On", busy: !!held?.busy,
           tone: name === "On" ? "on" : l.mode && name === "Sensor" ? "blue" : "" };
};

/* Switch plain lights on or off with one command */
export const switchLights = (hass, ids, value) => {
  const sent = hass.callService("light", `turn_${value}`, { entity_id: ids });
  ids.forEach((id) => commands.set(id, value, { kind: "light", matches: (h) => h.states[id]?.state === value, send: () => sent }));
};

/* Step an outdoor light to its next mode, from what's shown */
export const stepMode = (hass, l) => {
  const opts = hass.states[l.mode]?.attributes.options || [];
  if (!opts.length) return;
  const option = opts[(opts.indexOf(lightState(l, hass).value) + 1) % opts.length];
  commands.set(l.mode, option, { kind: "mode", matches: (h) => h.states[l.mode]?.state === option,
    send: () => hass.callService("select", "select_option", { entity_id: l.mode, option }) });
};
