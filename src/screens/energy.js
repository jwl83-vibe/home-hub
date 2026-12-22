import { addDays, dayKey, num, shortDate } from "../lib/format.js";
import { esc, header, mark } from "../lib/html.js";
import { icon } from "../lib/icons.js";
import { trend, trendSeries } from "../lib/trend.js";

/* A sensor's present value in the statistics' unit (energy is asked for in kWh) */
const TO_KWH = { Wh: 0.001, kWh: 1, MWh: 1000 };

const liveUse = (s) => (s && !["unknown", "unavailable", ""].includes(s.state)
  ? Number(s.state) * (TO_KWH[s.attributes.unit_of_measurement] ?? 1) : NaN);

const unitOf = (s) => { const u = s?.attributes.unit_of_measurement; return !u || u in TO_KWH ? "kWh" : u; };

const energyTotals = (rows, live, tz) => {
  const today = dayKey(new Date(), tz);
  const days = (rows || [])
    .map((r) => ({ key: dayKey(new Date(r.start), tz), use: r.change }))
    .filter((d) => d.use != null && d.key < today);
  const todayRow = (rows || []).find((r) => dayKey(new Date(r.start), tz) === today);
  const todayUse = Number.isFinite(live) ? live : todayRow?.change ?? null;
  const sum = (from) => days.filter((d) => d.key >= from).reduce((a, d) => a + d.use, 0) + (todayUse || 0);
  const last30 = days.filter((d) => d.key >= addDays(today, -30));
  const weekday = (new Date(`${today}T12:00:00Z`).getUTCDay() + 6) % 7; // Monday = 0
  const withData = days.filter((d) => d.use > 0);
  return {
    today: todayUse,
    average: last30.length >= 7 ? last30.reduce((a, d) => a + d.use, 0) / last30.length : null,
    week: sum(addDays(today, -weekday)),
    month: sum(today.slice(0, 8) + "01"),
    year: sum(today.slice(0, 5) + "01-01"),
    first: days[0]?.key,
    last: todayUse > 0 ? today : withData[withData.length - 1]?.key,
    stale: !(todayUse > 0) && (withData[withData.length - 1]?.key || "") < addDays(today, -1),
  };
};

const amount = (v, unit) => (v == null ? "–" : `${v >= 100 ? Math.round(v) : num(v)} ${unit}`);

/* Energy: per fuel, today against the 30-day average, then week, month, year. Each fuel has
 * `today` (a sensor that restarts each day) or `meter` (one that only goes up). */
export default {
  entities: (c) => (c.fuels || []).map((f) => f.today || f.meter),
  polls: (c) =>
    (c.fuels || []).map((f) => {
      const now = new Date();
      const from = new Date(Math.min(new Date(now.getFullYear(), 0, 1), now - 32 * 864e5));
      return {
        key: f.today || f.meter,
        every: 30 * 60e3,
        message: { type: "recorder/statistics_during_period", start_time: from.toISOString(),
                   statistic_ids: [f.today || f.meter], period: "day", types: ["change"], units: { energy: "kWh" } },
      };
    }),
  render(c, hass, data) {
    const tz = hass.config.time_zone;
    const cards = (c.fuels || []).map((f) => {
      const head = (cls) => `<div class="fuel has-trend ${cls}"><div class="head"><span class="ic">${icon(f.icon || "bolt")}</span>
        <h2>${esc(f.name)}</h2>${f.note ? `<span class="note">${esc(f.note)}</span>` : ""}</div>`;
      const id = f.today || f.meter;
      const unit = unitOf(hass.states[id]);
      const result = data[id];
      if (!result) return head("") + `<div class="empty">Loading…</div></div>`;
      const t = energyTotals(result[id], f.today ? liveUse(hass.states[id]) : NaN, tz);
      if (t.stale) {
        return head("nodata") + `<div class="empty">${t.last ? `No data since ${esc(shortDate(t.last))}` : "No data"}</div></div>`;
      }
      // Statistics may start part-way through the year
      const yearLabel = t.first && t.first > dayKey(new Date(), tz).slice(0, 5) + "01-01" ? `Since ${shortDate(t.first)}` : "This year";
      const period = (label, v) => `<div class="period"><span class="label">${esc(label)}</span><span class="value">${esc(amount(v, unit))}</span></div>`;
      // Background: daily use over the last `trend_days` (default 30), today
      // brighter, and the 30-day average as a dashed line
      const days = f.trend_days ?? 30;
      const graph = days > 1
        ? trend(trendSeries(result[id], { days, stat: "change", tz, last: t.today }), { kind: "bars", ref: t.average })
        : "";
      return head("") + graph +
        `<div class="today"><span class="big">${esc(amount(t.today, unit))}</span><span class="avg">today${
          t.average != null ? ` · 30-day average ${esc(amount(t.average, unit))}` : ""}</span></div>
        <div class="periods">${period("This week", t.week)}${period("This month", t.month)}${period(yearLabel, t.year)}</div></div>`;
    });
    return header("Energy") + cards.map((h, i) => (i ? mark("right", h) : h)).join(""); // landscape: second fuel on the right
  },
};
