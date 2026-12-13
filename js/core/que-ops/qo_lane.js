// → qo_lane.md#file
// @role: THE TWO LANES OF ONE FRAME — a frame does not end at the blit. Draining the whole queue in front of the blit wastes the thread time the blit leaves behind
import { ManualOverrides } from '../co_governor.js';
import { RenderPulse } from '../co_render-pulse.js';

// → qo_lane.md#postlaneon
export function _postLaneOn() { return ManualOverrides.get('queOpsPostLane', 0) >= 1; }

// → qo_lane.md#postpad
function _postPad() {
  return Math.max(0, Math.min(8, ManualOverrides.get('queOpsPostPadMs', 1.0)));
}

// → qo_lane.md#postbudgetms
export function _postBudgetMs() {
  const interval = RenderPulse.interval;
  const elapsed  = performance.now() - RenderPulse._frameStart;
  const unspent  = interval - elapsed;
  if (unspent <= 0) return 0;
  const boundary = RenderPulse.budgetLeft();
  const ms = Math.min(unspent, boundary) - _postPad();
  return ms > 0.25 ? ms : 0;
}

// → qo_lane.md#laneadmits
export function _laneAdmits(op, lane) {
  const l = op.lane;
  return !l || l === 'any' || l === lane;
}

// → qo_lane.md#lane
export const _lane = {
  on: false, budgetMs: 0, spentMs: 0, ran: 0, blocked: 0,
  frames: 0, opened: 0,
};

export function _laneInfo() {
  return {
    mode:      _postLaneOn() ? 'TWO LANES (pre + post)' : 'ONE LANE (pre only) — default',
    postPadMs: +_postPad().toFixed(2),
    budgetMs:  +_lane.budgetMs.toFixed(2),
    spentMs:   +_lane.spentMs.toFixed(3),
    ran:       _lane.ran,
    blocked:   _lane.blocked,
    openedPct: _lane.frames ? +(_lane.opened * 100 / _lane.frames).toFixed(1) : 0,
    frames:    _lane.frames,
  };
}

export function _laneReset() {
  _lane.frames = 0; _lane.opened = 0;
  _lane.spentMs = 0; _lane.ran = 0; _lane.blocked = 0;
}
