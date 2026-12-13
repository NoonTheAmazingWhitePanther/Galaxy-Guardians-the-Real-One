// → co_future-cache.md#file
// @role: THE BARREL for js/core/future-cache/. Physics computed ahead and replayed byte-identical — correct only while nothing mutates bodies between the playhead and the frontier

import { state } from './future-cache/fc_state.js';
import { pack } from './future-cache/fc_pack.js';
import { query } from './future-cache/fc_query.js';
import { play } from './future-cache/fc_play.js';
import { shadow } from './future-cache/fc_shadow.js';
import { splice } from './future-cache/fc_splice.js';

// → co_future-cache.md#parts
const PARTS = [state, pack, query, play, shadow, splice];

const _seen = new Set();
for (const part of PARTS) {
  for (const k of Object.keys(part)) {
    if (_seen.has(k)) throw new Error(`FutureCache: '${k}' defined in two parts`);
    _seen.add(k);
  }
}

// → co_future-cache.md#asm
const _asm = {};
for (const part of PARTS) Object.defineProperties(_asm, Object.getOwnPropertyDescriptors(part));
export const FutureCache = _asm;
