import { bus } from "../lib/bus.js";
import { addDays, dateText, dayKey, dayOf, mm, num, temp, timeOf } from "../lib/format.js";
import { banner, esc, header, listCard, mark } from "../lib/html.js";
import { icon, isNight, weatherIcon } from "../lib/icons.js";
import { tempTrend, trend, trendRequest, trendSeries } from "../lib/trend.js";

/* Weather: which place shows (index into the card's `locations`, home first), and the day
 * picked in Next days (YYYY-MM-DD), whose hours then show; null shows the next 24 hours.
 * Reset when leaving the screen. */
const wx = { i: 0, day: null };

const NEXT_HOURS = 24;

const DAYS = 5; // Met.no gives today and 5 more

/* Rain banner for a place, from the rain sensor's `locations` (all rules are in packages/home_hub_weather.yaml). */
const rainBanner = (a) => {
  if (!a?.available) return banner("neutral", "alert", "Rain forecast unavailable");
  if (!a.on) return banner("green", "sun", "Dry for the rest of today");
  const text =
    [a.intensity || "Rain", a.first && (a.first === "now" ? "now" : `from ${a.first}`)].filter(Boolean).join(" ") +
    (a.mm > 0 ? ` · ${num(a.mm)} mm` : "");
  return banner({ minor: "amber", major: "red" }[a.severity] || "blue", /snow/i.test(a.intensity || "") ? "snow" : "rain", text);
};

/* Large current conditions: icon, temperature, condition name; the place, with the
 * switch to the next one when there's more than one */
const currentWeather = (w, place, hass, graph, more) => {
  if (!w) return "";
  const night = isNight(new Date(), place);
  // Home Assistant names a clear sky by the sun at home, not at the place
  const state = ["sunny", "clear-night"].includes(w.state) ? (night ? "clear-night" : "sunny") : w.state;
  return `<div class="now has-trend">${graph}${weatherIcon(state, 0, night)}<div class="readings">
         <span class="temp">${temp(w.attributes.temperature)}</span>
         <span class="cond">${esc(hass.formatEntityState ? hass.formatEntityState(w, state) : state)}</span></div>
       <div class="place">${esc(place.name)}${
         more ? `<button class="round" data-act="place" aria-label="Next place">${icon("swap")}</button>` : ""}</div></div>`;
};


export default {
  entities: (c) => [...c.locations.map((l) => l.weather), c.rain, c.outdoor],
  polls: (c) => (c.outdoor ? [{ key: "outdoor", every: 10 * 60e3, message: trendRequest(c.outdoor, tempTrend(c)) }] : []),
  // Every place's forecasts, so switching is instant
  subscriptions: (c) =>
    c.locations.flatMap((l) => ["hourly", "daily"].map((type) => ({
      key: `${l.weather} ${type}`,
      message: { type: "weather/subscribe_forecast", entity_id: l.weather, forecast_type: type },
    }))),
  render(c, hass, data) {
    const home = wx.i === 0;
    // A place's position and time zone are home's unless it has its own
    const place = { latitude: hass.config.latitude, longitude: hass.config.longitude, time_zone: hass.config.time_zone, ...c.locations[wx.i] };
    const tz = place.time_zone;
    // Behind the current reading (at home): the outdoor temperature over the last few hours
    const outdoor = home && c.outdoor && data.outdoor?.[c.outdoor]
      ? trend(trendSeries(data.outdoor[c.outdoor], { ...tempTrend(c), last: Number(hass.states[c.outdoor]?.state) }),
              { kind: "line", minSpan: 4 })
      : "";
    const rain = hass.states[c.rain]?.attributes.locations?.find((l) => l.entity === place.weather);
    const out = [header("Weather"), c.rain ? mark("right", rainBanner(rain)) : "",
      currentWeather(hass.states[place.weather], place, hass, outdoor, c.locations.length > 1)];
    const today = dayKey(new Date(), tz);
    const hourly = data[`${place.weather} hourly`]?.forecast || [];
    const hoursOn = (key) => hourly.filter((h) => dayKey(new Date(h.datetime), tz) === key);
    if (wx.day && (wx.day <= today || !hoursOn(wx.day).length)) wx.day = null; // past or no detail
    const tomorrow = addDays(today, 1);
    const dayName = (key) => (key === tomorrow ? "Tomorrow"
      : dateText(new Date(`${key}T12:00:00Z`), "en-GB", { weekday: "long", timeZone: "UTC" }));
    // Next hours: the next 24 (swipe sideways for more), or the picked day's hours
    const hours = wx.day ? hoursOn(wx.day) : hourly.slice(0, NEXT_HOURS);
    if (hours.length) {
      const cols = hours.map(
        (h) => `<div class="hour"><span class="t">${timeOf(h.datetime, { config: place })}</span>
          ${weatherIcon(h.condition, h.precipitation, isNight(new Date(h.datetime), place))}<span class="temp">${temp(h.temperature)}</span>
          ${mm(h.precipitation)}</div>`
      );
      const head = wx.day
        ? `<div class="sechead"><h2>${esc(dayName(wx.day))}</h2><button class="chip" data-act="now">${icon("back")}Next hours</button></div>`
        : `<div class="sechead"><h2>Next hours${tz === hass.config.time_zone ? "" : " (local time)"}</h2></div>`;
      out.push(`<section class="section" data-day="${esc(`${place.name} ${wx.day || "now"}`)}">${head}<div class="card"><div class="hours">${cols.join("")}</div></div></section>`);
    }
    // Next days, from tomorrow (today's daily forecast only covers the hours left).
    // A day with hourly detail can be tapped to show its hours above.
    const daily = data[`${place.weather} daily`]?.forecast?.filter((d) => dayKey(new Date(d.datetime), tz) > today);
    if (daily?.length) {
      const rows = daily.slice(0, DAYS).map((d) => {
        const key = dayKey(new Date(d.datetime), tz);
        const tappable = hoursOn(key).length > 0;
        const inner = `<span class="name">${dayOf(d.datetime, hass)}</span>
          ${weatherIcon(d.condition, d.precipitation)}
          ${d.precipitation > 0 ? mm(d.precipitation) : "<span></span>"}
          <span class="temps"><span>${temp(d.temperature)}</span><span class="low">${temp(d.templow)}</span></span>`;
        return tappable
          ? `<button class="day ${wx.day === key ? "selected" : ""}" data-act="day" data-day="${key}">${inner}${icon("chevron")}</button>`
          : `<div class="day">${inner}<span></span></div>`;
      });
      out.push(mark("right", listCard("Next days", rows, "days")));
    }
    return out.join("");
  },
  act(name, d, hass, c) {
    if (name === "day") wx.day = wx.day === d.day ? null : d.day; // tap again for Next hours
    else if (name === "now") wx.day = null;
    else if (name === "place") { wx.i = (wx.i + 1) % c.locations.length; wx.day = null; }
    bus.emit();
  },
  leave() { wx.i = 0; wx.day = null; },
};
