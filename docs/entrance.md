# Entrance

<img src="images/entrance.png" alt="Entrance: the camera, last ring, last presence and recent recordings" width="300">

The **Recent** list needs a Reolink camera.

Needs a camera, and a doorbell button, motion sensor or person sensor.

1. Copy `packages/home_hub_entrance.yaml` and enter your sensors at both `CHANGE ME` marks. Doorbells
   that are binary sensors (on when pressed) or event entities both work.
2. In `dashboards/home_hub.yaml`, uncomment the Entrance line in the tab list and the Entrance view,
   and enter your camera.
3. Restart Home Assistant.

For a minute after a ring, the tab turns blue and a countdown runs along the top.

A doorbell with several event types in one entity counts them all as rings. If yours also reports
motion that way, use a separate button entity if it has one.

## Recordings (Reolink only)

The last five rings and visitors can be played from the camera's memory card or a Reolink recorder.

1. In **Developer tools > Template**, enter this with your camera's name, and copy the result:

   ```jinja
   {{ config_entry_id('camera.front_door') }}
   ```

2. Uncomment `recordings` in the view and put that in place of `<config entry>`. The `0` is the
   channel: 0 for a doorbell on its own; on a recorder, its channel number.

Don't share that ID with the file: it's particular to your installation.

## Show Entrance on a wall panel when the bell rings

With [Browser Mod](https://github.com/thomasloven/hass-browser_mod) (HACS) installed and the panel
registered, add an automation like this:

```yaml
alias: Show the front door when the bell rings
mode: restart
triggers:
  - trigger: state
    entity_id: sensor.home_hub_last_ring
    not_from: [unknown, unavailable]
    not_to: [unknown, unavailable]
actions:
  - action: browser_mod.navigate
    data:
      browser_id: [my_panel]
      path: /home-hub/entrance
  - delay: "00:01:00"
  - action: browser_mod.navigate
    data:
      browser_id: [my_panel]
      path: /home-hub/home
```
