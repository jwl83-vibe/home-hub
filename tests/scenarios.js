/* Each scenario is one way a real device misbehaves, and what the screen should do. */

/* ---------- Lights ---------- */
const lightAnswers = (t, ms) => {
  const to = (s) => async (c) => { await wait(ms); c.ids.forEach((id) => t.set(id, s ?? (t.card._hass.states[id].state === "on" ? "off" : "on"))); };
  Object.assign(t.answer, { "light.turn_on": to("on"), "light.turn_off": to("off"), "light.toggle": to(null) });
};

scenario("light: normal tap shows at once, without a spinner", async (t) => {
  await t.lights(); lightAnswers(t, 700);
  t.tap("Lamp"); await wait(50);
  t.check("shows On straight away", t.tile("Lamp").on, t.tile("Lamp"));
  const seen = await t.watch(() => t.tile("Lamp"), 5000);
  t.check("stays On, never busy", seen.length === 1 && !seen[0].busy, seen);
});

scenario("light: slow reply shows a spinner until confirmed", async (t) => {
  await t.lights(); lightAnswers(t, 4000);
  t.tap("Lamp"); await wait(2000);
  t.check("On and busy while waiting", t.tile("Lamp").on && t.tile("Lamp").busy, t.tile("Lamp"));
  await wait(3000);
  t.check("On and not busy once confirmed", t.tile("Lamp").on && !t.tile("Lamp").busy, t.tile("Lamp"));
});

scenario("light: double tap ends where it started", async (t) => {
  await t.lights(); lightAnswers(t, 700);
  t.tap("Lamp"); await wait(200); t.tap("Lamp"); await wait(50);
  t.check("shows Off after the second tap", !t.tile("Lamp").on, t.tile("Lamp"));
  const seen = await t.watch(() => t.tile("Lamp").on, 5000);
  t.check("never flips back", seen.length === 1 && seen[0] === false, seen);
  t.check("sends explicit commands, not toggle", t.calls.every((c) => c.name !== "light.toggle") && t.calls.at(-1)?.name === "light.turn_off", t.calls);
});

scenario("light: failed command goes back and says so", async (t) => {
  await t.lights(); t.answer["light.turn_on"] = t.answer["light.toggle"] = async () => { await wait(300); throw new Error("offline"); };
  t.tap("Lamp"); await wait(600);
  t.check("says Didn't respond", t.tile("Lamp").status === "Didn't respond", t.tile("Lamp"));
  await wait(8000);
  t.check("then shows Off", t.tile("Lamp").status === "Off" && !t.tile("Lamp").busy, t.tile("Lamp"));
});

scenario("light: no reply times out and says so", async (t) => {
  await t.lights();
  t.tap("Lamp"); const seen = await t.watch(() => t.tile("Lamp").status, 30000);
  t.check("On, then Didn't respond, then Off", JSON.stringify(seen) === JSON.stringify(["On", "Didn't respond", "Off"]), seen);
});

scenario("light: All on shows every light at once", async (t) => {
  await t.lights(); lightAnswers(t, 700);
  t.tap("All on"); await wait(50);
  t.check("both On", t.tile("Lamp").on && t.tile("Desk").on, [t.tile("Lamp"), t.tile("Desk")]);
  t.check("outdoor light untouched", t.tile("Front").status === "Sensor", t.tile("Front"));
});

/* ---------- Outdoor light modes (Steinel) ---------- */
scenario("outdoor: echo, then old mode, then confirmed: no flicker", async (t) => {
  await t.lights();
  t.answer["select.select_option"] = async (c) => {
    t.set("select.out", c.option); await wait(1500); t.set("select.out", "Sensor"); await wait(1000); t.set("select.out", c.option);
  };
  t.tap("Front"); await wait(50);
  t.check("shows On straight away", t.tile("Front").on, t.tile("Front"));
  const seen = await t.watch(() => t.tile("Front").on, 60000);
  t.check("stays On throughout", seen.length === 1 && seen[0], seen);
  t.check("not busy at the end", !t.tile("Front").busy, t.tile("Front"));
});

scenario("outdoor: busy is a spinner, not dots", async (t) => {
  await t.lights();
  t.tap("Front"); await wait(3000);
  t.check("plain label with a spinner", t.tile("Front").status === "On" && t.tile("Front").busy, t.tile("Front"));
});

