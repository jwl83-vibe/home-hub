/* The card's styles. Every size is a multiple of --u, one design pixel (the design is 720 px
 * wide; the short side of the screen sets it). Landscape screens get a wider layout, at the end. */
export const STYLES = `
  :host {
    /* cqw: the card's own width, which Home Assistant's sidebar can make less than the window's */
    container-type: inline-size;
    --u: calc(min(100cqw, 100vh, 720px) / 720); /* the short side sets the scale */
    --bg: #16181d;
    --text: #ffffff;
    --text-2: rgba(255,255,255,0.72);
    --card: rgba(255,255,255,0.08);
    --divider: rgba(255,255,255,0.08);
    --green: #6fe3a0;
    --red: #ff9b9b;
    --amber: #ffc56b;
    display: block;
    background: var(--bg);
  }
  * { box-sizing: border-box; }
  /* The frame fills the visible space below the card's top (the element sets its
   * height; 100dvh until then). The screen scrolls inside it, under the tab bar,
   * which stays pinned to the frame's bottom. */
  .frame {
    --bar-space: calc(170 * var(--u) + env(safe-area-inset-bottom, 0px)); /* tab bar + gap */
    position: relative; overflow: hidden;
    width: calc(720 * var(--u)); height: 100vh; height: 100dvh; margin: 0 auto;
    background: var(--bg); color: var(--text);
    font-family: Inter, system-ui, sans-serif;
    line-height: normal; /* Home Assistant's page sets a taller one, which inherits into the card */
    -webkit-font-smoothing: antialiased;
  }
  .screen {
    height: 100%; overflow-x: hidden; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: none;
    padding: calc(40 * var(--u)) calc(40 * var(--u)) var(--bar-space); /* top matches the sides */
    display: flex; flex-direction: column; gap: calc(28 * var(--u));
  }
  .screen::-webkit-scrollbar { display: none; }
  .screen > * { flex-shrink: 0; } /* overflow scrolls rather than squashing blocks */
  /* Background behind and below the floating tab bar, so scrolled content doesn't
   * show through the gap beneath it */
  .bar {
    position: absolute; left: 0; right: 0; bottom: 0;
    height: calc(140 * var(--u) + env(safe-area-inset-bottom, 0px)); background: var(--bg);
  }
  .bar:empty { display: none; }
  .bar::before { /* content fades out as it scrolls under the bar */
    content: ""; position: absolute; left: 0; right: 0; bottom: 100%; height: calc(20 * var(--u));
    background: linear-gradient(to bottom, transparent, var(--bg)); pointer-events: none;
  }
  .icon { width: 100%; height: 100%; display: block; }

  /* Header */
  .header { display: flex; align-items: center; justify-content: space-between; gap: calc(16 * var(--u)); }
  .header h1 { margin: 0; font-size: calc(72 * var(--u)); font-weight: 800; letter-spacing: calc(-1.5 * var(--u)); }
  .clock { display: flex; flex-direction: column; align-items: flex-end; line-height: 1.15; }
  .clock .time { font-size: calc(32 * var(--u)); font-weight: 700; font-variant-numeric: tabular-nums; }
  .clock .date { font-size: calc(24 * var(--u)); font-weight: 600; color: var(--text-2); }
  /* Clock (night): large and dim on black; the whole screen is a link to Home */
  .frame:has(.clock.big) { --bg: #000; --bar-space: calc(40 * var(--u)); }
  .clock.big { flex: 1; align-items: center; justify-content: center; color: rgba(255,255,255,0.5); text-decoration: none; }
  .clock.big .time { font-size: calc(180 * var(--u)); font-weight: 600; }
  .clock.big .date { font-size: calc(40 * var(--u)); color: inherit; }

  /* Banner */
  .banner {
    display: flex; align-items: center; gap: calc(16 * var(--u));
    padding: calc(22 * var(--u)) calc(24 * var(--u)); border-radius: calc(28 * var(--u));
  }
  .banner .dot {
    flex: none; width: calc(48 * var(--u)); height: calc(48 * var(--u)); border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
  }
  .banner .dot .icon { width: calc(26 * var(--u)); height: calc(26 * var(--u)); stroke-width: 2.6; }
  .banner .text {
    font-size: calc(28 * var(--u)); font-weight: 700;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .banner.green   { background: rgba(111,227,160,0.16); }
  .banner.green .dot { background: #6fe3a0; color: #10301f; }
  .banner.green .text { color: #c4f5d8; }
  .banner.red     { background: rgba(255,107,107,0.18); }
  .banner.red .dot { background: #ff7b7b; color: #3a0d0d; }
  .banner.red .text { color: #ffc9c9; }
  .banner.blue    { background: rgba(100,170,255,0.18); }
  .banner.blue .dot { background: #7db8ff; color: #0b2440; }
  .banner.blue .text { color: #d4e7ff; }
  .banner.amber   { background: rgba(255,184,77,0.18); }
  .banner.amber .dot { background: #ffb84d; color: #3a2400; }
  .banner.amber .text { color: #ffe0b3; }
  .banner.neutral { background: rgba(255,255,255,0.10); }
  .banner.neutral .dot { background: rgba(255,255,255,0.24); color: var(--text); }
  .banner.neutral .text { color: var(--text-2); }

  /* Section with a list card */
  .section { display: flex; flex-direction: column; gap: calc(16 * var(--u)); min-height: 0; }
  .section h2 { margin: 0; font-size: calc(32 * var(--u)); font-weight: 700; }
  .list { border-radius: calc(28 * var(--u)); background: var(--card); overflow: hidden; }
  .list .row { padding: calc(20 * var(--u)) calc(22 * var(--u)); border-bottom: 1px solid var(--divider); }
  .list .row:last-child { border-bottom: none; }

  /* Departures: five rows show (and the top of the sixth, faded); the rest scroll */
  .list.deps { max-height: calc(403 * var(--u)); overflow-y: auto; scrollbar-width: none; position: relative; }
  .list.deps::-webkit-scrollbar { display: none; }
  .list.deps.more { -webkit-mask-image: linear-gradient(#000 calc(100% - 28 * var(--u)), transparent); mask-image: linear-gradient(#000 calc(100% - 28 * var(--u)), transparent); }
  .list.deps .row { padding-block: 0; min-height: calc(75 * var(--u)); box-sizing: border-box; display: flex; flex-direction: column; justify-content: center; }
  .list.deps .dep { min-height: calc(74 * var(--u)); }
  .list.deps .dep-more { padding: 0 0 calc(18 * var(--u)); }

  /* Departure row */
  .dep {
    display: grid; align-items: center; gap: calc(12 * var(--u));
    grid-template-columns: calc(92 * var(--u)) minmax(0, 1fr) calc(54 * var(--u)) calc(126 * var(--u)) calc(20 * var(--u));
  }
  /* A departure with more to show is a button (› at the end); tapped, it shows its details below */
  button.dep { border: 0; margin: 0; padding: 0; width: 100%; background: none; color: inherit; font: inherit; text-align: left;
    cursor: pointer; -webkit-tap-highlight-color: transparent; }
  .dep > .icon { width: calc(20 * var(--u)); height: calc(20 * var(--u)); color: var(--text-2); transition: transform 0.15s; }
  .dep.open > .icon { transform: rotate(90deg); }
  .dep-more { padding-top: calc(10 * var(--u)); display: flex; flex-direction: column; gap: calc(4 * var(--u));
    font-size: calc(24 * var(--u)); font-weight: 600; color: var(--text-2); }
  .dep-more .reason { color: var(--text); }
  /* Station messages: one line under the station heading; tapped, every message in full */
  button.msgline { all: unset; box-sizing: border-box; cursor: pointer; -webkit-tap-highlight-color: transparent; width: 100%;
    display: flex; align-items: flex-start; gap: calc(12 * var(--u)); padding: calc(14 * var(--u)) calc(20 * var(--u));
    border-radius: calc(20 * var(--u)); background: rgba(255,255,255,0.08); font-size: calc(24 * var(--u)); font-weight: 600; }
  .msgline > .icon { flex: none; width: calc(28 * var(--u)); height: calc(28 * var(--u)); color: #7db8ff; }
  .msgline .text { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: calc(8 * var(--u)); }
  .msgline:not(.open) .text span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .msgline:not(.open) .text span + span { display: none; }
  .dep .time { font-size: calc(32 * var(--u)); font-weight: 700; font-variant-numeric: tabular-nums; }
  .dep .time.cancelled { text-decoration: line-through; color: rgba(255,255,255,0.5); }
  .dep .dest {
    font-size: calc(26 * var(--u)); font-weight: 500;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .dep .plat {
    justify-self: center; font-size: calc(22 * var(--u)); font-weight: 700;
    padding: calc(4 * var(--u)) calc(14 * var(--u)); border-radius: calc(12 * var(--u));
    background: rgba(255,255,255,0.14);
  }
  .dep .status { justify-self: end; font-size: calc(25 * var(--u)); font-weight: 700; color: var(--red); }
  .dep .status.on_time { color: var(--green); }
  .dep .status.late { color: var(--amber); } /* 5-9 minutes; very_late and cancelled stay red */

  /* Weather */
  .wx { display: block; color: rgba(255,255,255,0.88); }
  .wx.wet { color: #7db8ff; }
  .now { display: flex; align-items: center; gap: calc(28 * var(--u)); }
  .now .wx { width: calc(110 * var(--u)); height: calc(110 * var(--u)); }
  .now .wx .icon { stroke-width: 1.8; }
  .now .readings { display: flex; flex-direction: column; gap: calc(6 * var(--u)); }
  .now .temp { font-size: calc(96 * var(--u)); font-weight: 800; letter-spacing: calc(-2 * var(--u)); line-height: 1; }
  .now .place { margin-left: auto; display: flex; align-items: center; gap: calc(12 * var(--u)); font-size: calc(28 * var(--u)); font-weight: 700; text-align: right; }
  .now .cond { font-size: calc(28 * var(--u)); font-weight: 600; color: var(--text-2); }
  .card { border-radius: calc(28 * var(--u)); background: var(--card); padding: calc(24 * var(--u)) calc(12 * var(--u)); }
  /* Hours scroll sideways, five at a time */
  .hours {
    display: grid; grid-auto-flow: column; grid-auto-columns: calc((100% - 4 * 4 * var(--u)) / 5); gap: calc(4 * var(--u));
    overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; overscroll-behavior-x: contain;
  }
  .hours::-webkit-scrollbar { display: none; }
  .hour { scroll-snap-align: start; }
  /* A heading with a button: the same height as a plain heading (the button reaches into the gaps) */
  .sechead { display: flex; align-items: center; justify-content: space-between; gap: calc(12 * var(--u)); min-height: calc(39 * var(--u)); }
  .sechead > button { margin-block: calc(-6 * var(--u)); } /* a 50-tall button takes 38, so it never adds height; a long title can still wrap */
  .sechead .round, .now .round { flex: none; width: calc(50 * var(--u)); height: calc(50 * var(--u)); }
  .sechead .round .icon, .now .round .icon { width: calc(26 * var(--u)); height: calc(26 * var(--u)); }
  .sechead .chip { height: calc(50 * var(--u)); }
  .sechead h2 { margin: 0; font-size: calc(32 * var(--u)); font-weight: 700; }
  .list.days .row:has(.day.selected) { background: rgba(100,170,255,0.14); }
  button.day { border: 0; margin: 0; background: none; color: inherit; font: inherit; text-align: left; width: 100%;
    cursor: pointer; -webkit-tap-highlight-color: transparent; padding: 0; }
  .day > .icon { width: calc(26 * var(--u)); height: calc(26 * var(--u)); color: var(--text-2); }
  .day.selected .name { color: #b5d6ff; }
  .hour { display: flex; flex-direction: column; align-items: center; gap: calc(10 * var(--u)); }
  .hour .t { font-size: calc(22 * var(--u)); font-weight: 600; color: var(--text-2); }
  .hour .wx { width: calc(40 * var(--u)); height: calc(40 * var(--u)); }
  .hour .temp { font-size: calc(30 * var(--u)); font-weight: 700; }
  .mm { font-size: calc(22 * var(--u)); font-weight: 700; color: #b5d6ff; }
  .mm.none { visibility: hidden; }
  .list.days .row { padding: calc(14 * var(--u)) calc(24 * var(--u)); }
  .day {
    display: grid; align-items: center; gap: calc(14 * var(--u));
    grid-template-columns: calc(80 * var(--u)) calc(48 * var(--u)) minmax(0, 1fr) calc(150 * var(--u)) calc(26 * var(--u));
  }
  .day .name { font-size: calc(28 * var(--u)); font-weight: 700; }
  .day .wx { width: calc(36 * var(--u)); height: calc(36 * var(--u)); }
  .day .mm { font-size: calc(25 * var(--u)); }
  /* High and low in right-aligned columns; the low's is two digits wide, so the highs line up */
  .day .temps { justify-self: end; display: grid; grid-template-columns: auto 2.3em; column-gap: 0.45em; justify-items: end;
    font-size: calc(28 * var(--u)); font-weight: 700; font-variant-numeric: tabular-nums; }
  .day .low { font-weight: 500; color: rgba(255,255,255,0.6); }

  /* Tiles */
  .grid { display: grid; gap: calc(16 * var(--u)); }
  .tile {
    all: unset; box-sizing: border-box; height: calc(180 * var(--u));
    padding: calc(22 * var(--u)) calc(24 * var(--u)); border-radius: calc(28 * var(--u));
    background: rgba(255,255,255,0.10); color: var(--text);
    display: flex; flex-direction: column; justify-content: space-between; min-width: 0;
    -webkit-tap-highlight-color: transparent;
  }
  button.tile { cursor: pointer; }
  .tile .ic {
    width: calc(56 * var(--u)); height: calc(56 * var(--u)); border-radius: 50%;
    background: rgba(255,255,255,0.14); display: flex; align-items: center; justify-content: center;
  }
  .tile .ic .icon { width: calc(30 * var(--u)); height: calc(30 * var(--u)); }
  .tile .words { display: flex; flex-direction: column; gap: calc(2 * var(--u)); min-width: 0; }
  .tile .name, .tile .status { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .tile .name { font-size: calc(28 * var(--u)); font-weight: 700; }
  .tile .status { font-size: calc(25 * var(--u)); font-weight: 600; color: var(--text-2); }
  .tile.on { background: #f5f5f7; color: #1d1d1f; }
  .tile.on .ic { background: rgba(0,0,0,0.08); }
  .tile.on .status { color: rgba(29,29,31,0.7); }
  .tile.blue { background: rgba(100,170,255,0.22); }
  .tile.blue .status { color: #b5d6ff; font-weight: 700; }
  .tile.red { background: rgba(255,107,107,0.24); }
  .tile.red .status { color: #ffb3b3; font-weight: 700; }
  .tile.amber { background: rgba(255,184,77,0.22); }
  .tile.amber .status { color: #ffd699; font-weight: 700; }
  a.tile { cursor: pointer; }
  .tile.unavailable { opacity: 0.5; }
  /* A command waiting for its device: a spinner in the tile's or card's top-right corner */
  .tile, .zonecard { position: relative; }
  .tile > .busy, .zonecard > .busy {
    position: absolute; top: calc(14 * var(--u)); right: calc(14 * var(--u));
    width: calc(24 * var(--u)); height: calc(24 * var(--u)); box-sizing: border-box;
    border: calc(3 * var(--u)) solid currentColor; border-right-color: transparent; border-radius: 50%;
    opacity: 0.7; animation: busy 0.9s linear infinite;
  }
  .zonecard > .busy { top: calc(24 * var(--u)); right: calc(24 * var(--u)); }
  @keyframes busy { to { transform: rotate(360deg); } }
  .stat {
    box-sizing: border-box; height: calc(170 * var(--u)); padding: calc(24 * var(--u));
    border-radius: calc(28 * var(--u)); background: rgba(255,255,255,0.10);
    display: flex; flex-direction: column; justify-content: space-between; min-width: 0;
  }
  .stat .label {
    display: flex; align-items: center; gap: calc(12 * var(--u));
    font-size: calc(25 * var(--u)); font-weight: 600; color: var(--text-2); white-space: nowrap;
  }
  .stat .label .icon { flex: none; width: calc(30 * var(--u)); height: calc(30 * var(--u)); }
  .stat .value { font-size: calc(40 * var(--u)); font-weight: 700; white-space: nowrap; }

  /* Camera (the live stream is mounted into the slot once and kept) */
  .camera-slot {
    width: 100%; aspect-ratio: 4 / 3; border-radius: calc(28 * var(--u)); overflow: hidden;
    background: #2a2e37; --ha-card-border-radius: 0; --ha-card-border-width: 0;
  }

  /* Entrance recordings: a clip plays in the camera's place; Recent lists ring and person clips */
  button.stat { border: 0; margin: 0; color: inherit; font: inherit; text-align: left; cursor: pointer;
    -webkit-tap-highlight-color: transparent; display: block; width: 100%; }
  .player { position: relative; width: 100%; aspect-ratio: 4 / 3; border-radius: calc(28 * var(--u)); overflow: hidden; background: #000; }
  .player video { width: 100%; height: 100%; object-fit: contain; display: block; }
  .player .clipinfo { position: absolute; top: calc(16 * var(--u)); left: calc(16 * var(--u)); right: calc(16 * var(--u));
    display: flex; align-items: center; justify-content: space-between; gap: calc(12 * var(--u)); pointer-events: none; }
  .player .clipinfo > * { pointer-events: auto; }
  .player .what { padding: calc(8 * var(--u)) calc(16 * var(--u)); border-radius: calc(20 * var(--u)); background: rgba(0,0,0,0.55);
    font-size: calc(24 * var(--u)); font-weight: 700; }
  .player .chip { background: rgba(0,0,0,0.55); }
  .clip { display: grid; align-items: center; gap: calc(16 * var(--u)); width: 100%;
    grid-template-columns: calc(36 * var(--u)) minmax(0, 1fr) auto calc(70 * var(--u)); }
  .clip > .icon { width: calc(32 * var(--u)); height: calc(32 * var(--u)); color: var(--text-2); }
  .clip.ring > .icon { color: #7db8ff; }
  .clip .kind { font-size: calc(28 * var(--u)); font-weight: 700; }
  .clip .at { font-size: calc(28 * var(--u)); font-weight: 600; font-variant-numeric: tabular-nums; }
  .clip .len { justify-self: end; font-size: calc(24 * var(--u)); font-weight: 600; color: var(--text-2); font-variant-numeric: tabular-nums; }
  button.clip { border: 0; margin: 0; padding: 0; background: none; color: inherit; font: inherit; text-align: left; cursor: pointer;
    -webkit-tap-highlight-color: transparent; }
  .list .row:has(.clip.selected) { background: rgba(100,170,255,0.14); }
  .note.small { font-size: calc(24 * var(--u)); }

  /* Entrance: countdown along the top edge while the doorbell has just rung */
  .countdown { position: absolute; top: 0; left: 0; right: 0; height: calc(8 * var(--u)); background: rgba(100,170,255,0.18); }
  .countdown span { display: block; height: 100%; background: #7db8ff; animation: countdown linear forwards; }
  @keyframes countdown { from { width: 100%; } to { width: 0; } }
  .stat.active { background: rgba(100,170,255,0.22); }
  .stat.active .label { color: #b5d6ff; }
  .stat.active .value { color: #d4e7ff; }

  /* Heating */
  /* Heating: the selected zone (temperature, mode, controls; 12-hour line behind) */
  .zonecard {
    position: relative; overflow: hidden; display: grid; grid-template-columns: minmax(0, 1fr) auto;
    /* rows line up across the columns: name | –, temperature | target, mode | boost */
    grid-template-areas: "name ." "temp step" "mode boost";
    align-items: center; column-gap: calc(20 * var(--u)); row-gap: calc(4 * var(--u));
    padding: calc(22 * var(--u)) calc(24 * var(--u)); border-radius: calc(28 * var(--u)); background: rgba(255,255,255,0.10);
  }
  .zonecard > :not(.trend, .busy) { position: relative; }
  .zonecard .trend { height: 100%; }
  .zonecard .label { grid-area: name; font-size: calc(28 * var(--u)); font-weight: 600; color: var(--text-2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .zonecard .big { grid-area: temp; font-size: calc(104 * var(--u)); font-weight: 800; letter-spacing: calc(-2 * var(--u)); line-height: 1; }
  .zonecard .modes { grid-area: mode; display: flex; align-items: center; flex-wrap: wrap; gap: calc(12 * var(--u)); min-height: calc(56 * var(--u)); }
  .zonecard .mode { font-size: calc(25 * var(--u)); font-weight: 700; color: var(--text-2); }
  .zonecard .mode.blue { color: #b5d6ff; }
  .zonecard .set { font-size: calc(28 * var(--u)); font-weight: 600; color: var(--text-2); }
  .zonecard .boost { grid-area: boost; justify-self: center; }
  .zonecard .stepper { grid-area: step; display: flex; align-items: center; gap: calc(10 * var(--u)); }
  .zonecard .target { display: flex; flex-direction: column; align-items: center; min-width: calc(116 * var(--u)); }
  .zonecard .target .v { font-size: calc(44 * var(--u)); font-weight: 800; font-variant-numeric: tabular-nums; line-height: 1.1; }
  .zonecard .target .k { font-size: calc(20 * var(--u)); font-weight: 600; color: var(--text-2); }
  .zonecard .target.pending .v { color: #b5d6ff; }
  .heat { color: #ffb84d; font-weight: 700; }

  /* Heating: the boiler, one slim row */
  .boilerbar {
    display: flex; align-items: center; gap: calc(16 * var(--u));
    padding: calc(16 * var(--u)) calc(24 * var(--u)); border-radius: calc(28 * var(--u)); background: rgba(255,255,255,0.10);
  }
  .boilerbar .flame {
    flex: none; width: calc(48 * var(--u)); height: calc(48 * var(--u)); border-radius: 50%;
    background: rgba(255,255,255,0.14); display: flex; align-items: center; justify-content: center;
  }
  .boilerbar .flame .icon { width: calc(26 * var(--u)); height: calc(26 * var(--u)); }
  .boilerbar .flame.on { background: #ffb84d; color: #3a2400; }
  .boilerbar .what { flex: 1; min-width: 0; display: flex; align-items: baseline; gap: calc(12 * var(--u)); white-space: nowrap; overflow: hidden; }
  .boilerbar .what b { font-size: calc(28 * var(--u)); font-weight: 700; }
  .boilerbar .sub { font-size: calc(24 * var(--u)); font-weight: 600; color: var(--text-2); white-space: nowrap; }
  .chip {
    all: unset; box-sizing: border-box; cursor: pointer; -webkit-tap-highlight-color: transparent;
    height: calc(60 * var(--u)); padding: 0 calc(22 * var(--u)); border-radius: calc(30 * var(--u));
    background: rgba(255,255,255,0.14); color: var(--text); font-size: calc(24 * var(--u)); font-weight: 700;
    display: inline-flex; align-items: center; gap: calc(8 * var(--u)); white-space: nowrap;
  }
  .chip .icon { width: calc(24 * var(--u)); height: calc(24 * var(--u)); }
  .chip.blue { background: rgba(100,170,255,0.30); color: #d4e7ff; }
  .list.rooms .row { padding: 0; }
  button.room { border: 0; margin: 0; background: none; color: inherit; font: inherit; text-align: left;
    box-sizing: border-box; width: 100%; cursor: pointer; -webkit-tap-highlight-color: transparent;
    padding: calc(13 * var(--u)) calc(24 * var(--u)); }
  .list.rooms .row:has(.room.selected) { background: rgba(100,170,255,0.14); }
  .room.selected .name { color: #b5d6ff; font-weight: 700; }
  .room {
    display: grid; align-items: center; gap: calc(12 * var(--u));
    grid-template-columns: minmax(0, 1fr) calc(32 * var(--u)) calc(100 * var(--u)) calc(160 * var(--u));
  }
  .room .name { font-size: calc(28 * var(--u)); font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .room .heat .icon { width: calc(28 * var(--u)); height: calc(28 * var(--u)); }
  .room .cur { justify-self: end; font-size: calc(30 * var(--u)); font-weight: 700; font-variant-numeric: tabular-nums; }
  .room .set { justify-self: end; font-size: calc(24 * var(--u)); font-weight: 600; color: var(--text-2); white-space: nowrap; }

  /* Energy */
  .fuel {
    display: flex; flex-direction: column; gap: calc(18 * var(--u));
    padding: calc(24 * var(--u)) calc(28 * var(--u)); border-radius: calc(28 * var(--u)); background: rgba(255,255,255,0.10);
  }
  .fuel .head { display: flex; align-items: center; gap: calc(14 * var(--u)); }
  .fuel .head .ic {
    width: calc(52 * var(--u)); height: calc(52 * var(--u)); border-radius: 50%;
    background: rgba(255,255,255,0.14); display: flex; align-items: center; justify-content: center;
  }
  .fuel .head .ic .icon { width: calc(28 * var(--u)); height: calc(28 * var(--u)); }
  .fuel .head h2 { margin: 0; font-size: calc(32 * var(--u)); font-weight: 700; }
  .fuel .head .note { margin-left: auto; font-size: calc(22 * var(--u)); font-weight: 600; color: var(--text-2); }
  .fuel .today { display: flex; align-items: baseline; gap: calc(16 * var(--u)); flex-wrap: wrap; }
  .fuel .today .big { font-size: calc(64 * var(--u)); font-weight: 800; letter-spacing: calc(-1 * var(--u)); }
  .fuel .today .avg { font-size: calc(25 * var(--u)); font-weight: 600; color: var(--text-2); }
  .fuel .periods { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: calc(12 * var(--u)); }
  .fuel .period { display: flex; flex-direction: column; gap: calc(4 * var(--u)); }
  .fuel .period .label { font-size: calc(22 * var(--u)); font-weight: 600; color: var(--text-2); }
  .fuel .period .value { font-size: calc(30 * var(--u)); font-weight: 700; font-variant-numeric: tabular-nums; }
  .fuel .empty { font-size: calc(28 * var(--u)); font-weight: 600; color: var(--text-2); }
  .fuel.nodata .head .ic, .fuel.nodata h2 { opacity: 0.6; }

  /* Trend graph drawn behind a card's lower part (see trend()) */
  .has-trend { position: relative; overflow: hidden; }
  .has-trend > :not(.trend) { position: relative; }
  .trend { position: absolute; left: 0; right: 0; bottom: 0; height: 62%; width: 100%; pointer-events: none; }
  .trend .t-bar { fill: rgba(255,255,255,0.07); }
  .trend .t-bar.last { fill: rgba(255,255,255,0.20); }
  .trend .t-area { fill: rgba(255,255,255,0.06); }
  .trend .t-line { fill: none; stroke: rgba(255,255,255,0.28); stroke-width: 2; vector-effect: non-scaling-stroke; }
  .trend.spark { height: 100%; }
  .trend.spark .t-line { stroke: rgba(255,255,255,0.16); }
  .trend.spark .t-area { fill: rgba(255,255,255,0.035); }
  .trend .t-ref { stroke: rgba(255,255,255,0.30); stroke-width: 1.5; stroke-dasharray: 4 4; vector-effect: non-scaling-stroke; }

  /* Washing */
  .progress { height: calc(16 * var(--u)); border-radius: calc(8 * var(--u)); background: rgba(255,255,255,0.14); overflow: hidden; }
  .progress span { display: block; height: 100%; border-radius: inherit; background: #7db8ff; }
  .cycle { display: flex; flex-direction: column; gap: calc(16 * var(--u)); padding: calc(24 * var(--u)) calc(28 * var(--u));
    border-radius: calc(28 * var(--u)); background: rgba(255,255,255,0.10); }
  .cycle .line { display: flex; justify-content: space-between; gap: calc(16 * var(--u)); font-size: calc(28 * var(--u)); font-weight: 700; }
  .cycle .line .pct { color: var(--text-2); font-variant-numeric: tabular-nums; }

  /* Action buttons (e.g. All on, Mark unloaded) */
  .button {
    all: unset; box-sizing: border-box; cursor: pointer; -webkit-tap-highlight-color: transparent;
    height: calc(88 * var(--u)); border-radius: calc(24 * var(--u)); padding: 0 calc(20 * var(--u));
    background: rgba(255,255,255,0.10); color: var(--text);
    display: flex; align-items: center; justify-content: center; gap: calc(12 * var(--u));
    font-size: calc(28 * var(--u)); font-weight: 700;
  }
  .button .icon { flex: none; width: calc(30 * var(--u)); height: calc(30 * var(--u)); }
  .button.primary { background: #f5f5f7; color: #1d1d1f; }
  .button[disabled] { opacity: 0.35; cursor: default; }

  /* Tube lines with problems: small tiles in the line's colour */
  .lines { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: calc(12 * var(--u)); }
  .line-tile {
    min-height: calc(96 * var(--u)); padding: calc(14 * var(--u)) calc(16 * var(--u)); border-radius: calc(18 * var(--u));
    display: flex; flex-direction: column; justify-content: space-between; gap: calc(4 * var(--u)); min-width: 0;
    color: #ffffff;
  }
  .line-tile.dark-text { color: #1d1d1f; }
  .line-tile .name { font-size: calc(23 * var(--u)); font-weight: 800; line-height: 1.15; overflow-wrap: anywhere; }
  .line-tile .status {
    font-size: calc(20 * var(--u)); font-weight: 600; line-height: 1.2;
    display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
  }
  /* A line tile is a button; tapped, it spans the row and shows TfL's description */
  button.line-tile { border: 0; margin: 0; font: inherit; text-align: left; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  .line-tile.open { grid-column: 1 / -1; }
  .line-tile.open .status { -webkit-line-clamp: unset; }
  .line-tile .detail { font-size: calc(22 * var(--u)); font-weight: 500; line-height: 1.3; margin-top: calc(6 * var(--u)); }
  .note { font-size: calc(25 * var(--u)); font-weight: 600; color: var(--text-2); }

  /* Music: now playing, browsing, search */
  .np .text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: calc(2 * var(--u)); }
  .np .text > span:first-child { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .np .text .sub { font-size: calc(22 * var(--u)); font-weight: 600; opacity: 0.75; }
  .np .vol { font-size: calc(22 * var(--u)); font-weight: 700; min-width: calc(64 * var(--u)); text-align: center; font-variant-numeric: tabular-nums; }
  .round {
    all: unset; box-sizing: border-box; cursor: pointer; -webkit-tap-highlight-color: transparent; flex: none;
    width: calc(68 * var(--u)); height: calc(68 * var(--u)); border-radius: 50%;
    background: rgba(255,255,255,0.16); color: var(--text); display: flex; align-items: center; justify-content: center;
  }
  .round .icon { width: calc(30 * var(--u)); height: calc(30 * var(--u)); }
  .round.primary { background: #f5f5f7; color: #1d1d1f; }
  /* A screen-level block (so the search box keeps focus), pulled up to the usual 16 above its list */
  .crumbs { display: flex; align-items: center; gap: calc(16 * var(--u)); min-width: 0; margin-bottom: calc(-12 * var(--u)); }
  .crumbs h2 { margin: 0; font-size: calc(32 * var(--u)); font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .search { position: relative; }
  .search .icon { position: absolute; left: calc(24 * var(--u)); top: 50%; transform: translateY(-50%);
    width: calc(30 * var(--u)); height: calc(30 * var(--u)); color: var(--text-2); pointer-events: none; }
  .search input {
    all: unset; box-sizing: border-box; width: 100%; height: calc(84 * var(--u));
    padding: 0 calc(24 * var(--u)) 0 calc(72 * var(--u)); border-radius: calc(24 * var(--u));
    background: rgba(255,255,255,0.10); color: var(--text); font-size: calc(28 * var(--u)); font-weight: 600;
  }
  .search input::placeholder { color: var(--text-2); }
  .list.items .row { padding: 0; }
  .item {
    all: unset; box-sizing: border-box; width: 100%; cursor: pointer; -webkit-tap-highlight-color: transparent;
    display: flex; align-items: center; gap: calc(18 * var(--u)); min-height: calc(76 * var(--u));
    padding: calc(8 * var(--u)) calc(22 * var(--u));
  }
  .item .thumb {
    flex: none; width: calc(60 * var(--u)); height: calc(60 * var(--u)); border-radius: calc(14 * var(--u));
    background: rgba(255,255,255,0.12); display: flex; align-items: center; justify-content: center; overflow: hidden; position: relative;
  }
  .item .thumb .icon { width: calc(28 * var(--u)); height: calc(28 * var(--u)); color: var(--text-2); }
  .item .thumb img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; background: #fff; }
  .item .title { flex: 1; min-width: 0; font-size: calc(28 * var(--u)); font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .item > .icon { flex: none; width: calc(28 * var(--u)); height: calc(28 * var(--u)); color: var(--text-2); }
  .item.current .title { color: #b5d6ff; font-weight: 700; }
  .item.current > .icon { color: #7db8ff; }

  /* Placeholder */
  .placeholder { font-size: calc(28 * var(--u)); font-weight: 600; color: var(--text-2); }

  /* Tab bar */
  .tabs {
    --gap: calc(6 * var(--u)); --visible: 4; /* scrolling tabs shown at once (match the 4fr below) */
    position: absolute; left: calc(32 * var(--u)); right: calc(32 * var(--u));
    bottom: calc(32 * var(--u) + env(safe-area-inset-bottom, 0px));
    display: grid; gap: var(--gap);
    grid-template-columns: repeat(var(--fixed), minmax(0, 1fr)) minmax(0, 4fr);
    padding: calc(10 * var(--u)); border-radius: calc(36 * var(--u));
    background: #323438; /* rgba(255,255,255,0.12) on the background, but solid: content scrolls under it */
  }
  .strip-wrap { position: relative; min-width: 0; }
  .strip {
    position: relative; display: grid; grid-auto-flow: column; gap: var(--gap);
    grid-auto-columns: calc((100% - (var(--visible) - 1) * var(--gap)) / var(--visible));
    overflow-x: auto; overscroll-behavior-x: contain; scroll-snap-type: x mandatory;
    scrollbar-width: none; border-radius: calc(26 * var(--u));
  }
  .strip::-webkit-scrollbar { display: none; }
  .strip .tab { scroll-snap-align: start; }
  /* Fades where more tabs are hidden */
  .strip.more-left { -webkit-mask-image: linear-gradient(to right, transparent, #000 calc(18 * var(--u))); }
  .strip.more-right { -webkit-mask-image: linear-gradient(to left, transparent, #000 calc(18 * var(--u))); }
  .strip.more-left.more-right {
    -webkit-mask-image: linear-gradient(to right, transparent, #000 calc(18 * var(--u)), #000 calc(100% - 18 * var(--u)), transparent);
  }
  /* Marker at an edge while a hidden tab on that side has an alert */
  .edge {
    position: absolute; top: 50%; transform: translateY(-50%); display: none;
    width: calc(5 * var(--u)); height: calc(48 * var(--u)); border-radius: calc(3 * var(--u));
  }
  .edge.left { left: calc(-5.5 * var(--u)); }
  .edge.right { right: calc(-7 * var(--u)); }
  .edge.amber, .edge.red { display: block; }
  .edge.amber { background: #ffb84d; box-shadow: 0 0 calc(10 * var(--u)) #ffb84d; }
  .edge.red { background: #ff7b7b; box-shadow: 0 0 calc(10 * var(--u)) #ff7b7b; }
  .tab {
    position: relative; display: flex; flex-direction: column; align-items: center; gap: calc(6 * var(--u));
    padding: calc(12 * var(--u)) 0; border-radius: calc(26 * var(--u));
    color: var(--text-2); text-decoration: none; -webkit-tap-highlight-color: transparent;
  }
  .tab .icon { width: calc(34 * var(--u)); height: calc(34 * var(--u)); }
  .tab span { font-size: calc(21 * var(--u)); font-weight: 600; }
  .tab.blue { background: rgba(100,170,255,0.22); color: #b5d6ff; }
  .tab.red { background: rgba(255,107,107,0.24); color: #ffb3b3; }
  .tab.amber { background: rgba(255,184,77,0.22); color: #ffd699; }
  .tab.selected { background: #f5f5f7; color: #1d1d1f; }
  .tab.selected span { font-weight: 700; }

  /* Landscape: the frame widens to twice the design width, tile grids get 4 columns
   * and the tab bar shows every tab, as a slim ribbon (icon beside its name) */
  @media (min-aspect-ratio: 3/2) {
    :host { --u: calc(min(56.25cqw, 100vh, 720px) / 720); } /* at least 1280 design px wide */
    .frame { width: min(100%, calc(1440 * var(--u))); --bar-space: calc(128 * var(--u) + env(safe-area-inset-bottom, 0px)); }
    .grid.tiles { grid-template-columns: repeat(4, minmax(0, 1fr)) !important; }
    .tabs { --visible: 8; grid-template-columns: repeat(var(--fixed), minmax(0, 1fr)) minmax(0, 8fr);
      bottom: calc(20 * var(--u) + env(safe-area-inset-bottom, 0px)); padding: calc(8 * var(--u)); border-radius: calc(30 * var(--u)); }
    .tab { flex-direction: row; justify-content: center; gap: calc(10 * var(--u)); padding: calc(14 * var(--u)) 0; border-radius: calc(22 * var(--u)); }
    .tab .icon { width: calc(30 * var(--u)); height: calc(30 * var(--u)); }
    .bar { height: calc(108 * var(--u) + env(safe-area-inset-bottom, 0px)); }

    /* Two columns below the header on screens that mark blocks: "right" goes in the right
     * column, others in the left; each column stacks in order (side by side blocks share a
     * row). "span" fills its column's height, so the other column stacks freely beside it.
     * Rows have no gap (blocks carry it as a margin), so unused rows take no space. */
    .screen:has(> .right) {
      display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); grid-template-rows: repeat(8, max-content); align-content: start; /* content height: the screen scrolls rather than squeezing rows */
      grid-auto-flow: row dense; column-gap: calc(28 * var(--u)); row-gap: 0; align-items: start;
    }
    .screen:has(> .right) > * { grid-column: 1; margin-bottom: calc(28 * var(--u)); }
    .screen:has(> .right) > .header { grid-column: 1 / -1; }
    .screen:has(> .right) > .right { grid-column: 2; }
    .screen:has(> .right) > .span { grid-row: 2 / -1; }
    .screen:has(> .right) .grid.tiles { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
    .screen:has(> .right) .lines { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
`;
