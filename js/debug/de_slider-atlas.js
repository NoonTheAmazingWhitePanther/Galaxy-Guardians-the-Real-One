// @role: BAKE ONCE, PASTE EVERYWHERE — two atlases baked at boot at real device density. No live slider draws its geometry again; the DOM rows' rAF width writes were a reflow storm worth ~15fps
import { DEBUG_STATE } from './de_state.js';
import { ManualOverrides } from '../core/co_governor.js';
import { AtlasLedger } from '../core/co_atlas-ledger.js';
import { accent } from './de_ink.js';

// → de_slider-atlas.md#frames

const FRAMES = 120;

// → de_slider-atlas.md#h
const H = { LINE_H: 6, KNOB_W: 22, KNOB_H: 18, TRACK: 300 };
const V = { LINE_W: 6, KNOB_W: 30, KNOB_H: 16, TRACK: 300 };  // → de_slider-atlas.md#v
// → de_slider-atlas.md#rot
const ROT = { D: 40, START: -Math.PI / 2, SWEEP: Math.PI * 1.5 };

function _clampScale(k) {
  return Math.max(0.25, Math.min(3, Number.isFinite(k) ? k : 1));
}
function _sliderScale() {
  // → de_slider-atlas.md#sliderscale
  return _clampScale(ManualOverrides.get ? ManualOverrides.get('sliderAtlasScale', 1) : 1);
}
function _knobScale() {
  // → de_slider-atlas.md#knobscale
  return _clampScale(ManualOverrides.get ? ManualOverrides.get('knobAtlasScale', 1) : 1);
}
function _baseDpr() {
  return DEBUG_STATE.dpr || (typeof window !== 'undefined' && window.devicePixelRatio) || 1;
}
// → de_slider-atlas.md#dprslider
function _dprSlider() { return _baseDpr() * _sliderScale(); }
function _dprKnob() { return _baseDpr() * _knobScale(); }

function _mkCanvas(w, h) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return c;
}

