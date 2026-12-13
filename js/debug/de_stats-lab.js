// → de_stats-lab.md#file
// @role: THE BARREL for js/debug/stats-lab/. The FOURTH kind of page — one the user builds. A row is an equation over live sources, grouped by a bucket source and read as a ratio

import { SOURCES } from './stats-lab/sl_sources.js';
import { ROWS, PERSIST } from './stats-lab/sl_rows.js';
import { READ } from './stats-lab/sl_read.js';
import { MIGRATE } from './stats-lab/sl_migrate.js';

const PARTS = [['SOURCES', SOURCES], ['ROWS', ROWS], ['READ', READ], ['MIGRATE', MIGRATE], ['PERSIST', PERSIST]];

const _seenKeys = new Map();
const _asm = {};
for (const [name, part] of PARTS) {
  for (const key of Object.keys(part)) {
    if (_seenKeys.has(key)) throw new Error(`[StatsLab] duplicate member "${key}": ${_seenKeys.get(key)} and ${name}`);
    _seenKeys.set(key, name);
  }
  Object.defineProperties(_asm, Object.getOwnPropertyDescriptors(part));
}

export const StatsLab = _asm;

if (typeof window !== 'undefined') window.StatsLab = StatsLab;

export default StatsLab;
