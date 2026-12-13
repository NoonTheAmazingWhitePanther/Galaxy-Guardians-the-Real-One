// → co_ms-probe.md#file
// @role: THE BARREL for js/core/ms-probe/. Assembled by descriptor, never Object.assign, because assign invokes getters and freezes them stale

import { RECORD } from './ms-probe/ms_record.js';
import { MAPS } from './ms-probe/ms_maps.js';
import { ANCHORING } from './ms-probe/ms_anchor.js';
import { COVERAGE } from './ms-probe/ms_coverage.js';
import { READ } from './ms-probe/ms_read.js';

const PARTS = [
  ['RECORD', RECORD], ['MAPS', MAPS], ['ANCHORING', ANCHORING],
  ['COVERAGE', COVERAGE], ['READ', READ],
];

const _seen = new Map();
const _asm = {};
for (const [name, part] of PARTS) {
  for (const key of Object.keys(part)) {
    if (_seen.has(key)) throw new Error(`[MsProbe] duplicate member "${key}": ${_seen.get(key)} and ${name}`);
    _seen.set(key, name);
  }
  Object.defineProperties(_asm, Object.getOwnPropertyDescriptors(part));
}

export const MsProbe = _asm;

if (typeof window !== 'undefined') window._MsProbe = MsProbe;

export default MsProbe;
