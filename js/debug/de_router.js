// → de_router.md#file
// @role: THE BARREL for js/debug/router/ — the parts assembled with a duplicate-key throw at boot, so two parts can never quietly claim the same member. dr_faces.js is DATA, not a part: it declares the page order and is imported by whoever needs it

import { shell } from './router/dr_shell.js';
import { modes } from './router/dr_modes.js';
import { data } from './router/dr_data.js';
import { draw } from './router/dr_draw.js';
import { selection } from './router/dr_selection.js';
import { dock } from './router/dr_dock.js';
import { layout } from './router/dr_layout.js';
import { arrange } from './router/dr_arrange.js';

// → de_router.md#parts
const PARTS = [shell, modes, data, draw, selection, dock, layout, arrange];

const _seen = new Set();
for (const part of PARTS) {
  for (const k of Object.keys(part)) {
    if (_seen.has(k)) throw new Error(`DebugRouter: '${k}' defined in two parts`);
    _seen.add(k);
  }
}

// → de_router.md#asm
const _asm = {};
for (const part of PARTS) Object.defineProperties(_asm, Object.getOwnPropertyDescriptors(part));
export const DebugRouter = _asm;