scenario("outdoor: quick taps send only the last choice", async (t) => {
  await t.lights(); t.answer["select.select_option"] = async (c) => { await wait(500); t.set("select.out", c.option); };
  t.tap("Front"); await wait(300); t.tap("Front"); await wait(5000);
  t.check("one command, Off", t.calls.length === 1 && t.calls[0].option === "Aus", t.calls);
});

/* ---------- Heating ---------- */
/* As Bosch does: its own echo at once, then an old cloud reading, then the real one */
const echoThenStale = (t, before, after) => async () => {
  await wait(300); t.zone(after); await wait(2000); t.zone(before); await wait(60000); t.zone(after);
};

scenario("heating: target taps are combined into one command", async (t) => {
  await t.heating(); t.answer["climate.set_temperature"] = async (c) => { await wait(300); t.zone(climate("auto", c.temperature)); };
  for (let i = 0; i < 3; i++) { t.tap("Higher"); await wait(200); }
  t.check("shows 20.5 straight away", t.card2().target === "20.5°", t.card2());
  await wait(3000);
  t.check("one command, 20.5", t.calls.length === 1 && t.calls[0].temperature === 20.5, t.calls);
});

scenario("heating: new target holds through an old reading", async (t) => {
  await t.heating(); t.answer["climate.set_temperature"] = echoThenStale(t, climate("auto", 19), climate("auto", 19.5));
  t.tap("Higher");
  const seen = await t.watch(() => t.card2().target, 180000);
  t.check("19.5 throughout", seen.length === 1 && seen[0] === "19.5°", seen);
  t.check("not busy at the end", !t.card2().busy, t.card2());
});

scenario("heating: the room list agrees with the zone card", async (t) => {
  await t.heating(); t.tap("Higher"); await wait(500);
  t.check("Living shows 19.5", t.room("Living") === "Target 19.5°", t.room("Living"));
});

scenario("heating: a changed target on the schedule says until when", async (t) => {
  await t.heating(climate("auto", 21));
  t.check("says Until 22:00", t.card2().mode.includes("Until 22:00"), t.card2());
  t.check("offers Resume schedule", t.card2().mode.includes("Resume schedule"), t.card2());
});

scenario("heating: on the schedule says so", async (t) => {
  await t.heating();
  t.check("On schedule, no Resume", t.card2().mode === "On schedule", t.card2());
});

scenario("heating: a lost reading keeps the last values", async (t) => {
  await t.heating(); t.zone({ state: "heat", attributes: { ...climate("heat", null).attributes, current_temperature: null, hvac_action: null } });
  const seen = await t.watch(() => [t.card2().target, t.card2().mode, t.room("Living")], 75000);
  t.check("target and mode unchanged", seen.length === 1 && seen[0][0] === "19.0°" && seen[0][1] === "On schedule" && seen[0][2] === "Target 19.0°", seen);
});

scenario("heating: Boost holds through a slow flip-flop", async (t) => {
  const on = climate("auto", 25, { preset_mode: "boost" });
  await t.heating(); t.answer["climate.set_preset_mode"] = echoThenStale(t, climate("auto", 19), on);
  t.tap("Boost");
  const seen = await t.watch(() => t.card2().boost, 180000);
  t.check("Stop boost throughout", seen.length === 1 && seen[0] === "Stop boost", seen);
});

scenario("heating: failed Boost goes back and says so", async (t) => {
  await t.heating(); t.answer["climate.set_preset_mode"] = async () => { await wait(500); throw new Error("cloud"); };
  t.tap("Boost"); await wait(1000);
  t.check("back to Boost, with Didn't respond", t.card2().boost === "Boost" && t.card2().all.includes("Didn't respond"), t.card2());
  await wait(8000);
  t.check("the message goes away", !t.card2().all.includes("Didn't respond"), t.card2());
});

scenario("heating: a new target after Resume replaces it", async (t) => {
  await t.heating(climate("heat", 21));
  t.answer["climate.set_temperature"] = async (c) => { await wait(300); t.zone(climate("heat", c.temperature)); };
  t.tap("Resume"); await wait(500);
  t.check("shows On schedule", t.card2().mode.includes("On schedule"), t.card2());
  t.tap("Higher"); await wait(5000);
  t.check("no longer claims On schedule", !t.card2().mode.includes("On schedule"), t.card2());
});

scenario("heating: slow change shows a spinner in the zone card", async (t) => {
  await t.heating(); t.tap("Boost"); await wait(2500);
  t.check("busy", t.card2().busy, t.card2());
});