// → de_slider-atlas.md#rr
function _rr(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

// → de_slider-atlas.md#bakehorizontal
function _bakeHorizontal() {
  const dpr = _dprSlider();
  const W = H.TRACK, lineH = H.LINE_H, kH = H.KNOB_H, kW = H.KNOB_W;
  const atlasH = lineH + FRAMES * kH;
  const cv = _mkCanvas(W * dpr, atlasH * dpr);
  if (!cv) return null;
  const ctx = cv.getContext('2d');
  ctx.scale(dpr, dpr);

  const cy = lineH / 2;
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  _rr(ctx, 0, cy - 2, W, 4, 2); ctx.fill();
  ctx.fillStyle = accent(0.25);
  _rr(ctx, 0, cy - 1, W, 2, 1); ctx.fill();

  const half = kW / 2;
  const usable = W - kW;
  for (let i = 0; i < FRAMES; i++) {
    const f = i / (FRAMES - 1);
    const cx = half + f * usable;                // → de_slider-atlas.md#cx
    const top = lineH + i * kH;                  // → de_slider-atlas.md#top
    const ky = top + kH / 2;
    ctx.fillStyle = accent(0.30);
    _rr(ctx, 0, ky - 2, cx, 4, 2); ctx.fill();
    ctx.fillStyle = 'rgba(240,245,255,0.92)';
    _rr(ctx, cx - half, ky - kH / 2 + 2, kW, kH - 4, (kH - 4) / 2); ctx.fill();
    ctx.strokeStyle = accent(0.85);
    ctx.lineWidth = 1.25;
    _rr(ctx, cx - half, ky - kH / 2 + 2, kW, kH - 4, (kH - 4) / 2); ctx.stroke();
  }

  SliderAtlas._atlasBytes += cv.width * cv.height * 4;
  AtlasLedger.declare('sliderAtlas', SliderAtlas._atlasBytes, { dpr });
  return {
    canvas: cv, dpr, FRAMES,
    TRACK: W, LINE_H: lineH, KNOB_H: kH, KNOB_W: kW,
    atlasH,
    url: cv.toDataURL ? cv.toDataURL('image/png') : null,
    lineOffsetY: 0,
    frameOffsetY(i) { return lineH + i * kH; },
    frameIndex(f) { return Math.max(0, Math.min(FRAMES - 1, Math.round(f * (FRAMES - 1)))); },
  };
}

// → de_slider-atlas.md#bakevertical
function _bakeVertical() {
  const dpr = _dprSlider();
  const Ht = V.TRACK, lineW = V.LINE_W, kH = V.KNOB_H, kW = V.KNOB_W;
  const atlasW = lineW + FRAMES * kW;
  const cv = _mkCanvas(atlasW * dpr, Ht * dpr);
  if (!cv) return null;
  const ctx = cv.getContext('2d');
  ctx.scale(dpr, dpr);

  const cx0 = lineW / 2;
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  _rr(ctx, cx0 - 2, 0, 4, Ht, 2); ctx.fill();
  ctx.fillStyle = accent(0.25);
  _rr(ctx, cx0 - 1, 0, 2, Ht, 1); ctx.fill();

  const half = kH / 2;
  const usable = Ht - kH;
  for (let i = 0; i < FRAMES; i++) {
    const f = i / (FRAMES - 1);                  // → de_slider-atlas.md#f
    const cyk = Ht - (half + f * usable);        // → de_slider-atlas.md#cyk
    const left = lineW + i * kW;                 // → de_slider-atlas.md#left
    const kx = left + kW / 2;
    ctx.fillStyle = accent(0.28);
    _rr(ctx, kx - 2, cyk, 4, Ht - cyk, 2); ctx.fill();
    ctx.fillStyle = 'rgba(240,245,255,0.92)';
    _rr(ctx, kx - kW / 2 + 3, cyk - kH / 2, kW - 6, kH, (kH) / 2); ctx.fill();
    ctx.strokeStyle = accent(0.85);
    ctx.lineWidth = 1.25;
    _rr(ctx, kx - kW / 2 + 3, cyk - kH / 2, kW - 6, kH, (kH) / 2); ctx.stroke();
  }

  return {
    canvas: cv, dpr, FRAMES,
    TRACK: Ht, LINE_W: lineW, KNOB_W: kW, KNOB_H: kH,
    atlasW,
    lineSrc() { return { sx: 0, sy: 0, sw: lineW * dpr, sh: Ht * dpr }; },
    frameSrc(i) { return { sx: (lineW + i * kW) * dpr, sy: 0, sw: kW * dpr, sh: Ht * dpr }; },
    frameIndex(f) { return Math.max(0, Math.min(FRAMES - 1, Math.round(f * (FRAMES - 1)))); },
  };
}

// → de_slider-atlas.md#bakerotary
function _bakeRotary() {
  const dpr = _dprKnob();
  const D = ROT.D;
  const atlasW = FRAMES * D;
  const cv = _mkCanvas(atlasW * dpr, D * dpr);
  if (!cv) return null;
  const ctx = cv.getContext('2d');
  ctx.scale(dpr, dpr);

  const r = D / 2;
  const face = r * 0.82;       // → de_slider-atlas.md#face
  const indLen = r * 0.7;      // → de_slider-atlas.md#indlen
  for (let i = 0; i < FRAMES; i++) {
    const f = i / (FRAMES - 1);
    const cx = i * D + r, cy = r;
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.beginPath(); ctx.arc(cx, cy, face, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.20)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx, cy, face, 0, Math.PI * 2); ctx.stroke();
    const a = ROT.START + f * ROT.SWEEP;
    ctx.strokeStyle = 'rgba(240,245,255,0.90)';
    ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * indLen, cy + Math.sin(a) * indLen);
    ctx.stroke();
    ctx.fillStyle = accent(0.55);
    ctx.beginPath(); ctx.arc(cx, cy, Math.max(1.5, r * 0.10), 0, Math.PI * 2); ctx.fill();
  }

  return {
    canvas: cv, dpr, FRAMES, D,
    atlasW,
    frameSrc(i) { return { sx: i * D * dpr, sy: 0, sw: D * dpr, sh: D * dpr }; },
    frameIndex(f) { return Math.max(0, Math.min(FRAMES - 1, Math.round(f * (FRAMES - 1)))); },
  };
}

export const SliderAtlas = {
  _atlasBytes: 0,
  _h: null,
  _v: null,
  _r: null,
  _bakedSliderDpr: 0,
  _bakedKnobDpr: 0,
  version: 0,    // → de_slider-atlas.md#slideratlas

  ensure() {
    const sDpr = _dprSlider(), kDpr = _dprKnob();
    let changed = false;
    if (!this._h || !this._v || this._bakedSliderDpr !== sDpr) {
      this._h = _bakeHorizontal();
      this._v = _bakeVertical();
      this._bakedSliderDpr = sDpr;
      changed = true;
    }
    if (!this._r || this._bakedKnobDpr !== kDpr) {
      this._r = _bakeRotary();
      this._bakedKnobDpr = kDpr;
      changed = true;
    }
    if (changed) this.version++;
  },

  horizontal() { this.ensure(); return this._h; },
  vertical() { this.ensure(); return this._v; },
  rotary() { this.ensure(); return this._r; },

  FRAMES,
};

if (typeof window !== 'undefined') window._SliderAtlas = SliderAtlas;

export default SliderAtlas;
