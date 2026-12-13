// → gv_render-path.md#file
// @role: RENDER_PATHS, the three-state render path table, and the live record

import { ManualOverrides } from './gv_overrides.js';
// → gv_render-path.md#render-paths
export const RENDER_PATHS = [
  { v: 0, tag: 'HW', name: 'HARDWARE FULL',
    line: 'drawImage \u2014 the GPU blits cached sprites. Movement is nearly free; per-pixel effects would need a readback, so they are unavailable.' },
  { v: 1, tag: 'SW', name: 'SOFTWARE FULL',
    line: 'the pixel verse \u2014 every pixel authored in JS, uploaded as ONE union putImageData per frame. Wins when the driver charges per CALL.' },
  { v: 2, tag: 'SW\u00f7', name: 'SOFTWARE DIVIDED',
    line: 'the pixel verse \u2014 one putImageData per dirty rect, N disjoint uploads. Wins when the driver charges by AREA.' },
];

// → gv_render-path.md#renderpath
export function renderPath() {
  const v = Math.round(ManualOverrides.get('renderMode', 0));
  return RENDER_PATHS[v] || RENDER_PATHS[0];
}
