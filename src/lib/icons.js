/* Icons: 24 px viewBox line icons */
const ICONS = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  train: '<rect x="5" y="3" width="14" height="13" rx="3"/><path d="M5 10h14M8 20l-2 2M16 20l2 2"/>',
  rain: '<path d="M20 15.5A4.5 4.5 0 0 0 16 9a6 6 0 0 0-11.6 2A4 4 0 0 0 5 19h11"/><path d="M8 21l1-2M12 21l1-2M16 21l1-2"/>',
  doorbell: '<rect x="7" y="2" width="10" height="20" rx="3"/><circle cx="12" cy="8" r="2"/><circle cx="12" cy="16" r="1.5"/>',
  grid: '<rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  alert: '<path d="M12 8v5M12 16.5v.5"/><path d="M10.3 3.9L2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
  // Weather
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  cloud: '<path d="M20 16.5A4.5 4.5 0 0 0 16 10a6 6 0 0 0-11.6 2A4 4 0 0 0 5 20h11"/>',
  partlycloudy: '<path d="M8 3v1M3.5 5.5l.7.7M2 10h1M12.5 5.5l-.7.7"/><path d="M5.2 10.3A3 3 0 0 1 11 9"/><path d="M20 17.5A3.5 3.5 0 0 0 17 12a5 5 0 0 0-9.6 1.5A3.5 3.5 0 0 0 8 20.5h9"/>',
  partlycloudynight: '<g transform="translate(1 1) scale(.45)" stroke-width="4.4"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></g><path d="M20 17.5A3.5 3.5 0 0 0 17 12a5 5 0 0 0-9.6 1.5A3.5 3.5 0 0 0 8 20.5h9"/>',
  snow: '<path d="M20 15.5A4.5 4.5 0 0 0 16 9a6 6 0 0 0-11.6 2A4 4 0 0 0 5 19h11"/><path d="M8 21.5h.01M12 21.5h.01M16 21.5h.01"/>',
  lightning: '<path d="M20 15.5A4.5 4.5 0 0 0 16 9a6 6 0 0 0-11.6 2A4 4 0 0 0 5 19h2.5"/><path d="M13 12.5l-3 5h4l-3 5"/>',
  // Entrance and home
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  flame: '<path d="M12 22c4 0 7-2.7 7-6.6 0-3.6-2.6-6.1-4.1-8.4-.6 1.8-1.6 3-2.9 3.5.3-3.2-1-6.4-3.5-8.5C8.4 5.6 5 8.7 5 15.4 5 19.3 8 22 12 22z"/>',
  bolt: '<path d="M13 2L4.5 13.5H11L10 22l8.5-11.5H12z"/>',
  washer: '<rect x="4" y="2" width="16" height="20" rx="3"/><circle cx="12" cy="13.5" r="4.5"/><path d="M8 6h.01M11 6h.01"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.6.6 1 1.4 1 2.5h6c0-1.1.4-1.9 1-2.5A6 6 0 0 0 12 3z"/>',
  music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  play: '<path d="M7 4.5l12 7.5-12 7.5z"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  chevron: '<path d="M9 6l6 6-6 6"/>',
  back: '<path d="M15 6l-6 6 6 6"/>',
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  swap: '<path d="M7 4L3 8l4 4M3 8h14M17 12l4 4-4 4M21 16H7"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
};

export const icon = (name) =>
  `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
     stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`;

/* Met.no / Home Assistant weather conditions -> icon */
const CONDITION_ICONS = {
  sunny: "sun",
  "clear-night": "sun", // the moon comes from the time of day (NIGHT_ICONS)
  partlycloudy: "partlycloudy",
  cloudy: "cloud", fog: "cloud", windy: "cloud", "windy-variant": "cloud", exceptional: "cloud",
  rainy: "rain", pouring: "rain", "snowy-rainy": "rain", hail: "rain",
  snowy: "snow",
  lightning: "lightning", "lightning-rainy": "lightning",
};

const WET_ICONS = new Set(["rain", "snow", "lightning"]);

// At night, where the weather is, these swap for a moon version
const NIGHT_ICONS = { sun: "moon", partlycloudy: "partlycloudynight" };

/* Is it night at `time` (a Date) at a place { latitude, longitude }? From the sun's height
 * (to within a few minutes): night is below -0.8 degrees, as for sunrise and sunset. */
export const isNight = (time, { latitude, longitude }) => {
  const rad = Math.PI / 180;
  const days = time.getTime() / 864e5 - 10957.5; // since noon UTC on 1 Jan 2000
  const g = (357.53 + 0.9856003 * days) * rad; // mean anomaly
  const l = (280.46 + 0.9856474 * days + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad; // ecliptic longitude
  const tilt = 23.44 * rad;
  const dec = Math.asin(Math.sin(tilt) * Math.sin(l));
  const ra = Math.atan2(Math.cos(tilt) * Math.sin(l), Math.cos(l));
  const hour = (280.46062 + 360.98564737 * days + longitude) * rad - ra; // the sun's hour angle
  const sin = Math.sin(latitude * rad) * Math.sin(dec) + Math.cos(latitude * rad) * Math.cos(dec) * Math.cos(hour);
  return sin < Math.sin(-0.833 * rad);
};

/* A weather icon: blue when wet (a precipitation icon, or mm > 0). */
export const weatherIcon = (condition, mm = 0, night = false) => {
  const day = CONDITION_ICONS[condition] || "cloud";
  const name = (night && NIGHT_ICONS[day]) || day;
  return `<span class="wx ${mm > 0 || WET_ICONS.has(name) ? "wet" : ""}">${icon(name)}</span>`;
};
