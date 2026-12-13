// → dn_global.md#file
// @role: THE TWO SURFACES ABOVE EVERY PANEL — the work wheel and the global master slider, tested before any panel is consulted

import { DebugRouter } from '../../../debug/de_router.js';
import { DEBUG_STATE } from '../../../debug/de_state.js';
import { MasterSliderRenderer } from '../../../debug/de_master-slider-renderer.js';
import { WorkWheel } from '../../../debug/de_work-wheel.js';
import { claim, claimHard } from './dn_claim.js';

export function workWheelStage(self, e) {
  if (!DebugRouter.masterEnabled) return false;
  const dpr = DEBUG_STATE.dpr || 1;
  if (!WorkWheel.onDown(e.clientX * dpr, e.clientY * dpr)) return false;
  self._wheelDown = true;
  return claim(self, e);
}

export function globalMasterStage(self, e) {
  if (!MasterSliderRenderer.isActive()) return false;
  if (!MasterSliderRenderer.handlePointerDown(e.clientX, e.clientY)) return false;
  self._globalMasterDragging = true;
  return claimHard(self, e);
}
