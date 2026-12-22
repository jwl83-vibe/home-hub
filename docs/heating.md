# Heating

<img src="images/heating.png" alt="Heating: the main room with its target, and a list of the other rooms" width="300">

Works with thermostats (`climate` entities) that have one target temperature. No package file is
needed. Ones with separate heating and cooling targets aren't supported.

1. Find your thermostats in **Developer tools > States** by searching for `climate.`.
2. In `dashboards/home_hub.yaml`, uncomment the Heating line in the tab list and the Heating view,
   and enter your thermostats. The main one is shown first; tap a room to control it.
3. `history` is optional: a temperature sensor for the same room, for the trend line. If the
   thermostat is the only thermometer, leave it out. `trend_hours` sets how far back the line goes.

Buttons appear only if the thermostat supports them: **Resume schedule** needs an `auto` mode, and
**Boost** a `boost` preset.

If your thermostats go through a slow cloud service, and the target jumps back for a few seconds
after you change it, add `slow: true` to the view. The card then waits longer for them to settle.

If a thermostat reports the whole system's heating rather than its own, add `system_action: true`
to its line to hide its flame.

## Bosch EasyControl

With the [ha_bosch](https://github.com/CaseyRo/ha_bosch) integration you can also have a boiler row,
fault warnings, and "Until 22:00" when a target differs from the schedule:

1. Copy `packages/home_hub_bosch.yaml` and change the zones marked `CHANGE ME`.
2. In the Heating view, uncomment `boiler` and `schedule`, and add `slow: true`.
3. For warnings on the tab, use `alert: sensor.home_hub_boiler` in the tab list instead of
   `climate:`.
