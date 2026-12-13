// → qo_life.md#file
// @role: startup, stats, fps and the adaptive cooling state. Also ghost capture: adds made during a FutureCache pre-computed tick must not become real work
import { ManualOverrides } from '../co_governor.js';
import { COOLING_STATES, _state } from './qo_config.js';
import { _queueCap } from './qo_cost.js';
import { _discard } from './qo_queue.js';

function _resetStats() {
  _state.stats = {
    fps: _state.stats.fps, frameCount: 0,
    opsProcessed: 0, opsDeferred: 0, opsSkipped: 0, opsStaggered: 0,
    budgetUsed: 0, subjectBreakdown: {},
    coolingStateIndex: _state.stats.coolingStateIndex,
    framesAtThreshold: 0, lastFpsUpdate: performance.now(),
    // → qo_life.md#resetstats
    totalEnqueued:  _state.stats.totalEnqueued  || 0,
    totalCompleted: _state.stats.totalCompleted || 0,
    totalTossed:    _state.stats.totalTossed    || 0,
    totalFailed:    _state.stats.totalFailed    || 0,
    totalCoalesced: _state.stats.totalCoalesced || 0,
    totalExpired:   _state.stats.totalExpired   || 0,
    totalStale:     _state.stats.totalStale     || 0
  };
}
export function _updateFPS() {
  _state.stats.frameCount++;
  const now = performance.now();
  if (now - _state.stats.lastFpsUpdate >= 1000) {
    _state.stats.fps = Math.round(_state.stats.frameCount * 1000 / (now - _state.stats.lastFpsUpdate));
    _state.stats.frameCount = 0;
    _state.stats.lastFpsUpdate = now;
  }
}

export function _adaptCoolingState() {
  if (ManualOverrides.isManual('queOpsBudget')) return;
  const { fps, coolingStateIndex, framesAtThreshold } = _state.stats;
  const { lowFpsThreshold, highFpsThreshold, stableFramesToAdjust } = _state.config;
  let idx = coolingStateIndex;
  if (fps < lowFpsThreshold) {
    _state.stats.framesAtThreshold++;
    if (_state.stats.framesAtThreshold >= stableFramesToAdjust) { if (idx > 0) idx--; _state.stats.framesAtThreshold = 0; }
  } else if (fps > highFpsThreshold) {
    _state.stats.framesAtThreshold++;
    if (_state.stats.framesAtThreshold >= stableFramesToAdjust) { if (idx < COOLING_STATES.length - 1) idx++; _state.stats.framesAtThreshold = 0; }
  } else { _state.stats.framesAtThreshold = 0; }
  if (idx !== coolingStateIndex) { _state.stats.coolingStateIndex = idx; _state.config.maxOpsPerFrame = COOLING_STATES[idx]; }
}

export function _maintainQueueSize() {
  // → qo_life.md#maintainqueuesize
  const cap = _queueCap();
  if (_state.queue.length <= cap) return;
  _state.queue.sort((a, b) => a.priority - b.priority);
  const tail = _state.queue.splice(Math.floor(cap * 0.85));
  const mandatory = tail.filter(o => o.priority <= 0);
  const droppable = tail.filter(o => o.priority > 0);
  if (mandatory.length) _state.queue.push(...mandatory);
  if (droppable.length) {
    _discard(droppable);
    _state.stats.totalOverflowDropped = (_state.stats.totalOverflowDropped || 0) + droppable.length;
  }
}

export function _init(userConfig = {}) {
  Object.assign(_state.config, userConfig);
  const idx = COOLING_STATES.indexOf(_state.config.maxOpsPerFrame);
  _state.config.coolingStateIndex = idx !== -1 ? idx : 3;
  _state.initialized = true;
  _resetStats();
}

