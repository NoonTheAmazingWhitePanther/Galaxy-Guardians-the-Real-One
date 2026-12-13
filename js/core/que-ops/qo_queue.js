// → qo_queue.md#file
// @role: the queue itself — ghost capture, settle, discard, add. A part of QueOps behind the co_que-ops facade
import { SUBJECTS, _state } from './qo_config.js';
import { _init, _maintainQueueSize } from './qo_life.js';

let _ghostCapture = null;

// → qo_queue.md#frame
export const _frame = { budgetMs: 0, startedAt: 0 };

// → qo_queue.md#keymap
export const _keyMap = new Map();

export function _settle(op) {
  op._settled = true;
  if (op.key) _keyMap.delete(op.key);
}

// → qo_queue.md#discard
export function _discard(ops) {
  for (const op of ops) _settle(op);
  _state.stats.totalTossed = (_state.stats.totalTossed || 0) + ops.length;
}

export function _add(op) {
  if (_ghostCapture) {
    _ghostCapture.push(op);
    return null;
  }
  if (!_state.initialized) _init();
  const defaults = { id: Math.random().toString(36).slice(2, 9), subject: 'custom', type: 'single', fn: null, args: [], priority: 2, cost: 1, cycleEvery: 1, delayMs: 0, lastRunFrame: 0, isBatch: false, batchItems: null, batchProcessor: null, maxLateMs: 0, staleIf: null };
  const merged = { ...defaults, ...op };
  merged.subject = merged.subject.toLowerCase();
  if (!SUBJECTS[merged.subject]) merged.subject = 'custom';
  const subj = SUBJECTS[merged.subject];
  if (subj && merged.delayMs === 0 && !Object.prototype.hasOwnProperty.call(op, 'delayMs')) merged.delayMs = subj.delayMs || 0;
  if (merged.delayMs > 0) merged.delayMs = Math.round(merged.delayMs / _state.config.staggerPrecisionMs) * _state.config.staggerPrecisionMs;
  // → qo_queue.md#add
  merged.enqueuedAt = performance.now();
  merged.dueAt      = merged.enqueuedAt + merged.delayMs;
  merged.deferCount = 0;
  if (merged.key) {
    const prev = _keyMap.get(merged.key);
    if (prev && !prev._settled) {
      prev.fn = merged.fn; prev.args = merged.args; prev.cost = merged.cost;
      prev.priority = Math.min(prev.priority, merged.priority);
      prev.isBatch = merged.isBatch; prev.batchItems = merged.batchItems; prev.batchProcessor = merged.batchProcessor;
      prev.staleIf = merged.staleIf; prev.maxLateMs = merged.maxLateMs;
      _state.stats.totalCoalesced = (_state.stats.totalCoalesced || 0) + 1;
      return prev.id;
    }
    _keyMap.set(merged.key, merged);
  }
  _state.stats.totalEnqueued = (_state.stats.totalEnqueued || 0) + 1;
  _state.queue.push(merged);
  _maintainQueueSize();
  return merged.id;}

// → qo_queue.md#beginghostcapture
export function _beginGhostCapture(list) { _ghostCapture = list; }
export function _endGhostCapture() { _ghostCapture = null; }
