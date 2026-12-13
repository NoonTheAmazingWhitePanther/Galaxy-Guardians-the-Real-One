// → dm_coast.md#file
// @role: THE COAST — a different question from classify: not whether a body is cold but how far ahead the engine may run before it must look again

import { FutureCache } from '../co_future-cache.js';
import { ManualOverrides } from '../co_governor.js';
export const COAST = {
  // → dm_coast.md#coast
  get stage2Enabled() { return ManualOverrides.get('dormancyStage2', 1) !== 0; },
  get coastK() { return Math.max(1, Math.min(8, Math.round(ManualOverrides.get('dormancyCoastK', 4)))); },

  coastMultiplier(body) {
    if (!this.stage2Enabled) return 1;
    const st = this._byId.get(body.id);
    if (!st || !st.cold) return 1;

    // → dm_coast.md#coastmultiplier
    const refTick = FutureCache.frontierTick + 1;
    if (refTick + 4 >= st.wakeTick) return 1;

    const k = this.coastK;
    if (k <= 1) return 1;
    const phase = (this._coastPhase.get(body.id) || 0) + 1;
    if (phase >= k) { this._coastPhase.set(body.id, 0); return k; }
    this._coastPhase.set(body.id, phase);
    return 0;
  },

  resetCoastPhase(bodyId) { this._coastPhase.delete(bodyId); },
};
