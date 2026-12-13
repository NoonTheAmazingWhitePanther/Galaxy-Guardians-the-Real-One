// → fp_state.md#file
// @role: THE PIANO STATE — one mutable record every part reads and writes, because an ES module binding cannot be reassigned from the file that imported it

import { WIN_MIN_W, WIN_MIN_H, KEY_CAP } from './fp_const.js';
import { guiBand } from '../../ui/maps/gui-editor/ge_band.js';

export const PS = {
  open:        false,
  tab:         'fps',
  rects:       [],
  rectSig:     null,
  controls:    null,
  screenHz:    60,
  simFps:      0,
  subDiv:      1,
  fillDrag:    null,
  mode:        'fixed',
  slotOffsets: [0],
  slotCount:   60,
  pattern:     new Uint8Array(KEY_CAP),
  patternRev:  0,
  allOn:       false,
  lastMaskRev: -1,
  lastScreenHz: 60,
  painting:    false,
  paintValue:  1,
  lastPaintX:  0,
  lastPaintY:  0,
  docScrollY:  0,
  win:         null,
  winReady:    false,
  scrollDrag:  null,
  sliderDrag:  null,
  alphaDrag:   null,
  pendingAction: null,
};

export function invalidate() {
  PS.rectSig  = null;
  PS.controls = null;
}

let _vp = null;

export function viewportChanged() { _vp = null; }

function bottomLimit(h) {
  try {
    const ui = document.getElementById('ui');
    const r  = ui && ui.getBoundingClientRect();
    if (r && Number.isFinite(r.top) && r.top > 0) return Math.max(160, r.top - 12);
  } catch (_) {}
  return Math.max(160, h - 16);
}

export function viewport() {
  if (_vp) return _vp;
  const hasWin = typeof window !== 'undefined';
  const w = Math.max(WIN_MIN_W, (hasWin && Number(window.innerWidth))  || 360);
  const h = Math.max(WIN_MIN_H, (hasWin && Number(window.innerHeight)) || 640);
  _vp = { w, h, bottom: bottomLimit(h) };
  return _vp;
}

// → fp_state.md#gui-gap
// FOUR PIXELS OF AIR ON EACH SIDE, AND THE EDGE IS ASKED FOR, NOT ASSUMED. The
// pad grid's geometry moves with --pad-size, --grid-gap, --grid-cols and the
// orientation, so a hardcoded inset is correct at one width and overlapping at
// the next.
export const GUI_GAP = 4;

// → fp_state.md#inside-not-beside
// THE PIANO SITS INSIDE THE PAD GRID, NOT NEXT TO IT. There is no next to it:
// mn_viewport computes --grid-cols as floor((vw - 2*safe + gap) / pitch), which
// is as many columns as the full width holds, and the editor then adds one MORE
// track to the left of that. Measured across every common viewport from 360 to
// 1280, the space left over beside the band is between -6 and -50 pixels. It is
// never positive, at any width, in either orientation — so a window fitted
// BESIDE the grid could only ever fall back to a fraction of the screen.
//
// So the span runs from the inner edge of the leftmost pad column to the inner
// edge of the rightmost one. The two outer columns stay reachable, everything
// between them is the piano, and at 360px that is 248px of window where the old
// 0.75 fraction gave 270px sitting on top of the pads.
export function freeSpan() {
  const v = viewport();
  let band = null;
  try { band = guiBand(); } catch (_) {}
  const fallback = () => {
    const fb = Math.max(WIN_MIN_W, Math.min(v.w - 12, v.w * 0.75));
    return { left: Math.max(6, (v.w - fb) * 0.5), w: fb, fitted: false };
  };
  if (!band || !Number.isFinite(band.left) || !Number.isFinite(band.cell)) return fallback();

  const left  = band.left + band.cell + GUI_GAP;
  const right = (band.vw - band.safe - band.cell) - GUI_GAP;
  const w = right - left;
  // A viewport too narrow to hold two pad columns and a usable window between
  // them gets the old behaviour rather than a negative width. Nothing on this
  // project's device list is that narrow; the guard is here because the grid
  // is recomputed on every resize and a rotation mid-drag can produce anything.
  if (!(w >= WIN_MIN_W) || left < 0) return fallback();
  return { left, w, fitted: true };
}

export function resetWindow() {
  const v = viewport();
  const usableH = Math.max(WIN_MIN_H, v.bottom);
  // → fp_state.md#resetwindow
  // THE PIANO FILLS THE GRID'S INTERIOR. It used to take 75% of the viewport
  // and centre on the whole width, which put it underneath the pad columns on
  // both sides. Now the horizontal is the interior span exactly; only the
  // vertical is still centred, because nothing owns the top and bottom yet.
  const span = freeSpan();
  const h = Math.max(WIN_MIN_H, Math.min(usableH - 12, v.h * 0.80));
  PS.win = {
    x: Math.max(6, span.left),
    y: Math.max(6, (usableH - h) * 0.5),
    w: span.w, h,
  };
  PS.winReady = true;
}

export function ensureWindow() {
  if (!PS.winReady || !PS.win) resetWindow();
  return PS.win;
}
