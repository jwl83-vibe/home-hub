/*
 * Home hub card: renders the home hub screens. It contains no business rules; those live in
 * Home Assistant template sensors (packages/).
 *
 * This is the element itself: configuration, redrawing, the clock, the tab strip and taps. What
 * each screen shows is in screens/, and the parts they share are in lib/.
 */
import "./lib/font.js";
import { bus } from "./lib/bus.js";
import { clockOf } from "./lib/format.js";
import { STYLES } from "./lib/styles.js";
import { stripState, tabBar, tilesOf } from "./lib/tabs.js";
import { SCREENS, placeholder } from "./screens/index.js";

/* Update a container to new HTML, replacing only the top-level blocks whose
 * HTML changed. Unchanged blocks stay as they are, so a live camera stream in
 * one block keeps playing while other blocks update. */
const patch = (container, html) => {
  const tpl = document.createElement("template");
  tpl.innerHTML = html;
  const next = [...tpl.content.children];
  const prev = [...container.children];
  next.forEach((node, i) => {
    const source = node.outerHTML;
    if (prev[i] && prev[i]._source === source) return;
    node._source = source;
    if (prev[i]) prev[i].replaceWith(node);
    else container.appendChild(node);
  });
  prev.slice(next.length).forEach((node) => node.remove());
};

class HomeHubCard extends HTMLElement {
  setConfig(config) {
    if (!config.screen) throw new Error("home-hub-card: 'screen' is required");
    this._config = { tabs: [], ...config };
    if (config.screen === "home" && !config.tiles) this._config.tiles = tilesOf(this._config.tabs);
    this._screen = SCREENS[config.screen] || placeholder(config.screen);
    this._watched = null;
    this._unsubscribe();
    this._subscribe();
    if (this._hass) this._render();
  }

  connectedCallback() {
    this._onBus = this._onBus || (() => this._renderSoon());
    bus.on(this._onBus);
    if (this._hass && this.shadowRoot) this._renderSoon(); // e.g. the radio changed while away
    this._subscribe();
    this._poll();
    this._tick();
    this._onResize = this._onResize || (() => this._fit());
    window.addEventListener("resize", this._onResize);
    requestAnimationFrame(() => this._fit()); // once Home Assistant has laid out the view
    // A card re-shown by Home Assistant keeps its strip: re-sync its position
    const strip = this.shadowRoot?.querySelector(".strip");
    if (strip) {
      strip.scrollLeft = stripState.left;
      requestAnimationFrame(() => this._revealSelected(strip));
    }
  }

  disconnectedCallback() {
    this._screen.leave?.(); // e.g. Weather goes back to Next hours next time
    bus.off(this._onBus);
    this._unsubscribe();
    window.removeEventListener("resize", this._onResize);
    clearTimeout(this._clockTimer);
    this._clockTimer = null;
    clearTimeout(this._pollTimer);
    this._pollTimer = null;
  }

  /* One-off WebSocket requests (e.g. statistics), repeated every `every` ms while
   * the card is on screen. Results arrive in `data` under each key. */
  _poll() {
    clearTimeout(this._pollTimer);
    if (!this._hass || !this.isConnected || !this._screen.polls) return;
    const polls = this._screen.polls(this._config);
    if (!polls.length) return; // e.g. Heating without trend lines
    this._data = this._data || {};
    polls.forEach(({ key, message }) =>
      this._hass
        .callWS(message)
        .then((result) => {
          this._data[key] = result;
          this._renderSoon();
        })
        .catch((err) => console.warn("home-hub-card: request failed", message, err))
    );
    const every = Math.min(...polls.map((p) => p.every || 30 * 60e3));
    this._pollTimer = setTimeout(() => this._poll(), every);
  }

  /* Update the header clock just after each second starts, while on screen.
   * Only the clock's text changes; the rest of the screen is not redrawn. */
  _tick() {
    clearTimeout(this._clockTimer);
    if (!this.isConnected) return;
    const el = this.shadowRoot?.querySelector(".clock");
    if (el && this._hass) {
      const { time, date } = clockOf(new Date(), this._hass.config.time_zone);
      el.querySelector(".time").textContent = el.classList.contains("big") ? time.slice(0, 5) : time;
      el.querySelector(".date").textContent = date;
    }
    this._clockTimer = setTimeout(() => this._tick(), 1005 - (Date.now() % 1000));
  }

