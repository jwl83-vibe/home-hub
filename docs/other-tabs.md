# Music, Lights and Clock

These need no package file.

## Music

<img src="images/music.png" alt="Music: radio stations by category, language and country" width="300">

Needs the **Radio Browser** integration, which Home Assistant normally adds when you first set it
up. If it's missing: **Settings > Devices & services > Add integration > Radio Browser**.

Stations play in the browser you're using, not on a speaker, and stop if the page reloads. If you
open Home Assistant over `https://`, stations that only offer `http://` won't play.

## Lights

<img src="images/lights.png" alt="Lights: a tile per light, All on, All off, and an outdoor light" width="300">

In `dashboards/home_hub.yaml`, uncomment the Lights line in the tab list and the Lights view, and
replace the example lights with yours. `name` is optional.

A light whose behaviour is set by a `select` entity (such as an outdoor light with a motion sensor)
can show that mode instead, and a tap steps through it. `modes` gives the select's options and how
to show them:

```yaml
- entity: light.front
  name: Front light
  mode: select.front_light_mode
  modes: { sensor: Sensor, "on": "On", "off": "Off" } # keep the quotes round on and off
```

These appear under Outdoor, and All on / All off leaves them alone.

## Clock

<img src="images/clock.png" alt="The clock: large dim digits on black" width="480">

A large, dim clock without tabs, for a wall screen at night. Uncomment its view and open
`/home-hub/clock`. A tap opens Home.
