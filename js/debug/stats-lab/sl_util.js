// → sl_util.md#file
// @role: the vault key, the engine source registry, the sparkline ring buffers, and the three helpers that turn a source pick into one finished number

import { MsProbe } from '../../core/co_ms-probe.js';
const LS_KEY = 'gg-statslab-rows';

// → sl_util.md#engine
const _engine = new Map();

// → sl_util.md#ring
const RING = 120;
const _hist = new Map();    // → sl_util.md#hist

function _ring(id) {
  let r = _hist.get(id);
  if (!r) { r = { buf: new Float32Array(RING), head: 0, len: 0 }; _hist.set(id, r); }
  return r;
}
function _pushHist(id, v) {
  if (!Number.isFinite(v)) return;
  const r = _ring(id);
  r.buf[r.head] = v;
  r.head = (r.head + 1) % RING;
  if (r.len < RING) r.len++;
}

// → sl_util.md#read
function _read(pick) {
  if (!pick || !pick.src) return null;
  if (pick.kind === 'engine') {
    const e = _engine.get(pick.src);
    if (!e) return null;
    try { const v = e.get(); return Number.isFinite(v) ? v : null; } catch (_) { return null; }
  }
  const s = MsProbe.stats(pick.src);
  switch (pick.reducer || 'avg') {
    case 'last':  return s.last;
    case 'min':   return s.min;
    case 'max':   return s.max;
    case 'sum':   return s.total;
    case 'crowd': return s.crowd ?? s.avg;
    case 'pack':  return (s.packs && s.packs.length) ? s.packs[s.packs.length - 1] : s.avg;
    case 'avg':
    default:      return s.avg;
  }
}

function _combine(row, A, B) {
  switch (row.op) {
    case 'value':   return A;
    case 'ratio':   return B ? A / B : null;
    case 'per': {                           // → sl_util.md#combine
      const u = row.unit || 1;
      return B ? A / (B / u) : null;
    }
    case 'delta':   return (A ?? 0) - (B ?? 0);
    case 'product': return (A ?? 0) * (B ?? 0);
    case 'percent': return B ? 100 * A / B : null;
    default:        return A;
  }
}

export { LS_KEY, _engine, RING, _hist, _ring, _read, _combine, _pushHist };
