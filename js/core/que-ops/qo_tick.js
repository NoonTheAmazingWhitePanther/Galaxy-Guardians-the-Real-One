// → qo_tick.md#file
// @role: the frame — spending the millisecond budget. 213 lines, the largest part and the one that decides what actually runs
import { ManualOverrides } from '../co_governor.js';
import { COOLING_STATES, ORDER_POLICIES, SUBJECTS, _state } from './qo_config.js';
import { _ageBoost, _fitBudgetMs, _fitOn, _maxDefers, _msOnly, _predictMs, _queueCap, _recordMs } from './qo_cost.js';
import { _adaptCoolingState, _init, _updateFPS } from './qo_life.js';
import { _discard, _frame, _settle } from './qo_queue.js';
import { _lane, _laneAdmits, _postBudgetMs, _postLaneOn } from './qo_lane.js';

let _overflowWarned = false;

// → qo_tick.md#tick
export function _tick(lane = 'pre') {
  if (!_state.initialized) _init();
  const isPost = lane === 'post';
  if (isPost && !_postLaneOn()) return null;
  if (!isPost) {
    _updateFPS();
    _adaptCoolingState();
  }

  if (!isPost) {
    _frame.budgetMs  = _fitOn() ? _fitBudgetMs() : _state.config.maxFrameTimeMs;
    _frame.startedAt = performance.now();
  }

  const frameStats = { opsProcessed: 0, opsDeferred: 0, opsSkipped: 0, opsStaggered: 0, budgetUsed: 0,
    opsDeferredByClock: 0, opsDeferredByCount: 0, opsOverflowDropped: 0,
    opsAgedOut: 0, opsPromoted: 0, subjectBreakdown: {} };
  const autoBudget = COOLING_STATES[_state.stats.coolingStateIndex];
  const budget = ManualOverrides.get('queOpsBudget', autoBudget);
  const fitOn   = _fitOn();
  const msOnly  = _msOnly();
  const fitMs   = _fitBudgetMs();
  const postMs  = isPost ? _postBudgetMs() : 0;
  if (isPost) { _lane.frames++; if (postMs > 0) _lane.opened++; else return null; }
  const fitCeil = isPost ? postMs : fitMs;
  const maxTime = isPost ? postMs : (fitOn ? fitMs : _state.config.maxFrameTimeMs);
  let   fitSpent = 0;           // → qo_tick.md#fitspent
  let   fitRan   = 0;           // → qo_tick.md#fitran
  let   fitBlocked = 0;         // → qo_tick.md#fitblocked
  const frameStart = isPost ? performance.now() : _frame.startedAt;
  const currentFrame = _state.stats.frameCount;

  _state.queue.sort(ORDER_POLICIES[_state.config.orderPolicy] || ORDER_POLICIES.priority);

  const deferred = [];
  let remaining = budget;

  for (const op of _state.queue) {
  if (!_laneAdmits(op, lane)) { deferred.push(op); continue; }
  const elapsed = performance.now() - frameStart;

  if (elapsed >= maxTime || (!msOnly && remaining <= 0)) {
    deferred.push(op);
    frameStats.opsDeferred++;
    if (msOnly) frameStats.opsDeferredByClock++; else frameStats.opsDeferredByCount++;
    op._pressured = true;
    continue;
  }

  if (currentFrame % op.cycleEvery !== 0) {
    deferred.push(op);
    continue;
  }

  if (_state.config.enableStagger && op.dueAt > frameStart) {
    deferred.push(op);
    frameStats.opsStaggered++;
    continue;
  }

  if (op.maxLateMs > 0 && frameStart > op.dueAt + op.maxLateMs) {
    _settle(op);
    _state.stats.totalExpired = (_state.stats.totalExpired || 0) + 1;
    _state.stats.totalTossed  = (_state.stats.totalTossed  || 0) + 1;
    continue;
  }
  if (typeof op.staleIf === 'function') {
    let stale = false;
    try { stale = !!op.staleIf(); }
    catch (err) { stale = true; console.warn(`[QueOps] staleIf threw for [${op.id}] — tossing:`, err.message); }
    if (stale) {
      _settle(op);
      _state.stats.totalStale  = (_state.stats.totalStale  || 0) + 1;
      _state.stats.totalTossed = (_state.stats.totalTossed || 0) + 1;
      continue;
    }
  }

  if (fitOn && (isPost || fitRan > 0) && (fitSpent + _predictMs(op)) > fitCeil) {
    deferred.push(op);
    frameStats.opsDeferred++;
    fitBlocked++;
    op._pressured = true;
    continue;
  }

  const subCfg = SUBJECTS[op.subject];
  const subMax = subCfg ? subCfg.maxPerFrame : 20;
  if (!frameStats.subjectBreakdown[op.subject]) {
    frameStats.subjectBreakdown[op.subject] = { processed: 0, cost: 0, skipped: 0 };
  }
  const sb = frameStats.subjectBreakdown[op.subject];

  if (sb.processed >= subMax) {
    sb.skipped++;
    frameStats.opsSkipped++;
    deferred.push(op);
    op._pressured = true;
    continue;
  }

  const opCost = op.isBatch ?
    op.cost * (op.batchItems?.length || 1) :
    op.cost;

  const _t0 = performance.now();
  try {
    if (op.isBatch && op.batchProcessor) {
      op.batchProcessor(op.batchItems, op.args);
    } else if (typeof op.fn === 'function') {
      op.fn(...op.args);
    }
    const _ms = performance.now() - _t0;
    _recordMs(op, _ms);
    fitSpent += _ms; fitRan++;
    op.lastRunFrame = currentFrame;
    _settle(op);
    _state.stats.totalCompleted = (_state.stats.totalCompleted || 0) + 1;
    sb.processed++;
    sb.cost += opCost;
    frameStats.opsProcessed++;
    frameStats.budgetUsed += opCost;
    remaining -= opCost;
  } catch (err) {
    const _ms = performance.now() - _t0;
    _recordMs(op, _ms);
    fitSpent += _ms; fitRan++;
    console.error(`[QueOps] Op failed [${op.id}]:`, err);
    _settle(op);
    _state.stats.totalFailed = (_state.stats.totalFailed || 0) + 1;
    sb.skipped++;
    frameStats.opsSkipped++;
  }
}

  if (isPost) {
    _state.queue = deferred;
    _state.stats.opsProcessed   = (_state.stats.opsProcessed   || 0) + frameStats.opsProcessed;
    _state.stats.opsSkipped     = (_state.stats.opsSkipped     || 0) + frameStats.opsSkipped;
    _state.stats.budgetUsed     = (_state.stats.budgetUsed     || 0) + frameStats.budgetUsed;
    _lane.budgetMs = postMs;
    _lane.spentMs  = +fitSpent.toFixed(3);
    _lane.ran      = fitRan;
    _lane.blocked  = fitBlocked;
    _lane.on       = true;
    return { lane: 'post', budgetMs: +postMs.toFixed(2), spentMs: _lane.spentMs,
             ran: fitRan, blocked: fitBlocked, queueSize: _state.queue.length };
  }
  const boostAt = _ageBoost();
  const maxDef  = _maxDefers();
  const survivors = [];
  for (const op of deferred) {
    if (!op._pressured) { survivors.push(op); continue; }
    op._pressured = false;
    op.deferCount++;
    if (op.priority > 0 && maxDef > 0 && op.deferCount >= maxDef) {
      _settle(op);
      frameStats.opsAgedOut++;
      _state.stats.totalAged = (_state.stats.totalAged || 0) + 1;
      continue;
    }
    if (op.priority > 1 && op.deferCount % boostAt === 0) {
      op.priority--;
      frameStats.opsPromoted++;
    }
    survivors.push(op);
  }
  _state.queue = survivors;
  const cap = _queueCap();
  if (_state.queue.length > cap) {
    _state.queue.sort((a, b) => a.priority - b.priority);
    const keep = Math.floor(cap * 0.9);
    const tail = _state.queue.splice(keep);
    const mandatory = tail.filter(o => o.priority <= 0);
    const droppable = tail.filter(o => o.priority > 0);
    if (mandatory.length) _state.queue.push(...mandatory);
    if (droppable.length) {
      _discard(droppable);
      frameStats.opsOverflowDropped = droppable.length;
      _state.stats.totalOverflowDropped = (_state.stats.totalOverflowDropped || 0) + droppable.length;
      if (!_overflowWarned) {
        _overflowWarned = true;
        console.warn(`[QueOps] queue overflow \u2014 dropped ${droppable.length} op(s) above cap ${cap}. ` +
          'This is a real deletion; raise queOpsQueueCap or find who is over-enqueueing. Warned once.');
      }
    }
  }
  Object.assign(_state.stats, frameStats);

  _state.stats.fitSpentMs  = +fitSpent.toFixed(3);
  _state.stats.fitBudgetMs = +fitMs.toFixed(2);
  _state.stats.fitRan      = fitRan;
  _state.stats.fitBlocked  = fitBlocked;
  _state.stats.fitFillPct  = +((fitSpent / Math.max(0.001, fitMs)) * 100).toFixed(1);
  _state.stats.gateMode    = msOnly ? 'MS' : 'MS+COUNT';
  _state.stats.frameBudgetMs = +_frame.budgetMs.toFixed(2);
  _state.stats.countRemaining = remaining;

  return { budget, used: frameStats.budgetUsed,
    fitSpentMs: _state.stats.fitSpentMs, fitBudgetMs: _state.stats.fitBudgetMs,
    fitRan, fitBlocked, fitFillPct: _state.stats.fitFillPct, processed: frameStats.opsProcessed, deferred: frameStats.opsDeferred, skipped: frameStats.opsSkipped, staggered: frameStats.opsStaggered, fps: _state.stats.fps, cooling: autoBudget, queueSize: _state.queue.length, frameTimeMs: (performance.now() - frameStart).toFixed(2) };
}
