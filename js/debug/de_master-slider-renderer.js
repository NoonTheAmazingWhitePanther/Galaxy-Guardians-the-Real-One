// @role: draws the master slider, and exposes its hit-box so DebugRouter can null it the instant the slider is not allowed — without importing this module, which would close a cycle
import { DEBUG_STATE } from './de_state.js';
import { MasterGovernor } from '../core/governors/go_master-governor.js';
import { SliderAtlas } from './de_slider-atlas.js';

// → de_master-slider-renderer.md#thumb-h
const THUMB_H = 16;
const FALLBACK_GAP = 6;
// → de_master-slider-renderer.md#fan-clearance-fallback
const FAN_CLEARANCE_FALLBACK = 16;

// → de_master-slider-renderer.md#rrpath
function _rrPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export const MasterSliderRenderer = {
  _bounds: null,
  _dragging: false,
  _dragStartY: 0,

  // → de_master-slider-renderer.md#mastersliderrenderer
  isActive() {
    const R = (typeof window !== 'undefined') ? window._DebugRouter : null;
    if (!R) return false;
    if (R.masterEnabled) {
      // → de_master-slider-renderer.md#isactive
      return !R._consoleMode;
    }
    let pinned = 0;
    const ps = R.panels || [];
    for (let i = 0; i < ps.length; i++) if (ps[i].pinned) pinned++;
    return pinned >= 2;
  },

  computeBounds() {
    if (typeof document === 'undefined') return this._bounds;

    const paintingBtn  = document.getElementById('painting-btn');
    const selectionBtn = document.getElementById('selection-btn');
    const debugBtn     = document.getElementById('debug-btn');
    if (!paintingBtn) return this._bounds;

    const paintingRect = paintingBtn.getBoundingClientRect();

    // → de_master-slider-renderer.md#computebounds
    let gap = FALLBACK_GAP;
    if (debugBtn && selectionBtn) {
      const debugRect = debugBtn.getBoundingClientRect();
      const selRect = selectionBtn.getBoundingClientRect();
      const measured = selRect.top - debugRect.bottom;
      if (measured > 0) gap = measured;
    }

    const x = paintingRect.left;
    const w = paintingRect.width;
    const fanBottom = window._CanvasSatellites?.familyBottom?.('paint');
    const clearance = (fanBottom != null)
      ? Math.max(0, fanBottom - paintingRect.bottom)
      : FAN_CLEARANCE_FALLBACK;
    const y = paintingRect.bottom + clearance + gap;

    let bottomLimit = window.innerHeight - gap;
    const uiBar = document.getElementById('ui');
    if (uiBar) {
      const uiRect = uiBar.getBoundingClientRect();
      if (uiRect.top > 0) bottomLimit = uiRect.top - gap;
    }

    const h = Math.max(40, bottomLimit - y);

    this._bounds = { x, y, w, h };
    return this._bounds;
  },

  render(mainCtx, panels) {
    // → de_master-slider-renderer.md#render
    if (!this.isActive()) { this._bounds = null; return; }

    const bounds = this.computeBounds();
    if (!bounds || bounds.h <= 0) { this._bounds = null; return; }

    const s = DEBUG_STATE.style;
    const value = MasterGovernor.value;    // → de_master-slider-renderer.md#value

    mainCtx.save();

    const atlas = SliderAtlas.vertical();
    const f = Math.max(0, Math.min(1, value / 2.0));    // → de_master-slider-renderer.md#f

    mainCtx.fillStyle = 'rgba(255,255,255,0.08)';
    _rrPath(mainCtx, bounds.x, bounds.y, bounds.w, bounds.h, 4);
    mainCtx.fill();
    const goldenActive = !(window._DebugRouter && window._DebugRouter.masterEnabled);
    const borderGold   = goldenActive ? 'rgba(255,200,80,0.9)' : 'rgba(255,255,255,0.25)';
    mainCtx.strokeStyle = borderGold;
    mainCtx.lineWidth = 1.5;
    mainCtx.stroke();

    if (atlas && atlas.canvas) {
      const cxTrack = bounds.x + bounds.w / 2;
      const lsrc = atlas.lineSrc();
      mainCtx.drawImage(atlas.canvas, lsrc.sx, lsrc.sy, lsrc.sw, lsrc.sh,
                        cxTrack - atlas.LINE_W / 2, bounds.y, atlas.LINE_W, bounds.h);
      const i = atlas.frameIndex(f);
      const ksrc = atlas.frameSrc(i);
      const knobH = atlas.KNOB_H;
      const thumbY = bounds.y + bounds.h - f * bounds.h;
      mainCtx.drawImage(atlas.canvas, ksrc.sx, ksrc.sy, ksrc.sw, ksrc.sh,
                        bounds.x + 2, thumbY - knobH / 2, bounds.w - 4, knobH);
      mainCtx.fillStyle = 'rgba(240,245,255,0.95)';
      mainCtx.font = `bold 10px ${s.font}`;
      mainCtx.textAlign = 'center';
      mainCtx.textBaseline = 'middle';
      mainCtx.fillText(MasterGovernor.label, cxTrack, thumbY);
    }

    mainCtx.strokeStyle = 'rgba(255,255,255,0.2)';
    mainCtx.lineWidth = 1;
    const ticks = [0.0, 0.5, 1.0, 1.5, 2.0];
    for (const tick of ticks) {
      const tickY = bounds.y + bounds.h - (tick / 2.0) * bounds.h;
      mainCtx.beginPath();
      mainCtx.moveTo(bounds.x, tickY);
      mainCtx.lineTo(bounds.x + 4, tickY);
      mainCtx.stroke();
      mainCtx.fillStyle = 'rgba(240,245,255,0.4)';
      mainCtx.font = `8px ${s.font}`;
      mainCtx.textAlign = 'right';
      mainCtx.textBaseline = 'middle';
      mainCtx.fillText(tick.toFixed(1), bounds.x - 2, tickY);
    }

    mainCtx.save();
    mainCtx.translate(bounds.x + bounds.w / 2, bounds.y + 18);
    mainCtx.rotate(-Math.PI / 2);
    mainCtx.fillStyle = 'rgba(240,245,255,0.5)';
    mainCtx.font = `bold 8px ${s.font}`;
    mainCtx.textAlign = 'center';
    mainCtx.textBaseline = 'middle';
    mainCtx.fillText('MASTER', 0, 0);
    mainCtx.restore();

    mainCtx.restore();
  },

  hitTest(x, y) {
    if (!this._bounds) return null;
    const { x: bx, y: by, w: bw, h: bh } = this._bounds;
    if (x >= bx && x <= bx + bw && y >= by && y <= by + bh) {
      const frac = 1.0 - (y - by) / bh;
      const value = Math.max(0, Math.min(2.0, frac * 2.0));
      return { hit: true, value };
    }
    return null;
  },

  handlePointerDown(x, y) {
    const hit = this.hitTest(x, y);
    if (!hit) return false;
    this._dragging = true;
    this._dragStartY = y;
    MasterGovernor.setValue(hit.value);
    return true;
  },

  handlePointerMove(x, y) {
    if (!this._dragging || !this._bounds) return false;
    const { y: by, h: bh } = this._bounds;
    const frac = 1.0 - (y - by) / bh;
    const value = Math.max(0, Math.min(2.0, frac * 2.0));
    MasterGovernor.setValue(value);
    return true;
  },

  handlePointerUp(x, y) {
    if (!this._dragging) return false;
    this._dragging = false;
    const dragDist = Math.abs(y - this._dragStartY);
    if (dragDist < 5) {
      MasterGovernor.reset();
    }
    return true;
  },

  get isDragging() {
    return this._dragging;
  }
};

// → de_master-slider-renderer.md#file
if (typeof window !== 'undefined') window._MasterSlider = MasterSliderRenderer;

export default MasterSliderRenderer;