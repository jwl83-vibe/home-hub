import { bus } from "./bus.js";
import { addDays, dayKey } from "./format.js";

/* ---------- Trend graphs (generic) ----------
 * Any numeric sensor with long-term statistics can have a background trend:
 *   trendRequest(ids, { count, period, stat }) -> a recorder/statistics_during_period
 *     message for one id or a list (period "day" or "hour"; count periods back)
 *   trendSeries(rows, { count, period, stat, tz, last }) -> one value per period,
 *     oldest first (missing periods are null; `last` replaces the current one,
 *     e.g. with the live state, as the current period isn't in the statistics yet)
 *   trend(values, { kind: "bars" | "line", ref, minSpan, cls }) -> SVG for a card
 *     with class has-trend (ref: a dashed reference line, e.g. an average or target;
 *     minSpan: the least vertical range, so small changes don't look dramatic)
 * stat: "change" for totals such as energy, "mean" / "min" / "max" for e.g. temperature.
 * period: "5minute" (Home Assistant keeps these for 10 days), "hour" or "day".
 * Temperatures use tempTrend: the last `trend_hours` (default 12) in 5-minute steps. */
const PERIOD_MS = { "5minute": 3e5, hour: 36e5, day: 864e5 };

export const trendRequest = (ids, { count = 30, period = "day", stat = "mean" } = {}) => ({
  type: "recorder/statistics_during_period",
  start_time: new Date(Date.now() - (count + 1) * PERIOD_MS[period]).toISOString(),
  statistic_ids: [].concat(ids), period, types: [stat],
});

export const trendSeries = (rows, { days = 30, count = days, period = "day", stat = "mean", tz, last } = {}) => {
  const daily = period === "day";
  const key = (d) => (daily ? dayKey(d, tz) : Math.floor(d.getTime() / PERIOD_MS[period]));
  const byKey = {};
  (rows || []).forEach((r) => { if (r[stat] != null) byKey[key(new Date(r.start))] = r[stat]; });
  const now = key(new Date());
  const out = [];
  for (let i = count - 1; i >= 0; i--) out.push(byKey[daily ? addDays(now, -i) : now - i] ?? null);
  if (Number.isFinite(last)) out[out.length - 1] = last;
  return out;
};

export const trend = (values, { kind = "bars", ref = null, minSpan = 0, cls = "" } = {}) => {
  const nums = values.filter((v) => Number.isFinite(v));
  if (nums.length < 2) return "";
  const n = values.length;
  // ref: one value (a level line) or a series like values (drawn as steps)
  const refs = (Array.isArray(ref) ? ref : [ref]).filter((v) => Number.isFinite(v));
  // Bars start at zero; a line uses the data's own range (at least minSpan)
  let lo = kind === "bars" ? 0 : Math.min(...nums, ...refs);
  let hi = Math.max(...nums, ...refs);
  if (hi - lo < minSpan) { const mid = (hi + lo) / 2; lo = mid - minSpan / 2; hi = mid + minSpan / 2; }
  const y = (v) => 100 - ((v - lo) / (hi - lo || 1)) * 96; // 4% headroom
  let body = "";
  if (kind === "bars") {
    const w = 100 / n;
    body = values.map((v, i) => (Number.isFinite(v) && v > 0
      ? `<rect class="t-bar ${i === n - 1 ? "last" : ""}" x="${(i * w + w * 0.15).toFixed(2)}" width="${(w * 0.7).toFixed(2)}" y="${y(v).toFixed(2)}" height="${(100 - y(v)).toFixed(2)}"/>`
      : "")).join("");
  } else {
    const pts = values.map((v, i) => (Number.isFinite(v) ? `${((i / (n - 1)) * 100).toFixed(2)},${y(v).toFixed(2)}` : null)).filter(Boolean);
    body = `<polygon class="t-area" points="${pts[0].split(",")[0]},100 ${pts.join(" ")} ${pts[pts.length - 1].split(",")[0]},100"/>
      <polyline class="t-line" points="${pts.join(" ")}"/>`;
  }
  if (Array.isArray(ref)) {
    // Steps: each value holds from its point to the next (gaps where it's missing)
    const x = (i) => (kind === "bars" ? (i / n) * 100 : (i / (n - 1)) * 100);
    let seg = [];
    const flush = () => { if (seg.length > 1) body += `<polyline class="t-ref" fill="none" points="${seg.join(" ")}"/>`; seg = []; };
    ref.forEach((v, i) => {
      if (!Number.isFinite(v)) return flush();
      const yy = y(v).toFixed(2);
      if (seg.length && ref[i - 1] !== v) seg.push(`${x(i).toFixed(2)},${y(ref[i - 1]).toFixed(2)}`);
      seg.push(`${x(i).toFixed(2)},${yy}`);
      if (i === n - 1) seg.push(`100,${yy}`);
    });
    flush();
  } else if (Number.isFinite(ref)) {
    body += `<line class="t-ref" x1="0" x2="100" y1="${y(ref).toFixed(2)}" y2="${y(ref).toFixed(2)}"/>`;
  }
  return `<svg class="trend ${cls}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${body}</svg>`;
};

/* An entity's recorded history (states and attributes) for the last `hours`, fetched
 * on demand and kept for 15 minutes; `bus` fires when it arrives. */
const histories = {};

export const historyOf = (hass, id, hours = 24) => {
  const h = histories[id];
  if (h && (h.loading || Date.now() - h.at < 15 * 60e3)) return h.rows;
  histories[id] = { ...h, loading: true };
  hass.callWS({ type: "history/history_during_period", entity_ids: [id], minimal_response: false, no_attributes: false,
                significant_changes_only: false, start_time: new Date(Date.now() - (hours + 1) * 36e5).toISOString() })
    .then((r) => { histories[id] = { rows: r[id] || [], at: Date.now() }; bus.emit(); })
    .catch((err) => { console.warn("home-hub-card: history failed", id, err); histories[id] = { rows: [], at: Date.now() }; });
  return h?.rows;
};

/* One value per period, oldest first, lined up with trendSeries: pick(row) of the
 * state in force at the end of each period */
export const stepsOf = (rows, pick, { count, period }) => {
  if (!rows) return null;
  const ms = PERIOD_MS[period];
  const first = (Math.floor(Date.now() / ms) - count + 1) * ms; // start of the first period
  const out = [];
  let k = -1;
  for (let i = 0; i < count; i++) {
    const t = Math.min(Date.now(), first + (i + 1) * ms) / 1000;
    while (k + 1 < rows.length && rows[k + 1].lu <= t) k++;
    out.push(k >= 0 ? pick(rows[k]) : null);
  }
  return out;
};

/* Temperature trends: the last `trend_hours` (card option, default 12) in 5-minute steps */
export const tempTrend = (c) => {
  const hours = Number(c.trend_hours) || 12;
  return { hours, count: hours * 12, period: "5minute" };
};
