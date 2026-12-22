import { bus } from "./bus.js";

/* ---------- Commands waiting for a device ----------
 * What was tapped shows at once and is held until the device has really changed:
 *   commands.set(key, value, { kind, matches, send })  show value; send it
 *   commands.get(key, hass)  -> { value, busy } while held, or null (show the real state)
 *   commands.failed(key)     -> true for a few seconds after an error or no reply
 * matches(hass) says whether the real state is now the value. A newer tap on the same
 * key replaces the older one. Each kind of device has its timings:
 *   delay    wait for more taps before sending (the last one wins)
 *   settle   how long the state must keep matching before it's believed
 *   echoes   the integration reports our own command back at once, so a match means
 *            nothing until it has settled: stay busy until then
 *   timeout  give up, show the real state and say "Didn't respond" */
const KINDS = {
  light: { delay: 0, settle: 2e3, echoes: false, timeout: 15e3 }, // Tuya: 0.7 s
  mode: { delay: 1200, settle: 12e3, echoes: true, timeout: 90e3 }, // Steinel: can flip back after 9 s
  zone: { delay: 0, settle: 20e3, echoes: true, timeout: 180e3 }, // Bosch: polled every 60 s
  target: { delay: 1200, settle: 20e3, echoes: true, timeout: 180e3 },
  // Thermostats that answer promptly (the default; the two above are for `slow: true`)
  zoneFast: { delay: 0, settle: 2e3, echoes: false, timeout: 60e3 },
  targetFast: { delay: 1200, settle: 2e3, echoes: false, timeout: 60e3 },
};

const SPIN_AFTER = 1000; // no spinner for devices that answer within a second

const SAY_FAILED = 4000;

export const NO_REPLY = "Didn't respond";

export const commands = {
  held: {}, failures: {},
  set(key, value, { kind, matches, send }) {
    const k = KINDS[kind];
    clearTimeout(this.held[key]?.timer);
    delete this.failures[key];
    const it = (this.held[key] = { value, k, matches, at: Date.now(), sent: null, okSince: null });
    const go = () => {
      it.sent = Date.now();
      setTimeout(() => bus.emit(), k.timeout + 50);
      Promise.resolve(send()).catch((err) => {
        console.warn("home-hub-card: command failed", key, err);
        if (this.held[key] === it) this._fail(key, Date.now());
      });
    };
    if (k.delay) it.timer = setTimeout(go, k.delay);
    else go();
    setTimeout(() => bus.emit(), SPIN_AFTER + 50);
    bus.emit();
  },
  drop(key) { clearTimeout(this.held[key]?.timer); delete this.held[key]; },
  get(key, hass) {
    const it = this.held[key];
    if (!it) return null;
    const now = Date.now();
    if (it.sent) {
      const ok = it.matches(hass);
      if (!ok) it.okSince = null;
      else if (!it.okSince) { it.okSince = now; setTimeout(() => bus.emit(), it.k.settle + 50); }
      const late = now - it.sent >= it.k.timeout;
      if (ok && (late || now - it.okSince >= it.k.settle)) { this.drop(key); return null; }
      if (late) { this._fail(key, it.sent + it.k.timeout); return null; }
    }
    return { value: it.value, busy: now - it.at >= SPIN_AFTER && (it.k.echoes || !it.okSince) };
  },
  failed(key) { return Date.now() < (this.failures[key] || 0); },
  _fail(key, at) {
    this.drop(key);
    this.failures[key] = at + SAY_FAILED;
    setTimeout(() => bus.emit(), Math.max(0, at + SAY_FAILED - Date.now()) + 50);
    setTimeout(() => bus.emit(), 0); // may be called while rendering
  },
};
