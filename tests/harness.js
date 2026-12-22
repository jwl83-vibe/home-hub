/* A fake Home Assistant for one card. A scenario mounts a screen, says how the device
 * answers each action, taps, and checks what's on screen. */
/* The clock starts at a fixed winter's morning, so results don't depend on when the tests run */
const RealDate = Date, SHIFT = RealDate.parse("2026-12-15T09:10:00Z") - RealDate.now();
window.Date = class extends RealDate {
  constructor(...a) { if (a.length) super(...a); else super(RealDate.now() + SHIFT); }
  static now() { return RealDate.now() + SHIFT; }
};
const scenarios = {};
const scenario = (name, fn) => { scenarios[name] = fn; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const LIGHTS = [
  { entity: "light.a", name: "Lamp" }, { entity: "light.b", name: "Desk" },
  { entity: "light.out", name: "Front", mode: "select.out", modes: { Sensor: "Sensor", Dauerlicht: "On", Aus: "Off" } },
];
const ZONE = "climate.living";
const climate = (state, temperature, more = {}) => ({ state, attributes: {
  temperature, current_temperature: 20, preset_mode: "none", hvac_action: "idle", min_temp: 5, max_temp: 30, hvac_modes: ["auto", "heat", "off"], preset_modes: ["none", "boost"], ...more } });

const makeT = () => {
  const checks = [];
  const t = { checks, calls: [], answer: {},
    check(what, ok, got = "") { checks.push({ what, ok: !!ok, got: typeof got === "string" ? got : JSON.stringify(got) }); } };
  const states = {};
  const hass = () => ({
    states: { ...states }, config: { time_zone: "Europe/London", latitude: 51.5, longitude: -0.1 },
    callService: async (domain, service, data = {}, target = {}) => {
      const ids = [].concat(data.entity_id ?? target.entity_id ?? []);
      const call = { name: `${domain}.${service}`, ids, ...data };
      t.calls.push(call);
      return t.answer[call.name]?.(call);
    },
    callWS: async (m) => t.ws?.(m) ?? {}, connection: { subscribeMessage: async (cb, m) => { cb({ forecast: t.forecasts?.[m.entity_id]?.[m.forecast_type] || [] }); return () => {}; } }, formatEntityState: (s) => s.state,
  });
  /* The device (or its integration) reports a state */
  t.set = (id, state, attributes) => {
    states[id] = { entity_id: id, state, attributes: attributes ?? states[id]?.attributes ?? {}, last_updated: new Date().toISOString() };
    if (t.card) t.card.hass = hass();
  };
  t.zone = (s) => t.set(ZONE, s.state, s.attributes);
  const mount = async (config) => {
    t.card = document.createElement("home-hub-card");
    t.card.setConfig(config);
    t.card.hass = hass();
    document.body.appendChild(t.card);
    await wait(50);
  };
  t.lights = () => {
    t.set("light.a", "off", {}); t.set("light.b", "off", {}); t.set("light.out", "off", {});
    t.set("select.out", "Sensor", { options: ["Sensor", "Dauerlicht", "Aus"] });
    return mount({ screen: "lights", lights: LIGHTS });
  };
  t.heating = (s = climate("auto", 19)) => {
    t.zone(s);
    t.set("climate.bed", "auto", climate("auto", 18).attributes);
    t.set("sensor.boiler", "Idle", { firing: false });
    t.set("sensor.schedule", "ok", { zones: { [ZONE]: { target: 19, until: "22:00" }, "climate.bed": { target: 18, until: "22:00" } } });
    return mount({ screen: "heating", slow: true, boiler: "sensor.boiler", schedule: "sensor.schedule",
      main: { entity: ZONE, name: "Living" }, zones: [{ entity: "climate.bed", name: "Bed" }] });
  };
  /* Two places: Leeds 8° and dry; Tashkent (UTC+5) -20° and clear, with snow. Hourly from `start` */
  t.weather = async (start) => {
    const hours = (temperature, condition) => Array.from({ length: 48 }, (_, i) => ({
      datetime: new Date(Date.parse(start) + i * 36e5).toISOString(), temperature, condition, precipitation: 0 }));
    const days = (temperature, condition) => Array.from({ length: 6 }, (_, i) => ({
      datetime: new Date(Date.parse(`${start.slice(0, 10)}T12:00:00Z`) + i * 864e5).toISOString(), temperature, templow: temperature - 5, condition, precipitation: 0 }));
    t.forecasts = { "weather.home": { hourly: hours(8, "cloudy"), daily: days(9, "cloudy") },
                    "weather.tashkent": { hourly: hours(-20, "clear-night"), daily: days(-15, "clear-night") } };
    t.set("weather.home", "cloudy", { temperature: 8 });
    t.set("weather.tashkent", "sunny", { temperature: -20 });
    t.set("binary_sensor.rain", "off", { severity: "none", locations: [
      { entity: "weather.home", available: true, on: false, severity: "none" },
      { entity: "weather.tashkent", available: true, on: true, severity: "minor", intensity: "Light snow", first: "22:00", mm: 0.4 }] });
    await mount({ screen: "weather", rain: "binary_sensor.rain", locations: [
      { name: "Leeds", weather: "weather.home" },
      { name: "Tashkent", weather: "weather.tashkent", latitude: 41.3, longitude: 69.24, time_zone: "Asia/Tashkent" }] });
  };
  /* Trains at :00, :05, … from 10:00, `skip` already gone; two stations */
  t.trains = (skip = 0, count = 10) => t.set("binary_sensor.trains", "off", { stations: ["One", "Two"].map((station) => ({
    station, severity: "none", summary: "No significant problems", messages: [],
    departures: Array.from({ length: count }, (_, i) => ({ time: `10:${String((i + skip) * 5).padStart(2, "0")}`, destination: `${station} ${i + skip}`,
      platform: "1", status: "On time", kind: "on_time", reason: "", operator: "Operator", origin: "Somewhere", coaches: 8 })) })) });
  t.travel = (...a) => { t.trains(...a); return mount({ screen: "travel", trains: "binary_sensor.trains" }); };
  const depList = () => root().querySelector(".list.deps") || root().querySelector(".list");
  /* Departures fully in view, whether the fade shows, and the station */
  t.deps = () => {
    const l = depList(), box = l.getBoundingClientRect();
    const seen = [...l.querySelectorAll(".row")].filter((r) => { const b = r.getBoundingClientRect(); return b.top >= box.top - 1 && b.bottom <= box.bottom + 1; });
    return { times: seen.map((r) => text(r.querySelector(".time"))), total: l.querySelectorAll(".row").length, more: l.classList.contains("more"),
             open: text(l.querySelector(".dep-more")), head: text(root().querySelector(".sechead h2")) };
  };
  t.scrollDeps = async (rows) => { const l = depList(); l.scrollTop = rows * l.querySelector(".row").offsetHeight;
    l.dispatchEvent(new Event("scroll")); /* virtual time draws no frames, so none is sent */ await wait(100); };
  t.openDep = async (time) => { [...depList().querySelectorAll("button.dep")].find((b) => text(b.querySelector(".time")) === time).click(); await wait(100); };
  const root = () => t.card.shadowRoot;
  const text = (el) => (el?.textContent || "").replace(/\s+/g, " ").trim();
  const tileEl = (name) => [...root().querySelectorAll(".tile")].find((e) => text(e.querySelector(".name")) === name);
  t.tile = (name) => { const e = tileEl(name); return { status: text(e.querySelector(".status")), on: e.classList.contains("on"), busy: !!e.querySelector(".busy") }; };
  t.card2 = () => {
    const z = root().querySelector(".zonecard");
    return { target: text(z.querySelector(".target .v")), mode: text(z.querySelector(".modes")), boost: text(z.querySelector(".boost")),
             busy: !!z.querySelector(".busy"), all: text(z) };
  };
  /* Home with the Travel tile as on the dashboard; fits: its line isn't cut short */
  t.home = () => mount({ screen: "home", tiles: [
    { screen: "weather", name: "Weather", icon: "rain", text: "8° · Dry today" },
    { screen: "travel", name: "Travel", icon: "train", status: "binary_sensor.trains", alert: "binary_sensor.trains" }] });
  t.mount = mount;
  t.tiles = () => [...root().querySelectorAll(".tile .name")].map(text);
  t.all = () => text(root().querySelector(".screen"));
  t.fits = (name) => { const e = tileEl(name).querySelector(".status"); return { text: text(e), fits: e.scrollWidth <= e.clientWidth, width: `${e.scrollWidth}/${e.clientWidth}` }; };
  t.room = (name) => text([...root().querySelectorAll(".room")].find((e) => text(e.querySelector(".name")) === name)?.querySelector(".set"));
  t.now = () => ({ text: text(root().querySelector(".now")), banner: text(root().querySelector(".banner")),
    first: text(root().querySelector(".hour .t")), hour: text(root().querySelector(".hour .temp")), day: text(root().querySelector(".day .temps")),
    head: text(root().querySelector(".sechead h2")) });
  t.icons = (q) => [...root().querySelectorAll(q)].map((e) => e.innerHTML);
  t.remount = async () => { t.card.remove(); document.body.appendChild(t.card); await wait(50); };
  t.tap = (what) => {
    const el = { Lower: '[data-step="-0.5"]', Higher: '[data-step="0.5"]', Boost: ".zonecard .boost", Resume: '[data-act="schedule"]', "Next place": '[data-act="place"]', "Next station": '[data-act="station"]' }[what];
    const hit = el ? root().querySelector(el) : tileEl(what) || [...root().querySelectorAll(".button")].find((b) => text(b) === what);
    if (!hit) { t.check(`"${what}" can be tapped`, false, "not on screen"); return; }
    hit.click();
  };
  /* Distinct values of read() over the next `ms` */
  t.watch = async (read, ms) => {
    const seen = [];
    for (let i = 0; i <= ms; i += 50) {
      const v = JSON.stringify(read());
      if (seen[seen.length - 1] !== v) seen.push(v);
      await wait(50);
    }
    return seen.map((v) => JSON.parse(v));
  };
  return t;
};

const runScenario = async () => {
  const t = makeT();
  try { await scenarios[decodeURIComponent(location.hash.slice(1))](t); } catch (e) { t.check("no error", false, String(e.stack || e)); }
  document.getElementById("out").textContent = JSON.stringify(t.checks);
  t.card?.remove();
};
window.addEventListener("unhandledrejection", (e) => e.preventDefault());
