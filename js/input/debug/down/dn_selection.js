// → dn_selection.md#file
// @role: THE SELECTION BOX — its action icons, its scale grip and its drag band, all read from the bounding box the router computes

import { DebugRouter } from '../../../debug/de_router.js';
import { DEBUG_STATE } from '../../../debug/de_state.js';
import { block, claimHard } from './dn_claim.js';

const inside = (x, y, r, w = r.w, h = r.h) =>
  x >= r.x && x <= r.x + w && y >= r.y && y <= r.y + h;

export function selectionStage(self, e, x, y) {
  if (!DEBUG_STATE.selection || !DebugRouter.masterEnabled || DebugRouter._consoleMode) return false;
  const sb = DebugRouter.selectionBBox();
  if (!sb) return false;

  for (const ic of DebugRouter._selectionIcons(sb)) {
    if (inside(x, y, ic, ic.s, ic.s)) {
      DebugRouter.selectionAction(ic.act);
      return block(e);
    }
  }

  const gr = DebugRouter.selectionGrip(sb);
  if (inside(x, y, gr)) {
    self._selScaling = {
      ox: sb.x, oy: sb.y,
      d0: Math.max(60, Math.hypot(sb.w, sb.h)),
      panels: DebugRouter.selectedPanels().map(p => ({ p, x: p.x, y: p.y, cs: p.contentScale || 1 })),
    };
    return claimHard(self, e);
  }

  const band = DebugRouter.selectionBand(sb);
  if (inside(x, y, band)) {
    self._selDragging = {
      sx: x, sy: y,
      panels: DebugRouter.selectedPanels().map(p => ({ p, x: p.x, y: p.y })),
    };
    return claimHard(self, e);
  }
  return false;
}
