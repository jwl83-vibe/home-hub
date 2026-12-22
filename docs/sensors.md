# What the card expects from each sensor

Write your own sensor with these attributes and the card will show it. Any entity used as a tab's
`alert` can have:

| Attribute | Values |
|---|---|
| `severity` | `active` (blue), `minor` (amber), `major` (red), or `none` / `unknown` (no tint) |
| `status` | The tile's one-line text. Without it, the state is shown |

An entity without a `severity` tints the tab while it's `on`: blue, or the tab's `tint` (`amber` or
`red`).

Icons for tabs and fuels: `home`, `rain`, `sun`, `moon`, `cloud`, `snow`, `lightning`, `train`,
`doorbell`, `person`, `flame`, `bulb`, `bolt`, `washer`, `music`, `clock`, `grid`, `check`, `alert`,
`search`.

## Weather: `rain`

`locations`: a list with one item per place.

| Key | Meaning |
|---|---|
| `entity` | The weather entity, matching the dashboard's `locations` |
| `available` | Whether there is a forecast |
| `on` | Whether to warn about rain |
| `intensity` | Text such as `Light rain` (snow is given a snow icon) |
| `first` | `now`, a time such as `15:00`, or none |
| `mm` | The total for the rest of today |
| `severity` | `none`, `minor` or `major` |

`outdoor` is any temperature sensor with long-term statistics (`state_class: measurement`).

Leave out `rain` or `outdoor` and that part isn't shown.

## Travel: `trains`

`stations`: a list, the default station first.

| Key | Meaning |
|---|---|
| `station` | Its name |
| `severity`, `summary` | The banner's colour and text |
| `messages` | A list of plain-text notices |
| `departures` | A list, as below |

Each departure has `time`, `destination`, `platform`, `status` (display text) and `kind`
(`on_time`, `late`, `very_late` or `cancelled`: its colour). `reason`, `operator`, `origin` and
`coaches` are shown when it's tapped; use an empty string, or 0 coaches, when unknown.

## Travel: `tube`

| Attribute | Meaning |
|---|---|
| `lines` | Lines with problems: a list of `line`, `status` and `detail` (may be empty) |
| `available` | False shows "Tube status unavailable" when there are no `lines` |

TfL's line colours are built in; other names are grey.

## Heating: `boiler` and `schedule` (both optional)

| Sensor | State or attribute | Meaning |
|---|---|---|
| `boiler` | state | `Heating`, `Hot water`, `Idle` or your own text |
| | `firing` | Lights the flame |
| | `gas_today_kwh` | Shown on the right, if set |
| | `problem` | Text for a warning banner, or empty |
| `schedule` | `zones` | `{climate entity: {target, until}}`: what the schedule asks for now, and the time it next changes |

## Entrance

`last_ring` and `last_presence` are timestamp sensors. `status` has `ringing`, true for
`ring_seconds` after a ring.

## Washing: `status`

The state is the banner's text.

| Attribute | Meaning |
|---|---|
| `active` | True during a cycle |
| `minutes_left` | Used for Time left when there's no `remaining` sensor |
| `unload` | True to show Mark unloaded, when the dashboard has an `unload` button |

`started` and `finished` are timestamp sensors.
