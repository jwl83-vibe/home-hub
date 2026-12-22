import { bus } from "./bus.js";

/* The radio player: one audio element for the page, so it keeps playing on other tabs.
 * state: stopped | loading | playing | error. A page reload stops it. */
export const player = {
  audio: null, item: null, state: "stopped",
  volume: Math.min(1, Math.max(0.1, Number(localStorage.getItem("home-hub-volume")) || 0.7)),
  set(state) { this.state = state; bus.emit(); },
  async play(hass, item) {
    this.item = item;
    this.set("loading");
    try {
      const r = await hass.callWS({ type: "media_source/resolve_media", media_content_id: item.id });
      if (this.item !== item || this.state !== "loading") return; // changed meanwhile
      const a = this.audio || this._make();
      a.src = r.url.startsWith("/") ? hass.hassUrl(r.url) : r.url;
      a.volume = this.volume;
      await a.play();
    } catch (err) {
      console.warn("home-hub-card: can't play", item, err);
      if (this.item === item && this.state !== "stopped") this.set("error");
    }
  },
  stop() {
    this.set("stopped");
    if (this.audio) { this.audio.pause(); this.audio.removeAttribute("src"); this.audio.load(); }
  },
  step(d) {
    this.volume = Math.round(Math.min(1, Math.max(0.1, this.volume + d)) * 10) / 10;
    localStorage.setItem("home-hub-volume", this.volume);
    if (this.audio) this.audio.volume = this.volume;
    bus.emit();
  },
  _make() {
    const a = (this.audio = new Audio());
    a.preload = "none";
    a.addEventListener("playing", () => this.state !== "stopped" && this.set("playing"));
    a.addEventListener("waiting", () => this.state === "playing" && this.set("loading"));
    a.addEventListener("error", () => this.state !== "stopped" && a.getAttribute("src") && this.set("error"));
    a.addEventListener("ended", () => this.set("stopped"));
    return a;
  },
};

const LOCAL = {
  music: () => ({
    tone: ["playing", "loading"].includes(player.state) ? "blue" : "",
    status: player.state === "playing" ? `Playing · ${player.item.title}`
          : player.state === "loading" ? "Connecting…" : "Radio",
  }),
};

export const localOf = (key) => (LOCAL[key] ? LOCAL[key]() : { tone: "", status: "" });
