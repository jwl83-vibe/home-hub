# Washing

<img src="images/washing.png" alt="Washing: a running cycle with its progress and time left" width="300">

Needs a sensor for the machine's state (running, finished and so on):

- **A smart machine** usually has one from its own integration.
- **An ordinary machine** can use a smart plug that measures power, with
  [WashData](https://github.com/3dg1luk43/ha_washdata) (HACS), which recognises the cycles.

1. Copy `packages/home_hub_washing.yaml` and enter your sensors at `CHANGE ME` 1. No time-left sensor?
   Leave the example name there: it's ignored.
2. Check the state names at `CHANGE ME` 2. Run a cycle and look at the machine's sensor in **History**
   to see what yours are called, and add any that are missing. Use lower case.
3. In `dashboards/home_hub.yaml`, uncomment the Washing line in the tab list and the Washing view.
   Uncomment `programme` and `progress` too if you have them.
4. Restart Home Assistant.

After a cycle the tab is amber for 6 hours. With WashData you can add a **Mark unloaded** button: put
its button entity in `unload_button` in the package and `unload` in the view.

Time left comes from the package. To show a sensor's own value instead, add `remaining:` to the view.

It works for a dishwasher or dryer too: change `name` in the tab list. The screen's own heading stays
"Washing".
