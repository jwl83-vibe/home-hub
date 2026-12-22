/* Formatting */
// Dates and times as text. Making a formatter is slow on a small wall panel (most of a
// Weather redraw), so each one is made once and reused.
const formatters = new Map();

const formatter = (locale, options) => {
  const key = `${locale} ${JSON.stringify(options)}`;
  if (!formatters.has(key)) formatters.set(key, new Intl.DateTimeFormat(locale, options));
  return formatters.get(key);
};

export const dateText = (date, locale, options) => formatter(locale, options).format(date);

export const dateParts = (date, locale, options) =>
  Object.fromEntries(formatter(locale, options).formatToParts(date).map((p) => [p.type, p.value]));

export const num = (v) => Number(v).toFixed(1); // one decimal (rain, indoor temperatures)

export const temp = (v) => (v == null ? "" : `${Math.round(v)}°`); // weather: whole degrees

export const mm = (v) => (v > 0 ? `<span class="mm">${num(v)} mm</span>` : `<span class="mm none">0 mm</span>`);

export const timeOf = (iso, hass) =>
  dateText(new Date(iso), "en-GB", { hour: "2-digit", minute: "2-digit", timeZone: hass.config.time_zone });

export const dayOf = (iso, hass) => dateText(new Date(iso), "en-GB", { weekday: "short", timeZone: hass.config.time_zone });

/* "Today 13:20", "Fri 18:02" within the last week, or "3 Dec" when older ("Yesterday 18:02"
 * doesn't fit a tile) */
export const whenOf = (date, hass) => {
  const tz = hass.config.time_zone;
  const key = (d) => dayKey(d, tz);
  const time = timeOf(date, hass);
  const now = new Date();
  if (key(date) === key(now)) return `Today ${time}`;
  if (now - date < 6 * 864e5) return `${dayOf(date, hass)} ${time}`;
  return dateText(date, "en-GB", { day: "numeric", month: "short", timeZone: tz });
};

/* Clock text: "14:05:09" and "2nd Dec 2026", in the Home Assistant time zone */
const ordinal = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");

export const clockOf = (date, tz) => {
  const parts = dateParts(date, "en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: tz });
  return {
    time: dateText(date, "en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23", timeZone: tz }),
    date: `${ordinal(Number(parts.day))} ${parts.month} ${parts.year}`,
  };
};

/* An input_datetime's or timestamp sensor's moment as a Date, or null */
export const dateOf = (s) => {
  if (s?.attributes.timestamp) return new Date(s.attributes.timestamp * 1000);
  const d = new Date(s?.state);
  return s && !isNaN(d) ? d : null;
};

/* An entity's state for display, or "–". Numbers get at most one decimal and
 * their unit; anything else is shown as Home Assistant formats it. */
export const shown = (s, hass) => {
  if (!s || ["unknown", "unavailable"].includes(s.state)) return "–";
  const unit = s.attributes.unit_of_measurement;
  if (s.state !== "" && Number.isFinite(Number(s.state)) && unit) return `${Number(Number(s.state).toFixed(1))} ${unit}`;
  return hass.formatEntityState ? hass.formatEntityState(s) : s.state;
};

/* Energy statistics: Home Assistant's daily long-term statistics for a "today"
 * sensor, summed into today, the 30-day daily average, this week, month and year. */
export const dayKey = (date, tz) => dateText(date, "en-CA", { timeZone: tz }); // YYYY-MM-DD

export const addDays = (key, n) => {
  const d = new Date(`${key}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

export const shortDate = (key) =>
  dateText(new Date(`${key}T12:00:00Z`), "en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