  /* Subscriptions run only while the card is on screen. Home Assistant's
   * connection re-subscribes by itself after a reconnect. */
  _subscribe() {
    if (this._subs || !this._hass || !this.isConnected || !this._screen.subscriptions) return;
    this._data = {};
    this._subs = this._screen.subscriptions(this._config).map(({ key, message }) =>
      this._hass.connection
        .subscribeMessage((event) => {
          this._data[key] = event;
          this._renderSoon();
        }, message)
        .catch((err) => console.warn("home-hub-card: subscription failed", message, err))
    );
  }

  _unsubscribe() {
    (this._subs || []).forEach((p) => p.then((unsub) => unsub && unsub()));
    this._subs = null;
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    this._subscribe();
    if (first) this._poll();
    // Redraw only when an entity this screen or the tab bar reads has changed.
    const ids = [
      ...this._screen.entities(this._config),
      ...this._config.tabs.map((t) => t.alert),
    ].filter(Boolean);
    const now = ids.map((id) => hass.states[id]);
    if (this._camera) this._camera.hass = hass; // the stream card needs every update
    if (this._watched && now.every((s, i) => s === this._watched[i])) return;
    this._watched = now;
    if (this.shadowRoot) this._renderSoon();
    else this._render(); // the first drawing at once
  }

  /* Redraw once for everything that arrives together (e.g. Weather's eight
   * forecasts come within a few milliseconds of each other): a redraw takes
   * tens of milliseconds on a small wall panel. The wait is about one frame. */
  _renderSoon() {
    if (this._renderTimer) return;
    this._renderTimer = setTimeout(() => {
      this._renderTimer = null;
      if (this._hass) this._render();
    }, 16);
  }

  // Draw a waiting redraw straight away (after a tap)
  _renderNow() {
    if (this._renderTimer) this._render();
  }

