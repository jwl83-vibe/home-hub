import { bus } from "../lib/bus.js";
import { can, heat, heatWord, heatZones, zoneState } from "../lib/climate.js";
import { NO_REPLY, commands } from "../lib/commands.js";
import { num } from "../lib/format.js";
import { banner, esc, header, spinner, toneOf } from "../lib/html.js";
import { icon } from "../lib/icons.js";
import { historyOf, stepsOf, tempTrend, trend, trendRequest, trendSeries } from "../lib/trend.js";

/* Heating: the selected zone (temperature, mode, target and boost over its 12-hour
 * line), a slim boiler row, then every zone (tap one to control it). */
export default {
  entities: (c) => [c.boiler, c.schedule, ...heatZones(c).map((z) => z.entity)],
  // Each zone's recent temperature (5-minute means), for the trend lines
  polls: (c) => {
    const ids = heatZones(c).map((z) => z.history).filter(Boolean);
    return ids.length ? [{ key: "temps", every: 10 * 60e3, message: trendRequest(ids, tempTrend(c)) }] : [];
  },
  render(c, hass, data) {
    const line = (z, opts) => {
      const rows = data.temps?.[z.history];
      if (!rows) return "";
      const live = Number(hass.states[z.entity]?.attributes.current_temperature);
      return trend(trendSeries(rows, { ...tempTrend(c), last: live }), { kind: "line", minSpan: 3, ...opts });
    };
    const zones = heatZones(c);
    const zone = (z) => {
      const s = zoneState(z.entity, hass);
      const a = s?.attributes || {};
      const plan = hass.states[c.schedule]?.attributes.zones?.[z.entity];
      // What was tapped, while it's waiting for the zone
      const held = Object.fromEntries(["target", "auto", "boost", "on"].map((k) => [k, commands.get(`${z.entity} ${k}`, hass)]));
      const mode = held.auto ? "auto" : held.on ? "heat" : s?.state; // auto (schedule) | heat (manual) | off
      const target = held.target?.value ?? (held.auto && plan?.target) ?? a.temperature;
      return {
        entity: z.entity,
        name: z.name || a.friendly_name || z.entity,
        cur: a.current_temperature != null ? `${num(a.current_temperature)}°` : "–",
        target: mode === "off" && !held.target ? "Off" : target != null ? `${num(target)}°` : "–",
        pending: !!held.target,
        // system_action: the zone reports the whole system's heating, not its own
        heating: a.hvac_action === "heating" && !z.system_action,
        mode,
        // On the schedule but not at its temperature: changed until the next switch point
        until: mode === "auto" && plan?.target != null && target !== plan.target ? plan.until : null,
        boost: held.boost?.value ?? a.preset_mode === "boost",
        busy: Object.values(held).some((h) => h?.busy),
        failed: ["target", "auto", "boost", "on"].some((k) => commands.failed(`${z.entity} ${k}`)),
        ok: !!s && s.state !== "unavailable",
        can: can(a),
        doing: z.system_action ? null : heatWord(a),
      };
    };
    const out = [header("Heating")];
    const b = hass.states[c.boiler];
    if (b?.attributes.problem) out.push(banner(toneOf(b) || "red", "alert", b.attributes.problem));
    const selected = zones.find((z) => z.entity === heat.sel) || zones[0];
    if (selected) {
      const m = zone(selected);
      // Off the schedule (manual, off or changed until the next switch point): Resume schedule
      const mode = m.failed ? NO_REPLY : m.boost ? "Boosting" : m.until ? `Until ${m.until}` : m.mode === "auto" ? "On schedule" : m.can.auto ? null
        : m.mode === "off" ? "Off" : m.doing;
      const resume = !m.failed && !m.boost && m.can.auto && (m.mode !== "auto" || m.until);
      const turnOn = m.mode === "off" && !m.can.auto; // no schedule to go back to
      const graph = line(selected, {
        cls: "full",
        // The target as it was at each point (from the zone's history), not today's value
        ref: stepsOf(historyOf(hass, selected.entity, tempTrend(c).hours), (r) => (r.s === "off" ? null : r.a?.temperature ?? null), tempTrend(c)) || null,
      });
      const controls = m.ok && !turnOn
        ? `<div class="stepper">
               <button class="round" data-act="temp" data-step="-${m.can.step}" aria-label="Lower">${icon("minus")}</button>
               <span class="target ${m.pending ? "pending" : ""}"><span class="v">${esc(m.target)}</span><span class="k">Target</span></span>
               <button class="round" data-act="temp" data-step="${m.can.step}" aria-label="Higher">${icon("plus")}</button></div>${m.can.boost ? `
           <button class="chip boost ${m.boost ? "blue" : ""}" data-act="boost">${icon("flame")}${m.boost ? "Stop boost" : "Boost"}</button>` : ""}`
        : "";
      out.push(`<div class="zonecard">${graph}
        <span class="label">${esc(m.name)}</span><span class="big">${esc(m.cur)}</span>
        <div class="modes">${!m.ok ? `<span class="set">Unavailable</span>`
          : (mode ? `<span class="mode ${m.boost && !m.failed ? "blue" : ""}">${esc(mode)}</span>` : "") +
            (resume ? `<button class="chip" data-act="schedule">${icon("clock")}Resume schedule</button>` : "") +
            (turnOn ? `<button class="chip" data-act="on">${icon("flame")}Turn on</button>` : "")}</div>
        ${controls}${spinner(m.busy)}</div>`);
    }
    // The boiler, in one slim row
    if (b) {
      const firing = b.attributes.firing === true;
      const gas = b.attributes.gas_today_kwh;
      out.push(`<div class="boilerbar"><span class="flame ${firing ? "on" : ""}">${icon("flame")}</span>
        <span class="what"><b>${esc({ Heating: "Boiler heating", "Hot water": "Boiler hot water", Idle: "Boiler idle" }[b.state] || `Boiler: ${b.state}`)}</b></span>
        ${gas != null ? `<span class="sub">${num(gas)} kWh today</span>` : ""}</div>`);
    }
    // Every zone, the main one first; tap a row to control that zone
    const rows = zones.map((z) => {
      const r = zone(z);
      return `<button class="room has-trend ${z === selected ? "selected" : ""}" data-act="zone" data-entity="${esc(z.entity)}">
        ${line(z, { cls: "spark" })}<span class="name">${esc(r.name)}</span>
        <span class="heat">${r.boost || r.heating ? icon("flame") : ""}</span>
        <span class="cur">${esc(r.cur)}</span><span class="set">${r.boost ? "Boost" : `Target ${esc(r.target)}`}</span></button>`;
    });
    // No heading: the list speaks for itself
    if (rows.length) out.push(`<div class="right span list rooms">${rows.map((r) => `<div class="row">${r}</div>`).join("")}</div>`);
    return out.join("");
  },
  act(name, d, hass, c) {
    const zones = heatZones(c);
    const sel = (zones.find((z) => z.entity === heat.sel) || zones[0])?.entity;
    if (name === "zone") heat.sel = d.entity;
    else if (sel) {
      const s = zoneState(sel, hass);
      const a = s?.attributes || {};
      const plan = hass.states[c.schedule]?.attributes.zones?.[sel];
      const key = (k) => `${sel} ${k}`;
      const set = (k, value, kind, matches, service, data) => commands.set(key(k), value, {
        kind: c.slow ? kind : `${kind}Fast`, matches: (h) => matches(zoneState(sel, h)),
        send: () => hass.callService("climate", service, { entity_id: sel, ...data }),
      });
      if (name === "temp") {
        commands.drop(key("auto")); // a new target replaces Resume schedule, and the other way round
        const base = commands.get(key("target"), hass)?.value ?? a.temperature ?? 20;
        const t = Math.min(a.max_temp ?? 30, Math.max(a.min_temp ?? 5, Math.round((base + Number(d.step)) * 2) / 2)); // step: 0.5 or more
        set("target", t, "target", (z) => z?.attributes.temperature === t, "set_temperature", { temperature: t });
      } else if (name === "boost") {
        const on = !(commands.get(key("boost"), hass)?.value ?? a.preset_mode === "boost");
        set("boost", on, "zone", (z) => (z?.attributes.preset_mode === "boost") === on, "set_preset_mode", { preset_mode: on ? "boost" : "none" });
      } else if (name === "on") {
        const modes = a.hvac_modes || [];
        const to = modes.includes("heat") ? "heat" : modes.find((m) => m !== "off") || "heat";
        set("on", true, "zone", (z) => !!z && !["off", "unavailable"].includes(z.state), "set_hvac_mode", { hvac_mode: to });
      } else if (name === "schedule") {
        commands.drop(key("target"));
        // A zone already on its schedule ignores "auto", so a temporary target is undone
        // by setting the schedule's own
        const undo = s?.state === "auto" && plan?.target != null;
        set("auto", true, "zone", (z) => z?.state === "auto" && (plan?.target == null || z.attributes.temperature === plan.target),
            ...(undo ? ["set_temperature", { temperature: plan.target }] : ["set_hvac_mode", { hvac_mode: "auto" }]));
      }
    }
    bus.emit();
  },
};
