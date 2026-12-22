/* A made-up home for screenshots.mjs: every place, train and reading is invented. */
const RealDate = Date, SHIFT = RealDate.parse("2026-03-12T08:14:20Z") - RealDate.now();
window.Date = class extends RealDate {
  constructor(...a) { a.length ? super(...a) : super(RealDate.now() + SHIFT); }
  static now() { return RealDate.now() + SHIFT; }
};
// The tab strip glides to the selected tab; jump there so it isn't caught half-way
const scrollTo = Element.prototype.scrollTo;
Element.prototype.scrollTo = function (o) { scrollTo.call(this, { ...o, behavior: "instant" }); };
const MIN = 6e4, HOUR = 36e5, DAY = 864e5, NOW = Date.now(), TZ = "Europe/London";
const at = (m) => new Date(NOW + m * MIN).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: TZ });
const iso = (m) => new Date(NOW + m * MIN).toISOString();
const S = {}, set = (id, state, attributes = {}) => { S[id] = { entity_id: id, state: String(state), attributes }; };

// Weather
const HOURS = ["partlycloudy", "partlycloudy", "sunny", "sunny", "cloudy", "cloudy", "cloudy", "rainy", "rainy", "rainy", "cloudy", "partlycloudy"];
const hourly = Array.from({ length: 48 }, (_, i) => { const c = HOURS[i % 12]; return { datetime: new Date(Math.ceil(NOW / HOUR) * HOUR + i * HOUR).toISOString(),
  condition: c, temperature: 9 + 4 * Math.sin((i + 1) / 4), precipitation: c === "rainy" ? 0.8 : 0 }; });
const daily = [["cloudy", 13, 6, 2.4], ["rainy", 12, 7, 5.1], ["partlycloudy", 14, 5, 0], ["sunny", 16, 4, 0], ["sunny", 17, 6, 0], ["cloudy", 15, 8, 0.6]]
  .map(([condition, temperature, templow, precipitation], i) => ({ datetime: new Date(Math.floor(NOW / DAY) * DAY + i * DAY + 12 * HOUR).toISOString(), condition, temperature, templow, precipitation }));
set("weather.home", "partlycloudy", { temperature: 9 });
const rain = { entity: "weather.home", available: true, on: true, intensity: "Light rain", first: "16:00", mm: 2.4, severity: "minor" };
set("binary_sensor.rain", "on", { severity: "minor", status: "Light rain 16:00", locations: [rain] });
set("sensor.outdoor", 9);

// Travel
const dep = (m, destination, platform, late = 0, more = {}) => ({ time: at(m), destination, platform, status: late ? at(m + late) : "On time",
  kind: late > 9 ? "very_late" : late ? "late" : "on_time", reason: "", operator: "Example Railway", origin: "Seaport", coaches: 8, ...more });
set("binary_sensor.trains", "on", { severity: "minor", status: "Some cancellations", stations: [{ station: "Riverside", severity: "minor", summary: "Some cancellations", messages: [],
  departures: [dep(4, "Castle Hill", "2"), dep(11, "Seaport", "1", 6), dep(17, "Northbridge", "2"), dep(23, "Castle Hill", "2", 0, { status: "Cancelled", kind: "cancelled" }),
    dep(31, "Seaport", "1"), dep(38, "Northbridge", "2"), dep(47, "Castle Hill", "2")] }, { station: "Market Street", severity: "none", summary: "No significant problems", messages: [], departures: [] }] });
set("sensor.tube", 2, { available: true, lines: [{ line: "Victoria", status: "Minor Delays", detail: "" }, { line: "District", status: "Part Closure", detail: "" }] });

// Lights, heating, energy
const LIGHTS = [["living_room", "Living room", "on"], ["kitchen", "Kitchen", "on"], ["hall", "Hall", "off"], ["bedroom", "Bedroom", "off"], ["study", "Study", "off"], ["landing", "Landing", "off"]]
  .map(([id, name, state]) => { set(`light.${id}`, state); return { entity: `light.${id}`, name }; });
set("select.porch", "Sensor"); set("light.porch", "off");
LIGHTS.push({ entity: "light.porch", name: "Porch", mode: "select.porch", modes: { Sensor: "Sensor" } });
const ROOMS = [["living_room", "Living room", 20.4, 21, "heating"], ["bedroom", "Bedroom", 18.2, 18, "idle"], ["study", "Study", 19.1, 19.5, "heating"], ["bathroom", "Bathroom", 21.3, 21, "idle"]]
  .map(([id, name, current_temperature, temperature, hvac_action]) => {
    set(`climate.${id}`, "auto", { current_temperature, temperature, hvac_action, min_temp: 5, max_temp: 30, hvac_modes: ["auto", "heat", "off"], preset_modes: ["none", "boost"], preset_mode: "none" });
    return { entity: `climate.${id}`, name, history: `sensor.${id}` };
  });
set("sensor.electricity", 3.2, { unit_of_measurement: "kWh" }); set("sensor.gas", 11.6, { unit_of_measurement: "kWh" });
const statistics = (m) => Object.fromEntries(m.statistic_ids.map((id, k) => {
  if (m.period === "day") return [id, Array.from({ length: 72 }, (_, i) => ({ start: Math.floor(NOW / DAY) * DAY - (71 - i) * DAY, change: i === 71 ? 0.1 : (id.includes("gas") ? 34 : 9) * (1 + Math.sin(i * 1.7) / 4 + Math.cos(i / 5) / 6) }))];
  const now = id === "sensor.outdoor" ? 9 : ROOMS.find((r) => r.history === id) ? S[ROOMS.find((r) => r.history === id).entity].attributes.current_temperature : 20;
  return [id, Array.from({ length: 145 }, (_, i) => ({ start: Math.floor(NOW / 3e5) * 3e5 - (144 - i) * 3e5, mean: now - 1.6 * Math.sin(((144 - i) / 144) * 3 + k / 3) }))];
}));

