// → ma_aims-cast.md#file
// @role: AIMS CAST — the 2D equivalent of a 3D ray cast. ONE function, cast(x, y, radius), for EVERY AIMS resolution; only origin and radius change per use, never the mechanism
import { DebugRouter } from '../../../debug/de_router.js';
import { DEBUG_STATE } from '../../../debug/de_state.js';
import { CanvasSatellites } from '../../../ui/ui_canvas-satellites.js';

function _satelliteCandidates() {
  // → ma_aims-cast.md#satellitecandidates
  return CanvasSatellites.candidates();
}

function _panelCandidates() {
  const out = [];
  // → ma_aims-cast.md#panelcandidates
  const on = !(DebugRouter.masterEnabled && DebugRouter._consoleMode);
  const vz = on ? (DEBUG_STATE.viewZoom || 1) : 1;
  const ox = on ? (DEBUG_STATE.viewPanX || 0) : 0;
  const oy = on ? (DEBUG_STATE.viewPanY || 0) : 0;
  for (const panel of DebugRouter.panels) {
    if (!panel.visible) continue;
    let w = 180, h = 60;
    try {
      const L = panel.computeLayout(panel.getData?.() ?? {});
      if (L && Number.isFinite(L.w) && Number.isFinite(L.h)) { w = L.w; h = L.h; }
    } catch (_) {  }
    const rect = { left: panel.x * vz + ox, top: panel.y * vz + oy, width: w * vz, height: h * vz };
    out.push({ type: 'panel', panel, rect, depth: 1 });
  }
  return out;
}

// → ma_aims-cast.md#disttorect
function _distToRect(x, y, rect) {
  const dx = Math.max(rect.left - x, 0, x - (rect.left + rect.width));
  const dy = Math.max(rect.top - y, 0, y - (rect.top + rect.height));
  return Math.hypot(dx, dy);
}

export const AimsCast = {
  // → ma_aims-cast.md#aimscast
  cast(x, y, radius) {
    const candidates = [..._panelCandidates(), ..._satelliteCandidates()];
    let best = null, bestDist = Infinity;
    for (const c of candidates) {
      const d = _distToRect(x, y, c.rect);
      if (d > radius) continue;
      // → ma_aims-cast.md#cast
      if (!best || c.depth < best.depth || (c.depth === best.depth && d <= bestDist)) {
        best = c;
        bestDist = d;
      }
    }
    return best;
  },

  allCandidates() {
    return [..._panelCandidates(), ..._satelliteCandidates()];
  }
};

export default AimsCast;