/* Seen live (17 Dec 2026): "auto" does nothing to a zone that's already on its schedule */
scenario("heating: Resume undoes a temporary target", async (t) => {
  await t.heating(climate("auto", 21));
  t.answer["climate.set_hvac_mode"] = async () => {};
  t.answer["climate.set_temperature"] = async (c) => { await wait(100); t.zone(climate("auto", c.temperature)); };
  t.tap("Resume"); await wait(50);
  t.check("shows the schedule at once", t.card2().mode === "On schedule" && t.card2().target === "19.0°", t.card2());
  const seen = await t.watch(() => t.card2().mode, 200000);
  t.check("stays On schedule", seen.length === 1, seen);
});

scenario("heating: Resume from manual returns to the schedule", async (t) => {
  await t.heating(climate("heat", 21));
  t.answer["climate.set_hvac_mode"] = async () => { await wait(100); t.zone(climate("auto", 21)); await wait(15000); t.zone(climate("auto", 19)); };
  t.tap("Resume");
  const seen = await t.watch(() => [t.card2().mode, t.card2().target], 200000);
  t.check("On schedule at 19 throughout", seen.length === 1 && seen[0][0] === "On schedule" && seen[0][1] === "19.0°", seen);
  t.check("asks for auto", t.calls.length === 1 && t.calls[0].name === "climate.set_hvac_mode", t.calls);
});

/* ---------- Weather locations ---------- */
const nextHour = () => new Date(Math.ceil(Date.now() / 36e5) * 36e5).toISOString();
const hourIn = (iso, timeZone) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone });

scenario("weather: names the place and steps through them", async (t) => {
  await t.weather(nextHour());
  t.check("Leeds first", t.now().text.includes("Leeds") && t.now().text.includes("8°") && t.now().banner.startsWith("Dry"), t.now());
  t.tap("Next place"); await wait(50);
  const a = t.now();
  t.check("Tashkent's own conditions, hours and days", a.text.includes("Tashkent") && a.text.includes("-20°") && a.hour === "-20°" && a.day.includes("-15°"), a);
  t.check("Tashkent's own banner", a.banner === "Light snow from 22:00 · 0.4 mm", a.banner);
  t.tap("Next place"); await wait(50);
  t.check("back round to Leeds", t.now().text.includes("Leeds"), t.now());
});

scenario("weather: leaving the tab goes back to the first place", async (t) => {
  await t.weather(nextHour()); t.tap("Next place"); await wait(50);
  await t.remount();
  t.check("Leeds", t.now().text.includes("Leeds"), t.now());
});

scenario("weather: hours and night follow the place, not home", async (t) => {
  const start = nextHour();
  await t.weather(start); t.tap("Next place"); await wait(50);
  t.check("first hour in Tashkent's time", t.now().first === hourIn(start, "Asia/Tashkent"), t.now());
  t.check("heading says local time", t.now().head.includes("local time"), t.now().head);
  // 24 clear hours: December has about 16 of night there, starting by 18:00 and over by 09:30
  const moon = ICONS.moon, hours = Array.from({ length: 24 }, (_, i) => Number(hourIn(Date.parse(start) + i * 36e5, "Asia/Tashkent").slice(0, 2)));
  const night = t.icons(".hour .wx").map((h) => { const d = document.createElement("i"); d.innerHTML = `<svg>${moon}</svg>`; return h.includes(d.firstChild.innerHTML); });
  const wrong = hours.filter((h, i) => (h >= 20 || h < 7 ? !night[i] : h >= 11 && h < 16 ? night[i] : false));
  t.check("moon at night, sun by day", night.length === 24 && !wrong.length, wrong);
});

/* ---------- Travel: ten departures, five in view ---------- */
scenario("travel: five departures show, the rest by scrolling", async (t) => {
  await t.travel();
  t.check("five in view of ten, with the fade", t.deps().times.join() === "10:00,10:05,10:10,10:15,10:20" && t.deps().total === 10 && t.deps().more, t.deps());
  await t.scrollDeps(99);
  t.check("the last is reachable, and the fade goes", t.deps().times.at(-1) === "10:45" && !t.deps().more, t.deps());
});

scenario("travel: a refresh keeps the place", async (t) => {
  await t.travel(); await t.scrollDeps(3);
  t.check("scrolled to 10:15", t.deps().times[0] === "10:15", t.deps());
  t.trains(1); await wait(100); // the first train has gone
  t.check("still at 10:15", t.deps().times[0] === "10:15", t.deps());
  t.trains(6); await wait(100); // the train at the top of the view has gone too
  t.check("shows five trains", t.deps().times.length === 5, t.deps());
});

