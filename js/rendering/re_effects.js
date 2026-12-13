// → re_effects.md#file
// @role: THE BARREL for js/rendering/effects-module/ — NOT effects/, which holds the ef_ modules and is a different thing. Members sit at column zero, and the barrel throws at boot if two parts claim one key

import { STATE } from './effects-module/em_state.js';
import { BUDGET } from './effects-module/em_budget.js';
import { BAKE } from './effects-module/em_bake.js';
import { STARS } from './effects-module/em_stars.js';
import { FLASH } from './effects-module/em_flash.js';

const PARTS = [['STATE', STATE], ['BUDGET', BUDGET], ['BAKE', BAKE], ['STARS', STARS], ['FLASH', FLASH]];

const _seenKeys = new Map();
const _asm = {};
for (const [name, part] of PARTS) {
  for (const key of Object.keys(part)) {
    if (_seenKeys.has(key)) throw new Error(`[EffectsModule] duplicate member "${key}": ${_seenKeys.get(key)} and ${name}`);
    _seenKeys.set(key, name);
  }
  Object.defineProperties(_asm, Object.getOwnPropertyDescriptors(part));
}

export const EffectsModule = _asm;
