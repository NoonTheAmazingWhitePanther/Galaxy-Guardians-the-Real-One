// → qo_cost.md#file
// @role: the cost ledger and the knob readers it obeys — measured milliseconds, never operation counts
import { ManualOverrides } from '../co_governor.js';
import { RenderPulse } from '../co_render-pulse.js';

export const _ledger = new Map();           // → qo_cost.md#ledger
const _EMA = 0.15;                   // → qo_cost.md#ema
const _SEED_MS = 0.05;               // → qo_cost.md#seed-ms
const _RANDOM_ID = /^[a-z0-9]{7}$/;  // → qo_cost.md#random-id

// → qo_cost.md#costkey
function _costKey(op) {
  if (op.costKey) return op.costKey;
  if (op.label)   return op.label;
  if (op.id && !_RANDOM_ID.test(op.id)) return op.id;
  return `~${op.subject}`;
}

// → qo_cost.md#predictms
export function _predictMs(op) {
  const e = _ledger.get(_costKey(op));
  const per = e ? e.ema : _SEED_MS;
  return op.isBatch ? per * Math.max(1, op.batchItems?.length || 1) : per;
}

export function _recordMs(op, ms) {
  const k = _costKey(op);
  let e = _ledger.get(k);
  if (!e) { e = { ema: ms, n: 0, max: 0, last: 0, total: 0 }; _ledger.set(k, e); }
  const per = op.isBatch ? ms / Math.max(1, op.batchItems?.length || 1) : ms;
  e.ema += (per - e.ema) * _EMA;
  e.n++; e.last = per; e.total += ms;
  if (per > e.max) e.max = per;
}

// → qo_cost.md#fitbudgetms
export function _fitBudgetMs() {
  const pad = Math.max(0, Math.min(8, ManualOverrides.get('queOpsPadMs', 1.66)));
  return Math.max(0.5, RenderPulse.interval - pad);
}

export function _fitOn() { return ManualOverrides.get('queOpsFitMode', 1) >= 1; }

// → qo_cost.md#msonly
export function _msOnly() { return ManualOverrides.get('queOpsGateMode', 1) >= 1; }

// → qo_cost.md#queuecap
export function _queueCap() { return Math.max(64, ManualOverrides.get('queOpsQueueCap', 3000) | 0); }

// → qo_cost.md#ageboost
export function _ageBoost()  { return Math.max(1, ManualOverrides.get('queOpsAgeBoost', 8) | 0); }
export function _maxDefers() { return Math.max(0, ManualOverrides.get('queOpsMaxDefers', 240) | 0); }
