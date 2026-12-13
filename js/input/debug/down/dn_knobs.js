// → dn_knobs.md#file
// @role: THE KNOB PAGE STAGE — the only input path on face 2. Owns priority, owns no geometry

import { DEBUG_STATE }      from '../../../debug/de_state.js';
import { DebugRouter }      from '../../../debug/de_router.js';
import { KnobPage }         from '../../../debug/knob-master/km_page.js';
import { KnobPins }         from '../../../debug/knob-master/km_pin.js';
import { KnobInput }        from '../../../debug/knob-master/km_input.js';
import { LightTuningLayer } from '../../../ui/light_tuning_layer.js';

/* → dn_knobs.md#why
 * THE KNOB PAGE OWNS THE WHOLE SURFACE. It is a face, not a panel: nothing is
 * drawn beneath it, so nothing beneath it may be touched. This stage runs
 * FIRST in handleDown and ALWAYS returns true when the face is knobs — the
 * panel chain below it is looking at panels that are not visible, and letting
 * a press fall through to them means a tap on an empty part of the page
 * starts a marquee over an invisible panel surface.
 *
 * ═══ COORDINATES: ONE MULTIPLICATION, NOTHING ELSE ════════════════════════
 *
 * dr_draw._drawKnobSurface paints at IDENTITY, so the page's geometry is raw
 * canvas pixels. Pointer events are CSS pixels. The whole transform is × dpr.
 *
 * `_toPanel` must NOT be used here. It divides by viewZoom and subtracts the
 * pan offset, which are the panel surface's transform and have no meaning on a
 * face that does not use it — a zoomed panel view would silently offset every
 * hit on this page by a factor nobody could see in the drawing.
 *
 * ═══ PRIORITY, AND WHY IT IS THIS ORDER ═══════════════════════════════════
 *
 *   1  the tuning layer   it is drawn ON TOP, so it is touched first. A hit
 *                         test that disagrees with the paint order is a tile
 *                         you can see and cannot press.
 *   2  the pin column     a narrow strip inside a knob row. Checked before
 *                         the row so a pin tap is never also a selection.
 *   3  the knob row       handed to KnobInput, which decides tap vs long
 *                         press vs drag, and then to KnobSelect, which owns
 *                         what a tap MEANS. This file decides neither.
 *   4  the background     page scroll.
 *
 * ═══ SCROLL AND TILE DRAG CANNOT BE THE SAME GESTURE ══════════════════════
 *
 * The page scrolls vertically. A tuning tile edits on horizontal drag
 * (light_tuning_layer.md#drag). They share a finger and are separated by WHERE
 * THE PRESS LANDED, decided at down and never revisited — not by which
 * direction the finger moved first. Direction-based arbitration means a
 * diagonal drag resolves differently on each attempt, and the failure is a
 * live engine value changing when someone meant to scroll.
 */

const dpr = () => DEBUG_STATE.dpr || 1;

/* → dn_knobs.md#size
 * THE CANVAS IS THE ONE PRODUCER OF ITS OWN SIZE. DEBUG_STATE holds the dpr
 * and nothing else about geometry, and window.innerWidth × dpr is an
 * ARITHMETIC RECONSTRUCTION of a number the canvas already knows — it agrees
 * until the canvas is sized to anything but the full window, and then it is
 * wrong with no symptom except hits that miss near one edge. Ask the canvas.
 * The window fallback exists only for the frame before one is attached. */
function viewport() {
  const c = DebugRouter._canvas;
  if (c && c.width && c.height) return { w: c.width, h: c.height };
  const d = dpr();
  return typeof window !== 'undefined'
    ? { w: window.innerWidth * d, h: window.innerHeight * d }
    : { w: 0, h: 0 };
}

/** Pointer event -> canvas pixels. The whole coordinate story. */
function toCanvas(e) {
  const d = dpr();
  return { x: e.clientX * d, y: e.clientY * d };
}

/* → dn_knobs.md#header-slop
 * Matched to km_input.js's SLOP by intent, not by import: that constant is the
 * gesture recogniser's private threshold for a knob cell and coupling to it
 * would make one file's tuning silently retune another. Same number, own
 * reason — a thumb drifts several pixels with no intent to move. */
const HEADER_SLOP = 10;

