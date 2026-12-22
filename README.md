# Home hub

A tile-based Home Assistant dashboard for wall panels, phones and desktops.
Pick the tabs you want: each one is a line and a view in the dashboard file, plus (for some) a
file of sensors.

<img src="docs/images/home-wide.png" alt="The Home screen on a wide screen: a tile for each tab, with weather and travel warnings in amber" width="720">

<img src="docs/images/home.png" alt="Home on a phone" width="230">
<img src="docs/images/weather.png" alt="Weather: rain warning, next hours and next days" width="230">
<img src="docs/images/travel.png" alt="Travel: train departures and Tube lines with problems" width="230">

The pictures use made-up data. Each tab's guide has its own.

| Tab | What it shows | What it needs | Effort |
|---|---|---|---|
| **Weather** | Conditions, rain warning, next 24 hours, next 5 days; several places | A weather entity with hourly and daily forecasts (Home Assistant's default, Met.no, works) | Easy |
| **Travel: Tube** | London lines with problems | London Underground integration | Easy |
| **Travel: trains** | Live departures for one or more stations, delays, messages (Great Britain only) | National Rail UK integration (HACS) and a free API key | Moderate |
| **Music** | Internet radio, played in your browser | Radio Browser integration | Easy |
| **Lights** | On/off tiles, All on / All off | Any lights | Easy |
| **Heating** | Current and target temperature per room, trend lines | Any single-target thermostats | Easy |
| **Energy** | Today against the 30-day average; week, month, year | Electricity, gas or other usage sensors with long-term statistics | Easy |
| **Entrance** | Live camera, last ring, last visitor | A camera and a doorbell or motion sensor. Playing recordings needs Reolink | Easy |
| **Washing** | State, time left, start and finish | A smart machine, or a smart plug with WashData (HACS) | Moderate |
| **Clock** | Large, dim night clock | Nothing | Easy |

Home, Weather, Travel and Music are switched on to begin with. The others are in the
dashboard file, commented out.

## Install

Tested with Home Assistant 2026.10.

You need to be able to edit Home Assistant's configuration files, for example with the File
editor or Studio Code Server app. Take a backup first (**Settings > System > Backups**).

### 1. Add the card

**With [HACS](https://hacs.xyz):** open HACS, then ⋮ > **Custom repositories**. Paste this
repository's address, choose type **Dashboard**, add it, then download **Home hub card**. HACS
registers it for you and offers updates.

**By hand:** copy everything in `dist/` to `<config>/www/home-hub/`. Then go to **Settings >
Dashboards > ⋮ > Resources** and add `/local/home-hub/home-hub-card.js?v=1` as a **JavaScript
module**. (No Resources entry? Turn on Advanced mode in your user profile.) If the `www` folder is
new, restart Home Assistant. When you update the file later, increase the `v=` number.

### 2. Copy the files

`<config>` is the folder that holds `configuration.yaml`.

| Copy | To | When |
|---|---|---|
| `dashboards/home_hub.yaml` | `<config>/dashboards/` | Always |
| `packages/home_hub.yaml` | `<config>/packages/` | Always |
| `packages/home_hub_weather.yaml` | `<config>/packages/` | For Weather |
| `packages/home_hub_trains.yaml` | `<config>/packages/` | For trains |
| `packages/home_hub_tube.yaml` | `<config>/packages/` | For the Tube |
| `packages/home_hub_entrance.yaml` | `<config>/packages/` | For Entrance |
| `packages/home_hub_washing.yaml` | `<config>/packages/` | For Washing |
| `packages/home_hub_bosch.yaml` | `<config>/packages/` | For Heating with Bosch EasyControl only |

Copy only the ones you'll use.

Then make sure `configuration.yaml` loads the packages folder. Add this, or if there is already a
`homeassistant:` section, add only the second line to it:

```yaml
homeassistant:
  packages: !include_dir_named packages
```

### 3. Set up each tab

Follow the page for each tab you want, and change the names marked `CHANGE ME`:

- [Weather](docs/weather.md)
- [Travel](docs/travel.md) (trains, the Tube, or both)
- [Heating](docs/heating.md)
- [Energy](docs/energy.md)
- [Entrance](docs/entrance.md)
- [Washing](docs/washing.md)
- [Music, Lights and Clock](docs/other-tabs.md)

Don't want a tab? Delete or comment out its line in the tab list and its view, both in
`dashboards/home_hub.yaml`.

### 4. Check and restart

**Developer tools > YAML > Check configuration**, then **Restart**. **Home hub** appears in the
sidebar.

## Changing things later

| Changed | Then |
|---|---|
| `dashboards/home_hub.yaml` | Reload the page in the browser |
| Sensors in `packages/home_hub_*.yaml` | **Developer tools > YAML > Template entities** |
| Added a package file for the first time | Restart |

Updating the card through HACS doesn't touch your copies of the dashboard and package files.

## Problems

| You see | Try |
|---|---|
| "Custom element doesn't exist: home-hub-card" | The card isn't registered: check step 1, then reload the page (Ctrl+F5) or clear the app's cache |
| "Rain forecast unavailable" | The place's weather entity must be in both `packages/home_hub_weather.yaml` and the dashboard, with the same name |
| "No train information" | Check the sensor name in `packages/home_hub_trains.yaml` against **Developer tools > States** |
| "Tube status unavailable" | Add the London Underground integration, or wait a minute after a restart |
| A tile shows "–" | Its sensor doesn't exist: the tab's package file is missing, or Home Assistant hasn't been restarted since you added it |

## Using a different source

The card has no rules of its own: it draws what the sensors in `packages/` say. To use another
weather, train or metro source, keep the card and write a sensor with the same attributes. They are
listed in [docs/sensors.md](docs/sensors.md).

## Developing

The card is plain JavaScript with no framework:

| Folder | What's in it |
|---|---|
| `src/screens/` | One file per tab; `index.js` lists them and explains what a screen provides |
| `src/lib/` | What they share: styles, icons, building blocks, trend graphs, device commands |
| `src/home-hub-card.js` | The element itself |
| `dist/` | The built card, which people install. Don't edit it: `npm run build` writes it |

`dist/` is kept in Git because HACS installs from there.

With Node 24 and Chrome installed, run `npm install` once. That also turns on a hook that, before
each commit, checks the code and rebuilds `dist/`.

| Command | What it does |
|---|---|
| `npm run build` | Joins `src/` into `dist/home-hub-card.js` and copies the font |
| `npm run lint` | Finds likely mistakes in the JavaScript |
| `npm test` | Builds, then runs the card in headless Chrome against a simulated Home Assistant. Add `-- weather` to run only matching tests |
| `npm run check-config` | Loads the package files and dashboard with the real Home Assistant (needs Docker) |
| `npm run screenshots` | Remakes the pictures in `docs/images` from the made-up home in `tests/sample.js` |

On every push and pull request, GitHub runs all but the last, checks that `dist/` is up to date, and
runs HACS's own validation.

## Licence

[MIT](LICENSE), except the font (below).

## Credits

The [Inter](https://rsms.me/inter/) font is included under the SIL Open Font License
(`dist/Inter-LICENSE.txt`). Train data comes from National Rail through
[homeassistant_nationalrail](https://github.com/darrenparkinson/homeassistant_nationalrail); Tube
data is powered by TfL Open Data.
