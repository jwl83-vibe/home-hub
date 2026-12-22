/* Heating: the zone the controls act on, and each zone's last good reading */
export const heat = { sel: null, last: {} };

/* A zone's state. The Bosch integration sometimes loses a zone's values for a minute or
 * so (no target, and "manual" whatever the mode); the last good reading is kept then. */
export const zoneState = (id, hass) => {
  const s = hass.states[id];
  // Many thermostats have no target while off
  if (!s || ["unavailable", "off"].includes(s.state) || s.attributes.temperature != null) return (heat.last[id] = s);
  return heat.last[id]?.attributes.temperature != null ? heat.last[id] : null;
};

/* Heating zones in list order: the main zone first, then the others */
export const heatZones = (c) => [c.main, ...(c.zones || [])].filter(Boolean);

/* What a thermostat can do: follow its own schedule ("auto"), boost, and its smallest step */
export const can = (a) => ({ auto: (a?.hvac_modes || []).includes("auto"), boost: (a?.preset_modes || []).includes("boost"),
                      step: Math.max(0.5, a?.target_temp_step || 0.5) });

export const heatWord = (a) => ({ heating: "Heating", preheating: "Heating", idle: "Idle", cooling: "Cooling", off: "Off" })[a?.hvac_action];