  _render() {
    clearTimeout(this._renderTimer); // drawn now, so no need to again
    this._renderTimer = null;
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" }).innerHTML =
        `<style>${STYLES}</style><div class="frame"><div class="screen"></div><div class="bar"></div></div>`;
      this.shadowRoot.addEventListener("click", (e) => this._onClick(e));
      // Screen actions from inputs (e.g. the music search box)
      this.shadowRoot.addEventListener("input", (e) => {
        const el = e.target.closest("[data-act]");
        if (el && this._screen.act) {
          this._screen.act(el.dataset.act, { ...el.dataset, value: el.value }, this._hass, this._config);
          this._renderNow();
        }
      });
      // Enter (the keyboard's search key) closes the on-screen keyboard to show the results
      this.shadowRoot.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && e.target.matches("input")) e.target.blur();
      });
    }
    const c = this._config;
    const screen = this.shadowRoot.querySelector(".screen");
    patch(screen, this._screen.render(c, this._hass, this._data || {}));
    this._screen.after?.(screen); // e.g. Travel keeps its list's place
    // A new clip starts at once (the tap still counts); if sound isn't allowed, it starts muted
    screen.querySelectorAll("video[data-play]").forEach((v) => {
      if (v._started) return;
      v._started = true;
      v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
    });
    patch(this.shadowRoot.querySelector(".bar"), tabBar(c.tabs, c.screen, this._hass));
    this._tick(); // fill a newly drawn clock straight away
    this._fit();
    this._syncStrip();
    this._mountCamera();
  }

  /* Size the frame to the visible space below the card's top, so the tab bar is
   * always on screen (Home Assistant's top bar may or may not be shown). */
  _fit() {
    const frame = this.shadowRoot?.querySelector(".frame");
    if (!frame || !this.isConnected) return;
    const top = frame.getBoundingClientRect().top + window.scrollY;
    const height = Math.round((window.visualViewport?.height || window.innerHeight) - Math.max(0, top));
    if (height > 200) frame.style.height = `${height}px`;
  }

  /* Tab strip: restore the shared scroll position on a newly drawn strip, bring the
   * selected tab into view if it's hidden, and keep the fades and edge markers current. */
  _syncStrip() {
    const strip = this.shadowRoot?.querySelector(".strip");
    if (!strip) return;
    if (!strip._wired) {
      strip._wired = true;
      strip.scrollLeft = stripState.left;
      strip.addEventListener("scroll", () => {
        stripState.left = strip.scrollLeft;
        this._markStrip(strip);
      }, { passive: true });
      // A mouse wheel moves the strip sideways, one tab per notch (desktop)
      strip.addEventListener("wheel", (e) => {
        if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
        e.preventDefault();
        const tab = strip.querySelector(".tab");
        strip.scrollBy({ left: Math.sign(e.deltaY) * (tab ? tab.offsetWidth : 100), behavior: "smooth" });
      }, { passive: false });
      requestAnimationFrame(() => {
        this._revealSelected(strip); // after layout
        this._markStrip(strip);
      });
    }
    this._markStrip(strip);
  }

  _revealSelected(strip) {
    if (!strip.clientWidth) return;
    const tab = strip.querySelector(".tab.selected");
    // On a fixed tab (Home), show the strip from its start
    if (!tab) {
      if (strip.scrollLeft > 0) strip.scrollTo({ left: 0, behavior: "smooth" });
      return;
    }
    // Reveal one neighbouring tab too, so the selected tab isn't under the edge fade
    const step = tab.offsetWidth + parseFloat(getComputedStyle(strip).columnGap || 0);
    const left = tab.offsetLeft; // the strip is the tab's offsetParent
    const right = left + tab.offsetWidth;
    if (left < strip.scrollLeft) strip.scrollTo({ left: Math.max(0, left - step), behavior: "smooth" });
    else if (right > strip.scrollLeft + strip.clientWidth) {
      strip.scrollTo({ left: right + step - strip.clientWidth, behavior: "smooth" });
    }
  }

  _markStrip(strip) {
    if (!strip.clientWidth) return; // not laid out yet
    const wrap = strip.parentElement;
    const start = strip.scrollLeft;
    const end = start + strip.clientWidth;
    const hidden = { left: [], right: [] };
    for (const tab of strip.querySelectorAll(".tab")) {
      const left = tab.offsetLeft; // the strip is the tab's offsetParent
      if (left + tab.offsetWidth <= start + 2) hidden.left.push(tab);
      else if (left >= end - 2) hidden.right.push(tab);
    }
    strip.classList.toggle("more-left", hidden.left.length > 0);
    strip.classList.toggle("more-right", hidden.right.length > 0);
    for (const side of ["left", "right"]) {
      // problems only (amber or red); blue "active" tabs don't get a marker
      const tones = hidden[side].map((t) => ["red", "amber"].find((c) => t.classList.contains(c)));
      const tone = ["red", "amber"].find((c) => tones.includes(c)) || "";
      wrap.querySelector(`.edge.${side}`).className = `edge ${side} ${tone}`;
    }
  }

  _onClick(e) {
    // Tabs navigate inside Home Assistant without reloading the page.
    const tab = e.target.closest("a[data-nav]");
    if (tab) {
      e.preventDefault();
      history.pushState(null, "", tab.getAttribute("href"));
      window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
      return;
    }
    // Screen actions (e.g. music browsing and playback), handled by the screen
    const act = e.target.closest("button[data-act]");
    if (act && this._screen.act) {
      const scroll = act.dataset.act === "open" || act.dataset.act === "back";
      this._screen.act(act.dataset.act, { ...act.dataset }, this._hass, this._config);
      this._renderNow(); // a tap shows at once
      if (scroll) this.shadowRoot.querySelector(".screen").scrollTop = 0;
      // data-top: the result shows at the top (e.g. a Recent clip plays in the camera's place)
      else if ("top" in act.dataset) this.shadowRoot.querySelector(".screen").scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    // Buttons call a Home Assistant action, e.g. light.toggle or script.turn_on.
    const btn = e.target.closest("[data-service]");
    if (btn) {
      const [domain, service] = btn.dataset.service.split(".");
      this._hass.callService(domain, service, { entity_id: btn.dataset.entity.split(",") });
    }
  }

  /* The live stream is Home Assistant's own picture-entity card, created once
   * and mounted into the screen's camera slot. */
  async _mountCamera() {
    const slot = this.shadowRoot.querySelector(".camera-slot");
    if (!slot || slot.firstElementChild || !this._config.camera) return;
    if (!this._camera) {
      const helpers = await window.loadCardHelpers();
      this._camera = helpers.createCardElement({
        type: "picture-entity",
        entity: this._config.camera,
        camera_view: "live",
        show_name: false,
        show_state: false,
        fit_mode: "cover",
        aspect_ratio: "4:3",
        tap_action: { action: "none" },
        hold_action: { action: "none" },
      });
      this._camera.hass = this._hass;
    }
    if (!slot.firstElementChild) slot.appendChild(this._camera);
  }

  getCardSize() {
    return 20;
  }
}

if (!customElements.get("home-hub-card")) customElements.define("home-hub-card", HomeHubCard);
