# Energy

<img src="images/energy.png" alt="Energy: today's electricity and gas against the 30-day average" width="300">

Needs a usage sensor for each fuel. No package file is needed.

In `dashboards/home_hub.yaml`, uncomment the Energy line in the tab list and the Energy view, and
list your fuels. Each has one of these:

| Option | For a sensor that |
|---|---|
| `today` | Restarts from zero each day |
| `meter` | Only goes up, like a meter reading |

If you use Home Assistant's own Energy dashboard, the sensors you chose there will work, normally as
`meter`. Electricity in Wh or MWh is shown as kWh; gas or water in m³ stays in m³.

Each fuel can also have:

| Option | Meaning |
|---|---|
| `icon` | `bolt` if left out |
| `note` | A word or two on the right of the heading |
| `trend_days` | Days of bars behind the figures: 30 if left out, 0 for none |

A `meter` is counted from hourly statistics, so today's figure can be up to an hour behind.

On the Home tile, `status:` shows a sensor's own value, so give it a `today` sensor. With only a
meter, use `text: Usage` instead.

The sensor must keep long-term statistics: check that it's listed in **Developer tools >
Statistics**. The 30-day average appears once there is a week of data.
