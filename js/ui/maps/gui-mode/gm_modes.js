// → gm_modes.md#file
// @role: THE MODES — eleven dress codes, each self-contained. This is the file you edit to change what a mode looks like

import { RIGHT_COLUMN, BENCH_CLUSTER, CORE_KEEP } from './gm_groups.js';
// → gm_modes.md#modes
const MODES = {
  NORMAL: {
    label: 'NORMAL',
    hide: [],
    el: {},
  },

  STARTUP: {
    label: 'STARTUP',
    hide: [...RIGHT_COLUMN, ...BENCH_CLUSTER, 'ui', 'speed-bar', 'zoom-bar'],
    el: {
      'fpsCounter': { color: '#7fd8ff', anim: 'gg-breathe 1.6s ease-in-out infinite', title: 'Waking up\u2026' },
    },
    info: { 'fpsCounter': { name: 'STARTING', text: 'The engine is waking \u2014 modules staging in, buffers allocating. One breath.' } },
  },

  LOADING: {
    label: 'LOADING',
    hide: [...RIGHT_COLUMN, ...BENCH_CLUSTER],
    el: {
      'fpsCounter': { anim: 'gg-blink 1s steps(2) infinite', color: '#ffd77f', title: 'Staged loading \u2014 the Paster is placing modules' },
      'debug-btn':  { text: '\u23f3', title: 'Loading \u2014 debug available when staged in' },
    },
  },

  BENCHMARK: {
    label: 'BENCHMARK',
    hide: [...RIGHT_COLUMN],
    el: {
      'fpsCounter': { size: 18, color: '#ffb84d', anim: 'gg-pulse 1.2s ease-in-out infinite', title: 'Benchmark live \u2014 fps is the whole point right now' },
      'bench-btn':  { color: '#ff6b6b', text: '\ud83d\udd34 STOP', anim: 'gg-glow-red 1.5s ease-in-out infinite', title: 'Stop the run at the next checkpoint' },
      'debug-btn':  { title: 'Debug available \u2014 panels won\u2019t disturb the run' },
    },
    info: { 'bench-btn': { name: '\ud83d\udd34 STOP', text: 'The run aborts at the next checkpoint. Results up to the cut still count.' } },
  },

  CONSOLE: {
    label: 'CONSOLE',
    hide: [...RIGHT_COLUMN],
    el: {
      'debug-btn': { text: '\ud83d\udcdc', size: 20, color: '#9fe8a0', anim: 'gg-glow 2.2s ease-in-out infinite', title: 'CONSOLE face \u2014 hold to cycle to Statistics' },
    },
    info: { 'debug-btn': { name: 'CONSOLE FACE', text: 'The Live Text Debug console owns the screen. Collapsible subjects, alphabetical. Hold this button to cycle faces.' } },
  },

  STATISTICS: {
    label: 'STATISTICS',
    hide: ['pan-pad', 'aims-btn', 'painting-btn'],
    el: {
      'debug-btn': { text: '\ud83d\udcc8', size: 20, color: '#7fd8ff', anim: 'gg-glow 2.2s ease-in-out infinite', title: 'STATISTICS face \u2014 hold to cycle to Panels' },
      'info-btn':      { row: 4 },
      'selection-btn': { row: 3 },
    },
    info: { 'debug-btn': { name: 'STATISTICS FACE', text: 'Sparkline ring buffers \u2014 the engine\u2019s vitals over time. Hold this button to cycle faces.' } },
  },

  GUI_EDIT: {
    label: 'GUI EDITOR',
    hide: [...RIGHT_COLUMN],
    el: {
      'debug-btn': { text: '\ud83e\udde9', size: 20, color: '#ffd77f', anim: 'gg-glow 2.2s ease-in-out infinite', title: 'GUI EDITOR — hold to cycle back to Panels' },
    },
    info: { 'debug-btn': { name: 'GUI EDITOR FACE', text: 'Arrange the HTML GUI per mode — swipe pages, long-press empty cells to insert, drag to move, grow in powers of two.' } },
  },

  PANEL: {
    label: 'PANEL',
    hide: ['painting-btn'],
    el: {
      'debug-btn': { text: '\ud83c\udf9b\ufe0f', size: 20, color: '#e8d79f', title: 'PANEL face \u2014 hold to cycle to Console' },
      'info-btn':  { row: 5 },
    },
  },

  PANEL_EDITING: {
    label: 'PANEL EDITING',
    hide: [...RIGHT_COLUMN],
    el: {
      'debug-btn': { text: '\u270f\ufe0f', size: 20, color: '#ffd77f', anim: 'gg-pulse 1.4s ease-in-out infinite', title: 'Panel editing \u2014 layout is live' },
    },
  },
  PANEL_CONNECTIONS: {
    label: 'PANEL CONNECTIONS',
    hide: [...RIGHT_COLUMN],
    el: {
      'debug-btn': { text: '\ud83d\udd17', size: 20, color: '#c39fe8', anim: 'gg-pulse 1.4s ease-in-out infinite', title: 'Panel connections \u2014 wiring panels together' },
    },
  },

  PAINTING: {
    label: 'PAINTING',
    hide: ['selection-btn'],
    el: {
      'painting-btn': { scale: 1.15, anim: 'gg-glow 1.8s ease-in-out infinite', color: '#ffb0d8', title: 'Painting live \u2014 the stage is a canvas' },
      'ui':           { attrs: { 'data-gg-mode': 'painting' } },
    },
    info: { 'c': { name: 'THE CANVAS', text: 'Painting mode: drag to lay matter down. The brush follows the spacing knob, not every pixel.' } },
  },

  SELECTION: {
    label: 'SELECTION',
    hide: ['painting-btn'],
    el: {
      'selection-btn': { scale: 1.15, anim: 'gg-glow 1.8s ease-in-out infinite', color: '#ffd700', title: 'Selection live \u2014 drag to capture (hold the button to change mode)' },
    },
    info: { 'c': { name: 'CAPTURE FIELD', text: 'Drag a box or trace a lasso \u2014 release captures everything inside. Tapping the Sun toggles its flag in any mode.' } },
  },

  RESET: {
    label: 'RESET',
    hide: [...RIGHT_COLUMN, ...BENCH_CLUSTER],
    el: {
      'fpsCounter': { text: 'RESET', color: '#ff6b6b', anim: 'gg-blink 0.5s steps(2) infinite' },
    },
  },
  FACTORY_DEFAULTS: {
    label: 'FACTORY DEFAULTS',
    hide: [...RIGHT_COLUMN, ...BENCH_CLUSTER],
    el: {
      'fpsCounter': { text: '\ud83d\udd34 FACTORY', color: '#ff6b6b', anim: 'gg-blink 0.5s steps(2) infinite' },
    },
  },
};

export { MODES };
