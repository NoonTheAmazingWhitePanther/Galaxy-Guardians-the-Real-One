// → ai_curve.md#file
// @role: THE BARREL for js/debug/ai/curve/ — held averages, the noise floor, the smooth curve. One verb per file; a part is allowed to be split again, it just gets its own folder

import { SMOOTH } from './curve/cv_smooth.js';
import { REPORT } from './curve/cv_report.js';
import { AVG } from './curve/cv_avg.js';
import { CURVE } from './curve/cv_curve.js';
import { FLOOR } from './curve/cv_floor.js';

const PARTS = [['SMOOTH', SMOOTH], ['REPORT', REPORT], ['AVG', AVG], ['CURVE', CURVE], ['FLOOR', FLOOR]];

const _seenKeys = new Map();
const _asm = {};
for (const [name, part] of PARTS) {
  for (const key of Object.keys(part)) {
    if (_seenKeys.has(key)) throw new Error(`[curve] duplicate member "${key}": ${_seenKeys.get(key)} and ${name}`);
    _seenKeys.set(key, name);
  }
  Object.defineProperties(_asm, Object.getOwnPropertyDescriptors(part));
}

export const curve = _asm;
