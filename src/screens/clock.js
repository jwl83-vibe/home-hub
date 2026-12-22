import { link } from "../lib/html.js";

/* Clock (night): the header clock, large and dim, without seconds; a tap opens Home. */
export default {
  entities: () => [],
  render: () => `<a class="clock big" ${link("home")}><span class="time"></span><span class="date"></span></a>`,
};
