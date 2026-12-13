// → de_ops-ledger.md#file
// @role: QueOps outcomes bucketed by WORLD DIMENSIONS — the lifetime counters say WHAT happened, this says UNDER WHICH CONDITIONS. A separate renter because QueOps knows nothing about planets
import { QueOps } from '../core/co_que-ops.js';

const METRICS = ['enqueued', 'completed', 'tossed', 'expired', 'stale', 'coalesced', 'failed', 'deferred'];

const _dims     = new Map();    // → de_ops-ledger.md#dims
const _counters = new Map();    // → de_ops-ledger.md#counters
const _ledger   = new Map();    // → de_ops-ledger.md#ledger
const _last     = { enqueued: 0, completed: 0, tossed: 0, expired: 0, stale: 0, coalesced: 0, failed: 0 };
let _frames = 0;

function _bucketRec(dim, bucket) {
  let d = _ledger.get(dim);
  if (!d) { d = new Map(); _ledger.set(dim, d); }
  let r = d.get(bucket);
  if (!r) {
    r = { frames: 0 };
    for (const m of METRICS) r[m] = 0;
    for (const c of _counters.keys()) r[c] = 0;
    d.set(bucket, r);
  }
  return r;
}

export const OpsLedger = {

  // → de_ops-ledger.md#opsledger
  registerDimension(name, sampler) {
    if (typeof sampler === 'function') _dims.set(name, sampler);
  },

  registerCounter(name, totalFn) {
    if (typeof totalFn === 'function') _counters.set(name, { totalFn, last: totalFn() || 0 });
  },

  sample() {
    _frames++;

    // → de_ops-ledger.md#sample
    const s = QueOps.stats;
    const d = {
      enqueued:  (s.totalEnqueued  || 0) - _last.enqueued,
      completed: (s.totalCompleted || 0) - _last.completed,
      tossed:    (s.totalTossed    || 0) - _last.tossed,
      expired:   (s.totalExpired   || 0) - _last.expired,
      stale:     (s.totalStale     || 0) - _last.stale,
      coalesced: (s.totalCoalesced || 0) - _last.coalesced,
      failed:    (s.totalFailed    || 0) - _last.failed,
      deferred:  s.opsDeferred + s.opsStaggered    // → de_ops-ledger.md#d
    };
    _last.enqueued  = s.totalEnqueued  || 0;
    _last.completed = s.totalCompleted || 0;
    _last.tossed    = s.totalTossed    || 0;
    _last.expired   = s.totalExpired   || 0;
    _last.stale     = s.totalStale     || 0;
    _last.coalesced = s.totalCoalesced || 0;
    _last.failed    = s.totalFailed    || 0;

    const cd = {};
    for (const [name, c] of _counters) {
      const now = c.totalFn() || 0;
      cd[name] = Math.max(0, now - c.last);
      c.last = now;
    }

    for (const [dim, sampler] of _dims) {
      let bucket;
      try { bucket = String(sampler()); } catch { bucket = '?'; }
      const r = _bucketRec(dim, bucket);
      r.frames++;
      for (const m of METRICS) r[m] += d[m];
      for (const name in cd) r[name] = (r[name] || 0) + cd[name];
    }
  },

  report(dim) {
    const d = _ledger.get(dim);
    if (!d) return {};
    const out = {};
    for (const [bucket, r] of d) out[bucket] = { ...r };
    return out;
  },

  currentBucket(dim) {
    const sampler = _dims.get(dim);
    if (!sampler) return '—';
    try { return String(sampler()); } catch { return '?'; }
  },

  line(dim) {
    const bucket = this.currentBucket(dim);
    const r = _ledger.get(dim)?.get(bucket);
    if (!r) return `${bucket} · —`;
    return `${bucket} · ✓${r.completed} ✗${r.tossed} ⟳${r.coalesced} ${r.frames}f`;
  },

  get lines() {
    const out = {};
    for (const dim of _dims.keys()) out[dim] = this.line(dim);
    return out;
  },

  get dimensions() { return [..._dims.keys()]; },
  get frames()     { return _frames; },

  getDebugInfo() {
    const out = { frames: _frames, dimensions: {} };
    for (const dim of _dims.keys()) out.dimensions[dim] = this.report(dim);
    return out;
  },

  reset() {
    _ledger.clear();
    _frames = 0;
    const s = QueOps.stats;
    _last.enqueued  = s.totalEnqueued  || 0;
    _last.completed = s.totalCompleted || 0;
    _last.tossed    = s.totalTossed    || 0;
    _last.expired   = s.totalExpired   || 0;
    _last.stale     = s.totalStale     || 0;
    _last.coalesced = s.totalCoalesced || 0;
    _last.failed    = s.totalFailed    || 0;
    for (const c of _counters.values()) c.last = c.totalFn() || 0;
  }
};

export default OpsLedger;
