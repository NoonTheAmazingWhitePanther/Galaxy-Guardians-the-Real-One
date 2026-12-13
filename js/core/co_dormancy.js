// → co_dormancy.md#file
// @role: THE BARREL for js/core/dormancy/. Stage 1 reads FutureCache as a free oracle and publishes cold/wakeTick per body — it changes NOTHING in the live tick

import { STATE } from './dormancy/dm_state.js';
import { TICK } from './dormancy/dm_tick.js';
import { CLASSIFY } from './dormancy/dm_classify.js';
import { COAST } from './dormancy/dm_coast.js';
import { WITNESS } from './dormancy/dm_witness.js';

const PARTS = [['STATE', STATE], ['TICK', TICK], ['CLASSIFY', CLASSIFY], ['COAST', COAST], ['WITNESS', WITNESS]];

const _seenKeys = new Map();
const _asm = {};
for (const [name, part] of PARTS) {
  for (const key of Object.keys(part)) {
    if (_seenKeys.has(key)) throw new Error(`[Dormancy] duplicate member "${key}": ${_seenKeys.get(key)} and ${name}`);
    _seenKeys.set(key, name);
  }
  Object.defineProperties(_asm, Object.getOwnPropertyDescriptors(part));
}

export const Dormancy = _asm;

export default Dormancy;
