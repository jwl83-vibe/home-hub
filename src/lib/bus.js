/* ---------- Things that live on this device only ----------
 * The radio plays in this browser, so its state isn't in Home Assistant. Every card
 * redraws when `bus` fires (cards subscribe while on screen). A tab or home tile
 * with `local: music` takes its tone and status from here. */
export const bus = { fns: new Set(), on(f) { this.fns.add(f); }, off(f) { this.fns.delete(f); }, emit() { this.fns.forEach((f) => f()); } };
