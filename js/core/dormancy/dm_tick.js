// → dm_tick.md#file
// @role: tick and wake — the self-throttled scan, and the one door that puts a body back to work

import { FutureCache } from '../co_future-cache.js';
import { ManualOverrides } from '../co_governor.js';
import { SCAN_INTERVAL_MS, MIN_HORIZON, DEF_HORIZON } from './dm_geom.js';
export const TICK = {
  tick() {
    const now = performance.now();
    const ref = FutureCache.frontierTick;
    const H   = Math.max(MIN_HORIZON, Math.round(ManualOverrides.get('dormancyHorizon', DEF_HORIZON)));
    const tickDue = this._lastScanTick < 0 || (ref - this._lastScanTick) >= (H / 3);
    const timeDue = (now - this._lastScan) >= SCAN_INTERVAL_MS;
    if (!tickDue && !timeDue) return;
    this._lastScan = now;
    this._lastScanTick = ref;
    this.classify();
  },

  // → dm_tick.md#tick
  wake(bodyId) {
    const st = this._byId.get(bodyId);
    if (st) { st.cold = false; st.wakeTick = 0; }
    this._coastPhase.delete(bodyId);
  },
};
