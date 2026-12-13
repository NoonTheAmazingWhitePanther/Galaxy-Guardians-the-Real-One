// → ma_gravity-field.md#file
// @role: the planet gravity grid — the biggest outlaw brought under the Map Rule. The Ewald near/far split, gatherNear and the double buffer survive intact; only where the cells live changed. Bounds hysteresis is DEAD, the anchor is the sun

import { STATE } from './gravity-field/gf_state.js';
import { UPDATE } from './gravity-field/gf_update.js';
import { DEPOSIT } from './gravity-field/gf_deposit.js';
import { GATHER } from './gravity-field/gf_gather.js';
import { OVERLAY } from './gravity-field/gf_overlay.js';

const PARTS = [
  ['STATE', STATE], ['UPDATE', UPDATE], ['DEPOSIT', DEPOSIT],
  ['GATHER', GATHER], ['OVERLAY', OVERLAY],
];

const _seenKeys = new Map();
const _asm = {};
for (const [name, part] of PARTS) {
  for (const key of Object.keys(part)) {
    if (_seenKeys.has(key)) throw new Error(`[GravityField] duplicate member "${key}": ${_seenKeys.get(key)} and ${name}`);
    _seenKeys.set(key, name);
  }
  Object.defineProperties(_asm, Object.getOwnPropertyDescriptors(part));
}

export const GravityField = _asm;
