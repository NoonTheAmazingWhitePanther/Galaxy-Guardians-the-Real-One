// → gm_descriptions.md#file
// @role: DESCRIPTIONS — the info button's knowledge, keyed by ELEMENT ID, not by mode. What each control on the page is for. A mode may override an entry per id
const DESCRIPTIONS = {
  'speed-bar':     { name: 'SIMULATION SPEED',   text: 'The sim\u2019s time throttle. \u25b2 faster, \u25bc slower, drag the track to dial it, \u258c\u258c pauses. Physics truth is never skipped \u2014 speed only changes how much of it runs per frame.' },
  'fpsCounter':    { name: 'FPS',                text: 'Frames per second, measured for real. Tap it to open the FPS Piano \u2014 per-phase frame cost as keys.' },
  'auto-btn':      { name: 'THE AUTOMATIC',      text: 'The self-tuning governor. One tap and it tunes knobs live \u2014 delay, settle, verdict \u2014 into its own vault, never the benchmark\u2019s.' },
  'weird-bar':     { name: 'THE WEIRD',          text: 'Three dice. Each roll mutates three random knobs with random math and lets the group verdict decide. Evolution, honestly.' },
  'bench-btn':     { name: 'BEST PREFERENCES',   text: 'Benchmarks this exact device \u2014 10\u21921000 planets, time-boxed \u2014 and saves the best settings it finds. \ud83d\udd34 stops it.' },
  'bench-info':    { name: 'BENCH LEDGER',       text: 'Last run\u2019s truth: runs \u00d7 score/1000 \u00b7 \u0394improvement \u00b7 average fps.' },
  'zoom-bar':      { name: 'CAMERA ZOOM',        text: '+ in, \u2212 out, drag the track, FIT frames everything. The world scales \u2014 layout and touch targets never move.' },
  'pan-pad':       { name: 'PAN PAD',            text: 'Directional camera pan. Hold a direction to glide. Sticky pan lock keeps its meaning everywhere.' },
  'debug-btn':     { name: 'DEBUG',              text: 'Tap: debug on/off. Hold: cycle the debug face \u2014 Panels \u2192 Console \u2192 Statistics. The whole diagnostic surface lives behind this one button.' },
  'selection-btn': { name: 'SELECTION TOOL',     text: 'Tap: on/off. Hold: cycle capture mode \u2014 Box \u2b1a \u2192 Polygon \u2b20 \u2192 Individual \u27a4. Laws: works only while ON, never in Individual, and turning it ON stands every other mode down (except AIMS).' },
  'aims-btn':      { name: 'AIMS',               text: 'The Adaptive Input Map System \u2014 the alternative pointer. Real touch always wins; AIMS engages on a miss. Hold to cycle profile: Trackpad \u2192 Joystick \u2192 Offset.' },
  'painting-btn':  { name: 'PAINTING',           text: 'Brush mode \u2014 paint matter onto the stage. One gesture, one job: while painting, planting is off.' },
  'ui':            { name: 'PLANET & GRAVITY',   text: 'The bottom bar: planet size slider, \ud83d\udd34 clear, \ud83d\udee0\ufe0f config, live planet count, and the gravity dial.' },
  'bench-live':    { name: 'BENCHMARK LIVE',     text: 'A run is in progress. \ud83d\udd34 Stop aborts at the next checkpoint \u2014 cut short, never started mid-ladder.' },
  'info-btn':      { name: 'INFORMATION MODE',   text: 'This button. While it glows, tap anything and it is explained right here instead of activating. Tap \u2139\ufe0f again to go back to doing.' },
  'c':             { name: 'THE STAGE',          text: 'The world itself. Hold to charge, release to spawn, drag to pan, pinch to zoom. Everything else exists to serve this.' },
};

export { DESCRIPTIONS };
