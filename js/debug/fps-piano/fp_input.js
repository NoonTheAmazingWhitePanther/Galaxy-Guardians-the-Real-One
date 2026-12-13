// → fp_input.md#file
// @role: THE PIANO POINTER — one down/move/up trio over the shared hitboxes: the slider tracks, the keys paint, everything else fires only if the finger stayed still

import { TAP_SLOP, CHIP_SLOP, PAINT_STEP } from './fp_const.js';
import { PS, invalidate, ensureWindow } from './fp_state.js';
import { hitRect, hitButton, pointer, headerGeom } from './fp_rects.js';
import { setTemporalCell } from './fp_temporal.js';
import { setScreenHz, tToHz } from './fp_screen.js';
import { executeAction, setCheckupFromTap, setAlphaFromDrag, setFillFromDrag } from './fp_actions.js';
import { layout } from './fp_layout.js';

function capture(e, pid) {
  try { e.currentTarget?.setPointerCapture?.(pid); } catch (_) {}
}

function sliderTo(px) {
  const g = headerGeom(PS.win.w);
  const t = (px - (PS.win.x + g.track.x)) / Math.max(1, g.track.w);
  setScreenHz(tToHz(t));
  invalidate();
}

export function handleDown(e) {
  if (!PS.open) return false;
  ensureWindow();
  const p = pointer(e);
  const pid = e.pointerId ?? 0;

  // → fp_input.md#tab-hit
  // THE STRIP IS TESTED BEFORE EVERY OTHER TARGET. A tap that changes tab must
  // not also land on whatever the previous tab had at that coordinate, and the
  // reader tabs put nothing there — so the only way to get this wrong is to test
  // it last, which is how a tap would start a slider drag and then switch away
  // from the slider mid-gesture.
  const tab = hitRect(p.x, p.y, 'tab');
  if (tab) {
    if (tab.id !== PS.tab) { PS.tab = tab.id; PS.docScrollY = 0; invalidate(); }
    return true;
  }

  const slider = hitRect(p.x, p.y, 'hzSlider');
  if (slider) {
    PS.sliderDrag = { pointerId: pid };
    sliderTo(p.x);
    capture(e, pid);
    return true;
  }

  const fill = hitRect(p.x, p.y, 'fillSlider');
  if (fill) {
    PS.fillDrag = { pointerId: pid, rect: fill };
    setFillFromDrag(fill, p.x);
    capture(e, pid);
    return true;
  }

  const slot = hitRect(p.x, p.y, 'slot');
  if (slot) {
    PS.painting   = true;
    PS.paintValue = PS.pattern[slot.i] ? 0 : 1;
    PS.lastPaintX = p.x;
    PS.lastPaintY = p.y;
    setTemporalCell(slot.i, PS.paintValue);
    capture(e, pid);
    return true;
  }

  const alpha = hitRect(p.x, p.y, 'alpha');
  if (alpha) {
    PS.alphaDrag = { pointerId: pid, rect: alpha };
    setAlphaFromDrag(alpha, p.x);
    capture(e, pid);
    return true;
  }

  const check = hitRect(p.x, p.y, 'checkup');
  if (check) { setCheckupFromTap(check, p.x); capture(e, pid); return true; }

  const auto = hitRect(p.x, p.y, 'hzAuto');
  if (auto) {
    PS.pendingAction = 'hzAuto';
    PS.scrollDrag = { pointerId: pid, startX: p.x, startY: p.y, startScrollY: PS.docScrollY, moved: false, slop: CHIP_SLOP };
    capture(e, pid);
    return true;
  }

  const button = hitButton(p.x, p.y);
  if (button) {
    const chippy = button.act.startsWith('hz') || button.act.startsWith('sub');
    PS.pendingAction = button.act;
    PS.scrollDrag = { pointerId: pid, startX: p.x, startY: p.y, startScrollY: PS.docScrollY,
                      moved: false, slop: chippy ? CHIP_SLOP : TAP_SLOP };
    capture(e, pid);
    return true;
  }

  const viewport = hitRect(p.x, p.y, 'documentViewport');
  if (viewport) {
    PS.scrollDrag = { pointerId: pid, startX: p.x, startY: p.y, startScrollY: PS.docScrollY, moved: false, slop: TAP_SLOP };
    capture(e, pid);
  }
  return true;
}

export function handleMove(e) {
  if (!PS.open) return false;
  const p = pointer(e);
  const pid = e.pointerId ?? 0;

  if (PS.sliderDrag?.pointerId === pid) { sliderTo(p.x); return true; }
  if (PS.fillDrag?.pointerId === pid) { setFillFromDrag(PS.fillDrag.rect, p.x); return true; }
  if (PS.alphaDrag?.pointerId === pid) { setAlphaFromDrag(PS.alphaDrag.rect, p.x); return true; }

  if (PS.painting) {
    const dx = p.x - PS.lastPaintX, dy = p.y - PS.lastPaintY;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / PAINT_STEP));
    for (let n = 1; n <= steps; n++) {
      const t = n / steps;
      const r = hitRect(PS.lastPaintX + dx * t, PS.lastPaintY + dy * t, 'slot');
      if (r) setTemporalCell(r.i, PS.paintValue);
    }
    PS.lastPaintX = p.x;
    PS.lastPaintY = p.y;
    return true;
  }

  if (PS.scrollDrag?.pointerId === pid) {
    const d = PS.scrollDrag;
    const dx = p.x - d.startX, dy = p.y - d.startY;
    if (Math.abs(dx) + Math.abs(dy) > d.slop) d.moved = true;
    if (d.moved) {
      const l = layout();
      PS.docScrollY = Math.max(0, Math.min(l.maxY, d.startScrollY - dy));
      PS.pendingAction = null;
      invalidate();
    }
    return true;
  }
  return true;
}

export function handleUp(e) {
  if (!PS.open) return false;
  const pid = e.pointerId ?? 0;

  if (PS.sliderDrag?.pointerId === pid) { PS.sliderDrag = null; return true; }
  if (PS.fillDrag?.pointerId === pid) { PS.fillDrag = null; return true; }
  if (PS.alphaDrag?.pointerId === pid)  { PS.alphaDrag = null;  return true; }
  if (PS.painting) { PS.painting = false; return true; }

  if (PS.scrollDrag?.pointerId === pid) {
    if (!PS.scrollDrag.moved && PS.pendingAction) executeAction(PS.pendingAction);
    PS.scrollDrag = null;
  }
  PS.pendingAction = null;
  return true;
}
