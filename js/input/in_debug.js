// → in_debug.md#file
// @role: THE BARREL for js/input/debug/. Routes pointer events to panels, their master sliders and every control type — hit-testing through the Panel class, so there is no panel-type branching

import { state } from './debug/id_state.js';
import { down } from './debug/id_down.js';
import { move } from './debug/id_move.js';
import { up } from './debug/id_up.js';

// → in_debug.md#parts
const PARTS = [state, down, move, up];

const _seen = new Set();
for (const part of PARTS) {
  for (const k of Object.keys(part)) {
    if (_seen.has(k)) throw new Error(`InDebug: '${k}' defined in two parts`);
    _seen.add(k);
  }
}

// → in_debug.md#asm
const _asm = {};
for (const part of PARTS) Object.defineProperties(_asm, Object.getOwnPropertyDescriptors(part));
export const InDebug = _asm;
