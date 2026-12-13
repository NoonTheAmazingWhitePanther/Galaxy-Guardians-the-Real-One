// → dn_controls.md#file
// @role: THE PANEL INTERIOR — the six control types the panel hit-tests for itself, then the body: title bar drags, everything below it scrolls

import { claimHard, beginPanelDrag } from './dn_claim.js';

const CONTROL_TYPES = new Set(['button', 'slider', 'knob', 'dropdown', 'checkbox', 'color']);
const TITLE_BAR_H = 28;   // → dn_controls.md#title-bar-h

export function controlsStage(self, e, panel, ctx) {
  if (!CONTROL_TYPES.has(ctx.hit.type)) return false;
  if (!panel.handlePointerDown(ctx.x, ctx.y, ctx.layout)) return false;
  self.activePanel = panel;
  return claimHard(self, e);
}

export function bodyStage(self, e, panel, ctx) {
  if (ctx.hit.type !== 'panel') return false;

  const inTitleBar = panel.minimized || panel.isGraph || (ctx.y - panel.y) <= TITLE_BAR_H;
  if (inTitleBar) return beginPanelDrag(self, panel, ctx.x, ctx.y, e);

  self._scrollingPanel = panel;
  self._scrollStartY   = ctx.y;
  self._scrollStartOff = panel._scrollOffset;
  return claimHard(self, e);
}
