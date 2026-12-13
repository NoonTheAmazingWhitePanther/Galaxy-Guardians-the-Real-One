// → de_work-wheel.md#file
// @role: THE BARREL for js/debug/work-wheel/. Two wheels, one stepped per rendered frame and one by wall clock. Seeing one wheel is clean, seeing two is wrong — no averaging window that could lie

import { knobs } from './work-wheel/ww_knobs.js';
import { state } from './work-wheel/ww_state.js';
import { life } from './work-wheel/ww_life.js';
import { measure } from './work-wheel/ww_measure.js';
import { input } from './work-wheel/ww_input.js';
import { card } from './work-wheel/ww_card.js';
import { render } from './work-wheel/ww_render.js';

// → de_work-wheel.md#parts
const PARTS = [knobs, state, life, measure, input, card, render];

const _seen = new Set();
for (const part of PARTS) {
  for (const k of Object.keys(part)) {
    if (_seen.has(k)) throw new Error(`WorkWheel: '${k}' defined in two parts`);
    _seen.add(k);
  }
}

// → de_work-wheel.md#asm
const _asm = {};
for (const part of PARTS) Object.defineProperties(_asm, Object.getOwnPropertyDescriptors(part));
export const WorkWheel = _asm;

export default WorkWheel;
