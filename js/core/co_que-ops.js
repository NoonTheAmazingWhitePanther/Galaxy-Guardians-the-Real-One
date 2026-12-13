// → co_que-ops.md#file
// @role: the deferred-work queue assembled from js/core/que-ops/ — budgets MEASURED milliseconds, never operation counts, and reads its knobs through ManualOverrides
import { ManualOverrides } from './co_governor.js';
import { RenderPulse } from './co_render-pulse.js';

// → co_que-ops.md#queops

import { _ageBoost, _fitBudgetMs, _fitOn, _ledger, _maxDefers, _msOnly, _queueCap } from './que-ops/qo_cost.js';
import { COOLING_STATES, ORDER_POLICIES, SUBJECTS, _state } from './que-ops/qo_config.js';
import { _init } from './que-ops/qo_life.js';
import { _add, _beginGhostCapture, _discard, _endGhostCapture, _frame, _keyMap } from './que-ops/qo_queue.js';
import { _tick } from './que-ops/qo_tick.js';
import { _laneInfo, _laneReset } from './que-ops/qo_lane.js';

export const QueOps = {  init: _init, add: _add, tick: _tick,
  tickPost: () => _tick('post'),
  get laneInfo() { return _laneInfo(); },
  resetLane: _laneReset,
  beginGhostCapture: _beginGhostCapture,
  endGhostCapture: _endGhostCapture,
  beginFrame(totalMs) { _frame.budgetMs = totalMs; _frame.startedAt = performance.now(); },
  setFrameCeiling(ms) {
    _state.config.maxFrameTimeMs = Math.max(1, Math.min(16, ms));
  },

  get costTable() {
    const out = [];
    for (const [key, e] of _ledger) {
      out.push({ key, ms: +e.ema.toFixed(4), n: e.n,
                 max: +e.max.toFixed(3), totalMs: +e.total.toFixed(2) });
    }
    out.sort((a, b) => b.totalMs - a.totalMs);
    return out;
  },
  resetLedger() { _ledger.clear(); },
  get fitInfo() {
    const pad = Math.max(0, Math.min(8, ManualOverrides.get('queOpsPadMs', 1.66)));
    return {
      mode:      _fitOn() ? 'FIT (measured ms)' : 'LEGACY (declared cost)',
      beatMs:    +RenderPulse.interval.toFixed(2),
      padMs:     +pad.toFixed(2),
      budgetMs:  +_fitBudgetMs().toFixed(2),
      spentMs:   _state.stats.fitSpentMs ?? 0,
      fillPct:   _state.stats.fitFillPct ?? 0,
      ran:       _state.stats.fitRan ?? 0,
      blocked:   _state.stats.fitBlocked ?? 0,
      keysLearned: _ledger.size,
    };
  },
  remaining() { return Math.max(0, _frame.budgetMs - (performance.now() - _frame.startedAt)); },
  get frameBudget()  { return _frame.budgetMs; },
  get frameElapsed() { return performance.now() - _frame.startedAt; },
  updateConfig(subjectOrKey, value) {
    if (typeof subjectOrKey === 'string' && SUBJECTS[subjectOrKey]) { if (typeof value === 'object') Object.assign(SUBJECTS[subjectOrKey], value); }
    else if (typeof subjectOrKey === 'object') { Object.assign(_state.config, subjectOrKey); }
  },
  getDebugInfo() {
    const autoBudget = COOLING_STATES[_state.stats.coolingStateIndex];
    return { fps: _state.stats.fps, coolingState: autoBudget, maxOpsPerFrame: ManualOverrides.get('queOpsBudget', autoBudget), maxFrameTimeMs: _state.config.maxFrameTimeMs, enableStagger: _state.config.enableStagger, queueSize: _state.queue.length, budgetUsed: _state.stats.budgetUsed, opsProcessed: _state.stats.opsProcessed, opsDeferred: _state.stats.opsDeferred, opsSkipped: _state.stats.opsSkipped, opsStaggered: _state.stats.opsStaggered, totalEnqueued: _state.stats.totalEnqueued || 0, totalCompleted: _state.stats.totalCompleted || 0, totalTossed: _state.stats.totalTossed || 0, totalFailed: _state.stats.totalFailed || 0, totalCoalesced: _state.stats.totalCoalesced || 0, totalExpired: _state.stats.totalExpired || 0, totalStale: _state.stats.totalStale || 0, orderPolicy: _state.config.orderPolicy, subjectBreakdown: { ..._state.stats.subjectBreakdown }, config: { ..._state.config }, subjects: Object.fromEntries(Object.entries(SUBJECTS).map(([k, v]) => [k, { maxPerFrame: v.maxPerFrame, delayMs: v.delayMs }])), frameBudgetMs: +(_frame.budgetMs || 0).toFixed(2), frameRemainingMs: Math.max(0, _frame.budgetMs - (performance.now() - _frame.startedAt)), gateMode: _state.stats.gateMode || (_msOnly() ? 'MS' : 'MS+COUNT'), countRemaining: _state.stats.countRemaining ?? 0, opsDeferredByClock: _state.stats.opsDeferredByClock || 0, opsDeferredByCount: _state.stats.opsDeferredByCount || 0, opsOverflowDropped: _state.stats.opsOverflowDropped || 0, totalOverflowDropped: _state.stats.totalOverflowDropped || 0, queueCap: _queueCap(), opsAgedOut: _state.stats.opsAgedOut || 0, opsPromoted: _state.stats.opsPromoted || 0, totalAged: _state.stats.totalAged || 0, ageBoostAt: _ageBoost(), maxDefers: _maxDefers() };
  },
  flush(priorityLevelToKeep = 0) { _discard(_state.queue.filter(op => op.priority > priorityLevelToKeep)); _state.queue = _state.queue.filter(op => op.priority <= priorityLevelToKeep); },
  clearSubject(subject) { _discard(_state.queue.filter(op => op.subject === subject)); _state.queue = _state.queue.filter(op => op.subject !== subject); },
  removeById(id) { _discard(_state.queue.filter(op => op.id === id)); _state.queue = _state.queue.filter(op => op.id !== id); },
  registerSubject(name, cfg = {}) { name = name.toLowerCase(); if (SUBJECTS[name]) return; SUBJECTS[name] = { maxPerFrame: 20, cycleEvery: 1, costMult: 1.0, delayMs: 0, desc: cfg.desc || 'Custom', ...cfg }; },
  get queueSize()     { return _state.queue.length; },
  get fps()           { return _state.stats.fps; },
  get coolingState()  { return COOLING_STATES[_state.stats.coolingStateIndex]; },
  get budget()        { return ManualOverrides.get('queOpsBudget', COOLING_STATES[_state.stats.coolingStateIndex]); },
  get opsProcessed()  { return _state.stats.opsProcessed; },
  get opsDeferred()   { return _state.stats.opsDeferred; },
  get opsSkipped()    { return _state.stats.opsSkipped; },
  get opsStaggered()  { return _state.stats.opsStaggered; },
  invalidate(key) {
    const op = _keyMap.get(key);
    if (!op || op._settled) return false;
    _discard([op]);
    _state.queue = _state.queue.filter(o => o !== op);
    return true;
  },
  setOrderPolicy(p) { if (ORDER_POLICIES[p]) _state.config.orderPolicy = p; return _state.config.orderPolicy; },
  get orderPolicy()  { return _state.config.orderPolicy; },
  get orderPolicies() { return Object.keys(ORDER_POLICIES); },
  get totalCoalesced() { return _state.stats.totalCoalesced || 0; },
  get totalExpired()   { return _state.stats.totalExpired   || 0; },
  get totalStale()     { return _state.stats.totalStale     || 0; },
  get totalEnqueued()  { return _state.stats.totalEnqueued  || 0; },
  get totalCompleted() { return _state.stats.totalCompleted || 0; },
  get totalTossed()    { return _state.stats.totalTossed    || 0; },
  get totalFailed()    { return _state.stats.totalFailed    || 0; },
  get budgetUsed()    { return _state.stats.budgetUsed; },
  get stats() { return { ..._state.stats }; },
  get config() { return _state.config; },
  get label() { return ManualOverrides.isManual('queOpsBudget') ? `MANUAL:${ManualOverrides.get('queOpsBudget', 128)}` : `AUTO:${COOLING_STATES[_state.stats.coolingStateIndex]}`; },
  get pressure() { const budget = ManualOverrides.get('queOpsBudget', COOLING_STATES[_state.stats.coolingStateIndex]); return budget > 0 ? Math.min(1, _state.stats.budgetUsed / budget) : 0; },
  SUBJECTS, COOLING_STATES
};

if (typeof window !== 'undefined') window._QueOps = QueOps;

