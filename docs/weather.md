# Weather

<img src="images/weather.png" alt="Weather: a rain warning, current conditions, the next hours and the next days" width="300">

Needs a weather entity with hourly and daily forecasts. Home Assistant normally creates one when
you first set it up, from Met.no. It's named after your home: a home called "Rose Cottage" gets
`weather.forecast_rose_cottage`.

## Enter your weather entity

In **Developer tools > States**, search for `weather.` to find its name. Unless it's
`weather.forecast_home`, replace that name in:

- `packages/home_hub_weather.yaml`: the list marked `CHANGE ME`
- `dashboards/home_hub.yaml`: the Weather line in the tab list, and `locations` in the Weather view

## Add more places

1. Add each place with **Settings > Devices & services > Add integration > Met.no**, giving its
   name and position. Note the new entity's name in **Developer tools > States**.
2. Add it to the list in `packages/home_hub_weather.yaml`.
3. Add it to `locations` in the dashboard, with its position (used to show sun or moon):

   ```yaml
   - { name: Edinburgh, weather: weather.edinburgh, latitude: 55.95, longitude: -3.19 }
   ```

4. In another time zone? Add `time_zone: America/New_York` to that line, and the place's offset in
   the package, so that "today" is its own day:

   ```yaml
   utc_offset: { weather.new_york: "-05:00" }
   ```

   The offset is fixed, so where the clocks change it's an hour out for part of the year. That only
   affects which hours count as today in the rain warning.

The first place in both lists is the main one: it's shown first and drives the Home tile.

## What the rain warning means

It covers the rest of today, and shows when it's raining now, any hour is forecast wet, or the
total is at least 0.5 mm. The wettest hour names it:

| Wettest hour | Name | Colour |
|---|---|---|
| under 0.5 mm | Drizzle | Amber |
| under 2.5 mm | Light rain | Amber |
| under 4 mm | Rain | Red |
| 4 mm or more | Heavy rain | Red |

Snow works the same way (Light snow, Snow, Heavy snow). Change the numbers in the package file.

The package assumes °C and mm. The line behind the current temperature shows the last 12 hours, so
it takes a few hours to appear after installing.