scenario("travel: at the top, a refresh stays at the top", async (t) => {
  await t.travel(); t.trains(1); await wait(100);
  t.check("starts at the next train", t.deps().times[0] === "10:05", t.deps());
});

scenario("travel: opening the last one in view shows its details", async (t) => {
  await t.travel(); await t.openDep("10:20");
  t.check("details in view", t.deps().open.includes("Operator") && t.deps().times.includes("10:20"), t.deps());
  await t.scrollDeps(0); t.trains(0); t.set("binary_sensor.trains", "on"); await wait(100);
  t.check("a refresh doesn't jump back to it", t.deps().times[0] === "10:00", t.deps());
});

scenario("travel: another station, or coming back, starts at the top", async (t) => {
  await t.travel(); await t.scrollDeps(4); t.tap("Next station"); await wait(100);
  t.check("Two from the top", t.deps().head === "Departures from Two" && t.deps().times[0] === "10:00", t.deps());
  await t.scrollDeps(4); await t.remount();
  t.check("back to One from the top", t.deps().head === "Departures from One" && t.deps().times[0] === "10:00", t.deps());
});

scenario("travel: a short list has no fade", async (t) => {
  await t.travel(0, 3);
  t.check("three, no fade", t.deps().times.length === 3 && !t.deps().more, t.deps());
});

scenario("travel: every status fits the Home tile", async (t) => {
  // The Home tile's line (packages/home_hub_trains.yaml: the summary, with two shortened)
  const lines = ["On time", "Minor delays", "Some cancellations", "Delays", "Major delays", "Cancellations",
                 "Major disruption", "No trains running", "None until morning", "No train information"];
  t.set("binary_sensor.trains", "on", { status: "On time", severity: "major" }); await t.home();
  const cut = [];
  for (const status of lines) {
    t.set("binary_sensor.trains", "on", { status, severity: "major" }); await wait(50);
    const f = t.fits("Travel");
    if (!f.fits || f.text !== status) cut.push(f);
  }
  t.check("none cut short", cut.length === 0, cut);
});

/* ---------- Pick and mix ---------- */
scenario("home: tiles come from the tab list", async (t) => {
  t.set("binary_sensor.rain", "on", { status: "Light rain 15:00", severity: "minor" });
  t.set("weather.home", "cloudy", { temperature: 8 });
  t.set("light.a", "on", {});
  await t.mount({ screen: "home", tabs: [
    { screen: "home", name: "Home", icon: "home", fixed: true },
    { screen: "weather", name: "Weather", icon: "rain", alert: "binary_sensor.rain", temperature: "weather.home" },
    { screen: "lights", name: "Lights", icon: "bulb", count_on: [{ entity: "light.a" }] },
    { screen: "music", name: "Music", icon: "music", local: "music" }] });
  t.check("a tile per tab, without Home", t.tiles().join() === "Weather,Lights,Music", t.tiles());
  t.check("the alert entity gives the status", t.tile("Weather").status === "8° · Light rain 15:00", t.tile("Weather"));
  t.check("lights are counted", t.tile("Lights").status === "1 on", t.tile("Lights"));
});

scenario("weather: works without the rain sensor", async (t) => {
  await t.weather(nextHour());
  t.card.setConfig({ screen: "weather", locations: [{ name: "Leeds", weather: "weather.home" }] }); await wait(50);
  t.check("no banner, but conditions", t.now().banner === "" && t.now().text.includes("8°"), t.now());
});

scenario("travel: Tube only shows no trains", async (t) => {
  t.set("sensor.tube", "1", { available: true, lines: [{ line: "Victoria", status: "Minor Delays", detail: "" }] });
  await t.mount({ screen: "travel", tube: "sensor.tube" });
  t.check("only the Tube", t.all().includes("Victoria") && !/train|Departures/i.test(t.all()), t.all());
});

scenario("travel: trains only shows no Tube", async (t) => {
  await t.travel();
  t.check("departures, no Tube", t.all().includes("Departures from One") && !t.all().includes("Tube"), t.all());
});

/* ---------- Other people's devices ---------- */
const plainStat = (state, more = {}) => ["climate.hall", state, { temperature: 20, current_temperature: 18.5, hvac_action: "heating", min_temp: 7, max_temp: 35, hvac_modes: ["heat", "off"], ...more }];

