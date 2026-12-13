// → ui_selection-focus.md#file
// @role: SELECTION FOCUS — the blur mask. It replaced a magnifier welded to hard screen centre, which under the default camera looked stuck to the Sun and was the second un-aimable box on screen during a selection
import { SelectionTool }  from '../input/in_selection-tool.js';
import { CameraModule }   from '../camera/ca_camera.js';
import { DEBUG_STATE }    from '../debug/de_state.js';
import { ManualOverrides } from '../core/co_governor.js';

const MASK_SCALE = 4;      // → ui_selection-focus.md#mask-scale
const BLUR_SCALE = 8;      // → ui_selection-focus.md#blur-scale
const HOLE_MUL   = 2.6;    // → ui_selection-focus.md#hole-mul
const HOLE_MIN   = 34;     // → ui_selection-focus.md#hole-min
const HOLE_CORE  = 0.45;   // → ui_selection-focus.md#hole-core

function _clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }

export const SelectionFocus = {
  _mask: null, _maskCtx: null,
  _blur: null, _blurCtx: null,
  _lastHoles: 0,

  init() {
    if (typeof document === 'undefined') return;
    const m = document.createElement('canvas');
    this._mask = m; this._maskCtx = m.getContext('2d');
    const b = document.createElement('canvas');
    this._blur = b; this._blurCtx = b.getContext('2d');
  },

  // → ui_selection-focus.md#selectionfocus
  get mode() {
    return _clamp(Math.round(ManualOverrides.selectionFocus?.value ?? 1), 0, 2);
  },

  render(ctx) {
    const mode = this.mode;
    this._lastHoles = 0;
    if (mode <= 0) return;
    if (!this._maskCtx || !SelectionTool.enabled) return;

    const caps = SelectionTool.captured;
    if (!caps || caps.length === 0) return;

    const W = ctx.canvas.width, H = ctx.canvas.height;
    if (W < 4 || H < 4) return;

    // → ui_selection-focus.md#render
    const dpr  = (CameraModule.width > 0)
      ? (W / CameraModule.width)
      : (DEBUG_STATE.dpr || 1);
    const zoom = CameraModule.cam?.zoom || 1;

    const holes = [];
    for (const b of caps) {
      if (!b || b.dead) continue;
      const p = CameraModule.worldToScreen(b.cx, b.cy);
      const x = p.x * dpr, y = p.y * dpr;
      const rb = Math.max(0, (b.radius || 0) * zoom * dpr);
      const r  = Math.max(HOLE_MIN * dpr, rb * HOLE_MUL);
      if (x + r < 0 || y + r < 0 || x - r > W || y - r > H) continue;
      holes.push({ x, y, r });
    }
    if (holes.length === 0) return;
    this._lastHoles = holes.length;

    const mw = Math.max(2, Math.round(W / MASK_SCALE));
    const mh = Math.max(2, Math.round(H / MASK_SCALE));
    const mctx = this._maskCtx;
    if (this._mask.width !== mw || this._mask.height !== mh) {
      this._mask.width = mw; this._mask.height = mh;
    }
    const s = 1 / MASK_SCALE;

    mctx.setTransform(1, 0, 0, 1, 0, 0);
    mctx.globalCompositeOperation = 'source-over';
    mctx.globalAlpha = 1;
    mctx.clearRect(0, 0, mw, mh);
    mctx.fillStyle = SelectionTool.sunIncluded ? 'rgb(20,14,5)' : 'rgb(5,8,14)';
    mctx.fillRect(0, 0, mw, mh);

    mctx.globalCompositeOperation = 'destination-out';
    for (const h of holes) {
      const hx = h.x * s, hy = h.y * s, hr = Math.max(1, h.r * s);
      const g = mctx.createRadialGradient(hx, hy, 0, hx, hy, hr);
      g.addColorStop(0,         'rgba(0,0,0,1)');
      g.addColorStop(HOLE_CORE, 'rgba(0,0,0,1)');
      g.addColorStop(1,         'rgba(0,0,0,0)');
      mctx.fillStyle = g;
      mctx.beginPath();
      mctx.arc(hx, hy, hr, 0, Math.PI * 2);
      mctx.fill();
    }
    mctx.globalCompositeOperation = 'source-over';

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'low';

    if (mode >= 2 && this._blurCtx) {
      const bw = Math.max(2, Math.round(W / BLUR_SCALE));
      const bh = Math.max(2, Math.round(H / BLUR_SCALE));
      const bctx = this._blurCtx;
      if (this._blur.width !== bw || this._blur.height !== bh) {
        this._blur.width = bw; this._blur.height = bh;
      }
      try {
        bctx.setTransform(1, 0, 0, 1, 0, 0);
        bctx.globalCompositeOperation = 'source-over';
        bctx.globalAlpha = 1;
        bctx.clearRect(0, 0, bw, bh);
        bctx.imageSmoothingEnabled = true;
        bctx.drawImage(ctx.canvas, 0, 0, W, H, 0, 0, bw, bh);
        bctx.globalCompositeOperation = 'destination-in';
        bctx.drawImage(this._mask, 0, 0, mw, mh, 0, 0, bw, bh);
        bctx.globalCompositeOperation = 'source-over';
        ctx.drawImage(this._blur, 0, 0, bw, bh, 0, 0, W, H);
      } catch (_) {  }
    }

    const dim = _clamp(ManualOverrides.selectionFocusDim?.value ?? 0.55, 0, 0.95);
    if (dim > 0) {
      ctx.globalAlpha = dim;
      ctx.drawImage(this._mask, 0, 0, mw, mh, 0, 0, W, H);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  },

  get debugInfo() {
    return {
      mode:  this.mode,
      holes: this._lastHoles,
      dim:   ManualOverrides.selectionFocusDim?.value ?? 0.55,
      mask:  this._mask ? `${this._mask.width}×${this._mask.height}` : 'unbuilt',
      blur:  this._blur ? `${this._blur.width}×${this._blur.height}` : 'unbuilt'
    };
  }
};

if (typeof window !== 'undefined') window._SelectionFocus = SelectionFocus;

export default SelectionFocus;