// Entrance and washing
set("sensor.last_ring", iso(-42)); set("sensor.last_presence", iso(-18)); set("sensor.entrance", "Rang at " + at(-42), { ringing: false, severity: "none" });
const stamp = (m) => new Date(NOW + m * MIN).toISOString().replace(/\D/g, "").slice(0, 14);
const clip = (m, tags) => ({ title: `${new Date(NOW + m * MIN).toISOString().slice(11, 19)} 0:00:3${-m % 9} ${tags}`, media_content_id: `clip|${stamp(m)}|${stamp(m + 1)}` });
const clips = [clip(-440, "Person"), clip(-310, "Person"), clip(-95, "Person"), clip(-42, "Person Doorbell"), clip(-18, "Person")];
set("sensor.washing", "Running · 34 min left", { active: true, severity: "active", status: "Running · 34 min left" });
set("sensor.programme", "Cotton 40°"); set("sensor.progress", 62); set("sensor.remaining", 34, { unit_of_measurement: "min" }); set("sensor.started", iso(-55)); set("sensor.finished", iso(-3000));
const PORCH = `<svg viewBox="0 0 400 300" style="display:block;width:100%" xmlns="http://www.w3.org/2000/svg"><rect width="400" height="190" fill="#a9c9dd"/>
  <circle cx="320" cy="50" r="22" fill="#fff3cf"/><path d="M0 150q60-45 120-10t130-12 150 14v60H0z" fill="#6f9a78"/><rect y="190" width="400" height="110" fill="#86a86f"/>
  <path d="M165 300l25-112h26l55 112z" fill="#c9c1b2"/><path d="M0 178h170v16H0zM232 178h168v16H232z" fill="#4d7a55"/><rect x="164" y="160" width="12" height="42" fill="#8a5a44"/><rect x="228" y="160" width="12" height="42" fill="#8a5a44"/>
  <rect x="318" y="100" width="12" height="90" fill="#76543f"/><circle cx="324" cy="96" r="38" fill="#4f8259"/><path d="M0 0h400v16H0zM0 0h18v300H0z" fill="#e8e2d6"/></svg>`;
window.loadCardHelpers = async () => ({ createCardElement: () => { const e = document.createElement("div"); e.innerHTML = PORCH; return e; } });

const media = (id) => {
  if (id === "door") return [{ title: "2026/3/12", media_content_id: "day" }];
  if (id === "day") return clips;
  return ["Local stations", "Popular", "By Category", "By Language"].map((title) => ({ title, media_content_id: `radio/${title}`, can_expand: true, media_class: "directory" }));
};
const hass = { states: S, config: { time_zone: TZ, latitude: 51.5, longitude: -0.1 }, callService: async () => {}, formatEntityState: (s, v) =>
    ({ partlycloudy: "Partly cloudy" })[v ?? s.state] || (v ?? s.state),
  callWS: async (m) => m.type === "recorder/statistics_during_period" ? statistics(m) : m.type === "media_source/browse_media" ? { children: media(m.media_content_id) }
    : m.type === "history/history_during_period" ? { [m.entity_ids[0]]: [[-800, 17], [-105, 21]].map(([t, temperature]) => ({ s: "auto", a: { temperature }, lu: (NOW + t * MIN) / 1000 })) } : {},
  connection: { subscribeMessage: async (cb, m) => { cb({ forecast: m.forecast_type === "daily" ? daily : hourly }); return () => {}; } } };

const TABS = [
  { screen: "home", name: "Home", icon: "home", fixed: true },
  { screen: "weather", name: "Weather", icon: "rain", alert: "binary_sensor.rain", temperature: "weather.home" },
  { screen: "travel", name: "Travel", icon: "train", alert: "binary_sensor.trains" },
  { screen: "entrance", name: "Entrance", icon: "doorbell", alert: "sensor.entrance" },
  { screen: "heating", name: "Heating", icon: "flame", climate: "climate.living_room" },
  { screen: "lights", name: "Lights", icon: "bulb", count_on: LIGHTS },
  { screen: "energy", name: "Energy", icon: "bolt", status: "sensor.electricity" },
  { screen: "washing", name: "Washing", icon: "washer", alert: "sensor.washing" },
  { screen: "music", name: "Music", icon: "music", local: "music" },
];
const VIEWS = {
  weather: { locations: [{ name: "Home", weather: "weather.home" }, { name: "Seaport", weather: "weather.home" }], rain: "binary_sensor.rain", outdoor: "sensor.outdoor" },
  travel: { trains: "binary_sensor.trains", tube: "sensor.tube" },
  heating: { main: ROOMS[0], zones: ROOMS.slice(1) },
  energy: { fuels: [{ name: "Electricity", icon: "bolt", today: "sensor.electricity" }, { name: "Gas", icon: "flame", today: "sensor.gas" }] },
  entrance: { camera: "camera.door", last_ring: "sensor.last_ring", last_presence: "sensor.last_presence", status: "sensor.entrance", recordings: "door" },
  washing: { status: "sensor.washing", programme: "sensor.programme", progress: "sensor.progress", remaining: "sensor.remaining", started: "sensor.started", finished: "sensor.finished" },
  lights: { lights: LIGHTS }, music: { source: "radio" },
};
const showSample = () => {
  const screen = location.hash.slice(1).replace("-wide", "");
  const el = document.createElement("home-hub-card");
  el.setConfig({ screen, tabs: screen === "clock" ? [] : TABS, ...VIEWS[screen] });
  el.hass = hass;
  document.body.appendChild(el);
};
