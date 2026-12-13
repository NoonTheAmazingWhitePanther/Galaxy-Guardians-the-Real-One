// → dn_marquee.md#file
// @role: THE LAST RESORT — a press that hit nothing arms the marquee on a hold timer, and the timer re-checks the world before it fires

import { DebugRouter } from '../../../debug/de_router.js';
import { DEBUG_STATE } from '../../../debug/de_state.js';
import { InputState } from '../../in_input.js';
import { SelectionTool } from '../../in_selection-tool.js';
import { MARQUEE_HOLD_MS } from '../id_util.js';
import { claim } from './dn_claim.js';

function allowed(e) {
  return DebugRouter.masterEnabled
      && !DebugRouter._consoleMode
      && !SelectionTool.active
      && (e.button === 0 || e.button === undefined)
      && !InputState.panLocked
      && (!window._InAims?.enabled || e._isAimShim);
}

export function marqueeClear(self) {
  const m = self._marquee;
  if (m?.timer) { clearTimeout(m.timer); m.timer = null; }
  self._marquee = null;
  DEBUG_STATE.marquee = null;
}

export function marqueeStage(self, e, x, y) {
  if (!allowed(e)) return false;

  const m = {
    armed: true, active: false,
    scx: e.clientX, scy: e.clientY,   // → dn_marquee.md#m
    x0: x, y0: y, x1: x, y1: y,
    timer: null,
  };

  m.timer = setTimeout(() => {
    if (self._marquee !== m || !m.armed) return;
    if (!DebugRouter.masterEnabled || DebugRouter._consoleMode || DebugRouter._statsMode) {
      self._marqueeClear();
      return;
    }
    m.active = true;
    DEBUG_STATE.marquee = { active: true, x0: m.x0, y0: m.y0, x1: m.x1, y1: m.y1 };
  }, MARQUEE_HOLD_MS);

  self._marquee = m;
  return claim(self, e);
}
