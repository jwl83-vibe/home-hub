# Travel

<img src="images/travel-wide.png" alt="Travel on a wide screen: departures on the left, status and Tube lines on the right" width="720">

Trains and the Tube are separate: use either or both.

## Trains (Great Britain)

This is the longest setup, mostly because of the API key.

1. **Get a key.** Register at the [Rail Data Marketplace](https://raildata.org.uk/) and subscribe
   to its **Live Departure Board** product. Your API key is shown with the subscription.
   Keep it private: it only goes into Home Assistant's own setup form, never into these files.
2. **Install the integration.** In HACS, add
   `https://github.com/darrenparkinson/homeassistant_nationalrail` as a custom repository of type
   **Integration**, download it, and restart Home Assistant.
3. **Add your station.** **Settings > Devices & services > Add integration > National Rail UK**.
   Enter the key and the station's three-letter code (such as `PAD`, from
   [National Rail](https://www.nationalrail.co.uk/stations/)). Leave the filter empty for all
   departures, or enter a second station to see only trains going there. Repeat for each station.
4. **Find the sensors.** In **Developer tools > States**, search for `train_schedule`. Paddington
   is `sensor.train_schedule_pad`.
5. **List them** in `packages/home_hub_trains.yaml`, at `CHANGE ME`. The first is the default
   station: it's shown first and drives the Home tile. With more than one, a button on the tab
   steps through them.

Delays under 5 minutes count as on time. The rules that turn departures into "Minor delays" or
"Major disruption" are explained at the top of the package file.

The package also keeps the departures out of the history database, because they are large and
change often.

## Tube (London)

1. **Settings > Devices & services > Add integration > London Underground**, and choose your lines.
2. There's nothing to edit: `packages/home_hub_tube.yaml` finds every line you chose.

Only lines with problems are shown; tap one for the details.

## Only one of them?

In the Travel view in `dashboards/home_hub.yaml`, delete the `trains:` or `tube:` line you don't
need, and don't copy its package file. For the Tube only, also change the Travel line in the tab
list to `alert: sensor.home_hub_tube`.
