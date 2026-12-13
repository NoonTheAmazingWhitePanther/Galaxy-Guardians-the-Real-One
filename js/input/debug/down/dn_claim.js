// → dn_claim.md#file
// @role: THE FOUR WAYS TO CLAIM A PRESS — capture, preventDefault and stopImmediatePropagation in the exact combinations the original used, named so the choice is visible

import { PanelArrange } from '../../../debug/de_panel-arrange.js';
import { PanelSnapGuides } from '../../../debug/de_panel-snap-guides.js';
import { DEBUG_STATE } from '../../../debug/de_state.js';

export function capture(self, e) {
  self.pointerId = e.pointerId;
  try { if (self._canvas) self._canvas.setPointerCapture(self.pointerId); } catch (_) {}
}

export function block(e) {
  e.preventDefault();
  return true;
}

export function consume(e) {
  e.preventDefault();
  e.stopImmediatePropagation();
  return true;
}

export function claim(self, e) {
  capture(self, e);
  e.preventDefault();
  return true;
}

export function claimHard(self, e) {
  capture(self, e);
  e.preventDefault();
  e.stopImmediatePropagation();
  return true;
}

export function syncAims() {
  try { window._InAims?.syncDebugPanels(); } catch (_) {}
}

export function beginPanelDrag(self, panel, x, y, e) {
  self.activePanel   = panel;
  self.isDragging    = true;
  self._dragStarted  = false;
  self.startX        = x;
  self.startY        = y;
  self.startPanelX   = panel.x;
  self.startPanelY   = panel.y;
  self._grabX        = x - panel.x;
  self._grabY        = y - panel.y;
  self._prevMoveX    = x;
  self._prevMoveY    = y;
  PanelArrange.cancel(panel);
  PanelArrange.clearTraj();
  PanelSnapGuides.rebuild(self._activePanels(), panel,
    window.innerWidth || 1920, window.innerHeight || 1080);
  DEBUG_STATE.dragGuide = { panel };
  return claimHard(self, e);
}