scenario("heating: a plain thermostat has no schedule or boost", async (t) => {
  t.set(...plainStat("heat"));
  await t.mount({ screen: "heating", main: { entity: "climate.hall", name: "Hall" } });
  t.check("temperature, target and what it's doing", /18\.5°.*Heating.*20\.0°/.test(t.card2().all), t.card2().all);
  t.check("no Resume or Boost", !/Resume|oost/.test(t.all()), t.all());
  t.answer["climate.set_temperature"] = async (c) => { await wait(300); t.set(...plainStat("heat", { temperature: c.temperature })); };
  t.tap("Higher"); await wait(6000);
  t.check("sent, and settles quickly", t.calls.at(-1)?.temperature === 20.5 && t.card2().target === "20.5°" && !t.card2().busy, [t.calls, t.card2()]);
});

scenario("heating: a whole-degree thermostat steps by one", async (t) => {
  t.set(...plainStat("heat", { target_temp_step: 1 }));
  await t.mount({ screen: "heating", main: { entity: "climate.hall" } });
  t.card.shadowRoot.querySelector('[data-act="temp"]').click(); await wait(2000);
  t.check("19", t.calls.at(-1)?.temperature === 19, t.calls);
});

scenario("heating: a thermostat that's off can be turned on", async (t) => {
  t.set(...plainStat("off", { temperature: null, hvac_action: "off" }));
  await t.mount({ screen: "heating", main: { entity: "climate.hall" } });
  t.check("says Off", t.card2().mode.startsWith("Off"), t.card2());
  t.answer["climate.set_hvac_mode"] = async () => { await wait(300); t.set(...plainStat("heat")); };
  t.card.shadowRoot.querySelector('[data-act="on"]').click(); await wait(5000);
  t.check("asks for heat, and shows it", t.calls.at(-1)?.hvac_mode === "heat" && t.card2().target === "20.0°", [t.calls, t.card2()]);
});

scenario("home: a thermostat tile", async (t) => {
  t.set(...plainStat("heat"));
  await t.mount({ screen: "home", tabs: [{ screen: "heating", name: "Heating", icon: "flame", climate: "climate.hall" }] });
  t.check("temperature and action", t.tile("Heating").status === "18.5° · Heating", t.tile("Heating"));
});

const useRows = () => Array.from({ length: 11 }, (_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - 10 + i); return { start: d.getTime(), change: i === 10 ? 3 : 5 }; });
scenario("energy: a running meter shows today's use, not its reading", async (t) => {
  t.ws = async (m) => ({ [m.statistic_ids[0]]: useRows() });
  t.set("sensor.meter", "45210", { unit_of_measurement: "kWh" });
  await t.mount({ screen: "energy", fuels: [{ name: "Electricity", meter: "sensor.meter" }] });
  t.check("3 today, 5 on average", t.all().includes("3.0 kWh") && t.all().includes("average 5.0 kWh") && !t.all().includes("45210"), t.all());
});

scenario("energy: Wh and cubic metres", async (t) => {
  t.ws = async (m) => ({ [m.statistic_ids[0]]: useRows() });
  t.set("sensor.today", "2500", { unit_of_measurement: "Wh" });
  t.set("sensor.gas", "900", { unit_of_measurement: "m³" });
  await t.mount({ screen: "energy", fuels: [{ name: "Electricity", today: "sensor.today" }, { name: "Gas", meter: "sensor.gas" }] });
  t.check("2.5 kWh and 3.0 m³", t.all().includes("2.5 kWh") && t.all().includes("3.0 m³"), t.all());
});

scenario("washing: works with only the status sensor", async (t) => {
  t.set("sensor.wash", "Running · 25 min left", { active: true, severity: "active", minutes_left: 25 });
  await t.mount({ screen: "washing", status: "sensor.wash" });
  t.check("time left, no progress bar", t.all().includes("25 min") && !t.all().includes("%"), t.all());
});

scenario("polling: a screen with nothing to poll doesn't loop", async (t) => {
  t.set(...plainStat("heat"));
  await t.mount({ screen: "heating", main: { entity: "climate.hall" } }); // no history sensor
  const poll = t.card._poll;
  let count = 0;
  t.card._poll = function () { count++; return count > 50 ? undefined : poll.call(this); };
  t.card._poll(); await wait(2000);
  t.check("asked once", count === 1, count);
});
