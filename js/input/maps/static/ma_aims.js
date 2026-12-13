// → ma_aims.md#file
// @role: AIMS — the pixel-bitmap engine is NO LONGER in the live input path; the profiles are. Left in place and not deleted because the parts still genuinely used share this object, chiefly _aim.x/y, the one authoritative aim position

import { REGISTER } from './aims/am_register.js';
import { MAP } from './aims/am_map.js';
import { RESOLVE } from './aims/am_resolve.js';
import { LAYERS } from './aims/am_layers.js';
import { POINTER } from './aims/am_pointer.js';
import { DEBUG } from './aims/am_debug.js';

const PARTS = [
  ['REGISTER', REGISTER], ['MAP', MAP], ['RESOLVE', RESOLVE],
  ['LAYERS', LAYERS], ['POINTER', POINTER], ['DEBUG', DEBUG],
];

const _seenKeys = new Map();
const _asm = {};
for (const [name, part] of PARTS) {
  for (const key of Object.keys(part)) {
    if (_seenKeys.has(key)) throw new Error(`[Aims] duplicate member "${key}": ${_seenKeys.get(key)} and ${name}`);
    _seenKeys.set(key, name);
  }
  Object.defineProperties(_asm, Object.getOwnPropertyDescriptors(part));
}

export const Aims = _asm;