export function knobsStage(io, e) {
  const { x, y } = toCanvas(e);
  const { w, h } = viewport();

  io._knobMode = null;
  io._knobY = y;
  io._knobScroll0 = KnobPage.scroll;

  // 1 — the layer, because it is on top
  const tile = LightTuningLayer.hit(x, y, w, h);
  if (tile) {
    LightTuningLayer.dragStart(tile);
    io._knobMode = 'tile';
    io._knobX = x;
    e.preventDefault?.();
    return true;
  }

  // 2 — THE MASTER DIAL, which sits INSIDE the header band and is therefore
  // asked BEFORE it. Asked after, every grab of the dial would also register as
  // a tap on the title and collapse the strip under the finger turning it.
  const master = KnobPage.hitMaster(x, y);
  if (master) {
    io._knobMode   = 'master';
    io._knobMaster = master;
    io._knobDrag   = false;
    KnobPage.hideDesc();
    e.preventDefault?.();
    return true;
  }

  // 2 — a strip header, because a header sits ON TOP of nothing and under
  // nothing, and it must be asked before the cells or a tap that lands in the
  // header band falls through to whichever cell happens to share the row.
  //
  // ASKED AS ITS OWN QUESTION. KnobPage.hit() answers about knobs and its
  // callers below assume a key; folding headers into that return would have
  // walked a null key into KnobInput.down().
  // 3 — the header band itself.
  const panel = KnobPage.hitHeader(x, y);
  if (panel) {
    /* → dn_knobs.md#header
     * RECORDED HERE, ACTED ON AT RELEASE. Toggling on DOWN meant every scroll
     * that happened to begin on a header collapsed that strip under the thumb
     * and yanked the content the person was reaching for. A header is 40px of
     * full-width band in a list that is mostly scrolled, so it is the most
     * likely place on the page for a scroll to start. */
    io._knobMode  = 'header';
    io._knobPanel = panel;
    io._knobDrag  = false;
    KnobPage.hideDesc();
    e.preventDefault?.();
    return true;
  }

  // 4 and 5 — a knob cell, and the pin inside it
  const hit = KnobPage.hit(x, y);
  if (hit) {
    if (hit.onPin) {
      KnobPins.toggle(hit.key);
      io._knobMode = 'pin';
      e.preventDefault?.();
      return true;
    }
    KnobInput.down(hit.key, x, y);
    io._knobMode = 'row';
    e.preventDefault?.();
    return true;
  }

  // 4 — background
  io._knobMode = 'scroll';
  e.preventDefault?.();
  return true;
}

export function knobsMove(io, e) {
  if (!io._knobMode) return false;
  const { x, y } = toCanvas(e);

  if (io._knobMode === 'tile') {
    LightTuningLayer.dragMove(x - io._knobX);
    return true;
  }
  if (io._knobMode === 'row') {
    /* KnobInput decides whether this is past slop. Once it is a drag it can
     * never become a tap, and the long-press timer is already cancelled. */
    KnobInput.move(x, y);
    /* A row press that turned into a vertical drag scrolls the page — the row
     * has no horizontal control of its own, so the gesture is unclaimed and
     * scrolling is the useful thing to do with it. */
    if (KnobInput.dragging) {
      KnobPage.setScroll(io._knobScroll0 - (y - io._knobY), viewport().h);
      KnobPage.hideDesc();
    }
    return true;
  }
  if (io._knobMode === 'master') {
    /* Once it is a drag it can never become a tap — the same one-way rule the
     * gesture recogniser applies to a cell. Below slop nothing moves, so a
     * clean tap can still mean "back to unity". */
    if (Math.abs(y - io._knobY) > HEADER_SLOP) io._knobDrag = true;
    if (io._knobDrag) { KnobPage.masterDrag(io._knobMaster, y - io._knobY); io._knobY = y; }
    return true;
  }
  if (io._knobMode === 'header') {
    /* Past slop it is a scroll and it can never become a tap again — the same
     * one-way rule km_input.js applies to a knob cell, applied here by hand
     * because a header does not go through the gesture recogniser. */
    if (Math.abs(y - io._knobY) > HEADER_SLOP) io._knobDrag = true;
    if (io._knobDrag) KnobPage.setScroll(io._knobScroll0 - (y - io._knobY), viewport().h);
    return true;
  }
  if (io._knobMode === 'scroll') {
    KnobPage.setScroll(io._knobScroll0 - (y - io._knobY), viewport().h);
    return true;
  }
  return true;
}

export function knobsUp(io) {
  if (!io._knobMode) return false;
  if (io._knobMode === 'tile') LightTuningLayer.dragEnd();
  if (io._knobMode === 'row')  KnobInput.up();     // fires onTap, or swallows a long press
  if (io._knobMode === 'master' && !io._knobDrag) KnobPage.masterReset(io._knobMaster);
  if (io._knobMode === 'header' && !io._knobDrag) {
    KnobPage.toggle(io._knobPanel, viewport().h);
  }
  /* → dn_knobs.md#desc
   * The description is dismissed by LIFTING, always, whatever the press did.
   * It appears under a held thumb (km_input.md#why) and the only gesture a
   * person has left while holding is to stop holding. */
  KnobPage.hideDesc();
  /* A stale _knobPanel outlives its gesture and the next header release toggles
   * the PREVIOUS strip. Cleared with the mode, not separately. */
  io._knobMode = null; io._knobPanel = null; io._knobMaster = null; io._knobDrag = false;
  return true;
}

/** Window blur, face change, anything that steals the finger mid-gesture. */
export function knobsCancel(io) {
  LightTuningLayer.dragEnd();
  KnobInput.cancel();
  KnobPage.hideDesc();
  if (io) { io._knobMode = null; io._knobPanel = null; io._knobMaster = null; io._knobDrag = false; }
}
