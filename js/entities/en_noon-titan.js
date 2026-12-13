// → en_noon-titan.md#file
// @role: NOON, THE GALACTIC TITAN, the first enemy. LAW: provoked, never spawned — no timer brings him, only touching the star does, because an enemy on a clock teaches waiting and one on a consequence teaches cause. Never in state.bodies, so he adds ZERO gravity pairs

import { STATE } from './noon-titan/nt_state.js';
import { HURT } from './noon-titan/nt_hurt.js';
import { TICK } from './noon-titan/nt_tick.js';
import { RENDER } from './noon-titan/nt_render.js';

const PARTS = [['STATE', STATE], ['HURT', HURT], ['TICK', TICK], ['RENDER', RENDER]];

const _seenKeys = new Map();
const _asm = {};
for (const [name, part] of PARTS) {
  for (const key of Object.keys(part)) {
    if (_seenKeys.has(key)) throw new Error(`[NoonTitan] duplicate member "${key}": ${_seenKeys.get(key)} and ${name}`);
    _seenKeys.set(key, name);
  }
  Object.defineProperties(_asm, Object.getOwnPropertyDescriptors(part));
}

export const NoonTitan = _asm;

if (typeof window !== 'undefined') window._NoonTitan = NoonTitan;

export default NoonTitan;
