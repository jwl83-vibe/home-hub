import { alertTone, esc, link } from "./html.js";
import { icon } from "./icons.js";
import { localOf } from "./player.js";

/* tabs: [{screen, name, icon, fixed?, alert?, tint?}], plus the Home tile's options (tilesOf)
 * Fixed tabs stay on the left; the rest are in a strip that scrolls sideways (the
 * element keeps its position and shows edge markers for alerts on hidden tabs).
 * A tab is tinted by alertTone of its alert entity (amber or red from severity). */
export const tabBar = (tabs, current, hass) => {
  if (!tabs.length) return ""; // a view without tabs
  const tab = (t) => {
    const selected = t.screen === current;
    const cls = selected ? "selected" : alertTone(hass.states[t.alert], t.tint) || localOf(t.local).tone;
    return `<a class="tab ${cls}" ${link(t.screen)} ${selected ? 'aria-current="page"' : ""}>
              ${icon(t.icon)}<span>${esc(t.name)}</span></a>`;
  };
  const fixed = tabs.filter((t) => t.fixed);
  return `<nav class="tabs" aria-label="Tabs" style="--fixed: ${fixed.length}">
    ${fixed.map(tab).join("")}
    <div class="strip-wrap"><div class="strip">${tabs.filter((t) => !t.fixed).map(tab).join("")}</div>
      <i class="edge left"></i><i class="edge right"></i></div></nav>`;
};

/* Home tiles from the tab list: every tab but Home itself. The tile's line comes from
 * `status`, or the alert entity when there's no other source for it. */
export const tilesOf = (tabs) => tabs.filter((t) => t.screen !== "home").map((t) =>
  ({ ...t, status: t.status || (t.count_on || t.local || t.text || t.climate ? undefined : t.alert) }));

/* The strip's scroll position, shared by every view's card so the bar doesn't jump
 * when the screen changes. */
export const stripState = { left: 0 };
