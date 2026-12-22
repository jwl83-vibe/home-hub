/*
 * The screens, by the name used in the dashboard (`screen:`). To add one, write its file and list
 * it here. A screen has:
 *   entities(c)           the entities it reads, so the card redraws only when they change
 *   render(c, hass, data) its HTML
 * and optionally:
 *   subscriptions(c)      WebSocket subscriptions; results arrive in `data` under each key
 *   polls(c)              WebSocket requests repeated on a timer; results arrive the same way
 *   after(root)           runs once it's drawn
 *   act(name, dataset, hass, c)  handles taps on elements with data-act
 *   leave()               resets what was opened or picked, when the screen is left
 * (c is the card's configuration.)
 */
import { header } from "../lib/html.js";
import clock from "./clock.js";
import energy from "./energy.js";
import entrance from "./entrance.js";
import heating from "./heating.js";
import home from "./home.js";
import lights from "./lights.js";
import music from "./music.js";
import travel from "./travel.js";
import washing from "./washing.js";
import weather from "./weather.js";

export const SCREENS = { clock, energy, entrance, heating, home, lights, music, travel, washing, weather };

/* A screen name that isn't in the list shows its title only */
export const placeholder = (screen) => ({
  entities: () => [],
  render: () => header(screen) + `<div class="placeholder">There's no screen with this name</div>`,
});
