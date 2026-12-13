// → de_state.md#file
// @role: DEBUG_STATE — the central debug configuration, including the dpr set once in resize() so renderer and hit-test always scale by the same number
import { accent } from './de_ink.js';
export const DEBUG_STATE = {
  // → de_state.md#debug-state
  scale: 1.0,

  viewZoom: 0.55,

  viewPanX: 0,
  viewPanY: 0,

  marquee: null,

  selection: null,

  dragGuide: null,

  dpr: 1,
  setDpr(v) { this.dpr = v; },

  style: {
    bg: 'rgba(8, 8, 18, 0.88)',
    border: 'rgba(255, 255, 255, 0.18)',
    textDim: 'rgba(240, 245, 255, 0.6)',
    textFaint: 'rgba(240, 245, 255, 0.4)',
    accent: accent(0.9),
    font: '"Space Mono", ui-monospace, monospace',

    fontSize: 11,
    padX: 10,
    padY: 6,
    radius: 10,
    lineHeight: 15,
    labelW: 95,
    valW: 45,
    knobR: 14,
    shadowBlur: 12,
    shadowOffsetY: 4,
    shadowColor: 'rgba(0, 0, 0, 0.4)'
  },

  resolutionScale: 1.0,
  defaultPositions: {
    drawCalls: { x: 16, y: 80  },
    physics:   { x: 16, y: 220 },
    queops:    { x: 16, y: 360 },
    aim:       { x: 16, y: 500 }
  },
  refreshRates: [16, 33, 100, 250, 500],
  defaultRefreshIdx: 2
};
