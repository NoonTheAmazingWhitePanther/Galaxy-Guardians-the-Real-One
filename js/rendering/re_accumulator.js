// → re_accumulator.md#file
// @role: THE RING — N offscreen canvases, oldest becomes the new stage under a power-curve fade. No clears anywhere, so pops are impossible and a stamp cannot outlive trailDepth. Memory fixed at init

import { CONFIG } from '../config/cf_config-index.js';
import { AtlasLedger } from '../core/co_atlas-ledger.js';

// → re_accumulator.md#min-layer-alpha
const MIN_LAYER_ALPHA = 0.02;

// → re_accumulator.md#feedback-floor
const FEEDBACK_FLOOR = 0.02;

const _make = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return { canvas: c, ctx: c.getContext('2d', { alpha: false }) };
};

export const Accumulator = {
  trailDepth: 8,     // → re_accumulator.md#accumulator
  fadeAlpha:  0.55,

  mode: 'FEEDBACK',

  _bufs:  [],
  _head:  0,
  _count: 0,
  _ready: false,
  _w: 0, _h: 0,
  _dpr: 1,

  _bufCount() {
    return this.mode === 'FEEDBACK' ? 2 : this.trailDepth;
  },

  _decay() {
    const effDepth = Math.max(1, this.trailDepth * (1 - this.fadeAlpha) * 2);
    const d = Math.pow(FEEDBACK_FLOOR, 1 / effDepth);
    return Math.max(0.05, Math.min(0.97, d));
  },

  init(w, h, dpr) {
    this._w = w; this._h = h;
    if (dpr !== undefined) this._dpr = Math.max(0.1, Number(dpr) || 1);
    const d = this._dpr;
    this._bufs = [];
    const n = this._bufCount();
    for (let i = 0; i < n; i++) {
      const buf = _make(Math.max(1, Math.ceil(this._w * d)), Math.max(1, Math.ceil(this._h * d)));
      this._bg(buf.ctx);
      this._bufs.push(buf);
    }
    this._head  = 0;
    this._count = 0;
    this._ready = true;
    // The largest single claim in the engine and the one no cap ever named:
    // full-screen buffers at device density, allocated before any atlas asks.
    AtlasLedger.declare('accumulator', this._ringBytes,
      { mode: this.mode, buffers: this._bufs.length });
  },

  resize(w, h, dpr) {
    if (!this._ready) return this.init(w, h, dpr);
    this._w = w; this._h = h;
    if (dpr !== undefined) this._dpr = Math.max(0.1, Number(dpr) || 1);
    const d = this._dpr;
    for (const buf of this._bufs) {
      buf.canvas.width  = Math.max(1, Math.ceil(this._w * d));
      buf.canvas.height = Math.max(1, Math.ceil(this._h * d));
      this._bg(buf.ctx);
    }
    this._count = 0;
  },

  _bg(ctx) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = CONFIG.render.BACKGROUND_COLOR;
    // → re_accumulator.md#bg
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  },

  get stageCtx()    { return this._bufs[this._head]?.ctx ?? null; },
  get stageCanvas() { return this._bufs[this._head]?.canvas ?? null; },

  _bgRgb: null,
  _czSprite: null,
  _czKey: '',
  _cleanZoneSprite(color) {
    if (this._czSprite && this._czKey === color) return this._czSprite;
    if (typeof document === 'undefined') return null;
    const PX = 128, c = PX / 2;
    const cv = document.createElement('canvas');
    cv.width = cv.height = PX;
    const g = cv.getContext('2d');
    const { r: br, g: bg2, b: bb } = this._bgRgbFor(color);
    const grad = g.createRadialGradient(c, c, 0, c, c, c);
    grad.addColorStop(0,    `rgba(${br},${bg2},${bb},1)`);
    grad.addColorStop(0.55, `rgba(${br},${bg2},${bb},1)`);
    grad.addColorStop(1,    `rgba(${br},${bg2},${bb},0)`);
    g.fillStyle = grad;
    g.fillRect(0, 0, PX, PX);
    this._czSprite = cv;
    this._czKey = color;
    return cv;
  },
  _bgRgbFor(color) {
    if (this._bgRgb && this._bgRgb.src === color) return this._bgRgb;
    let r = 0, g = 0, b = 0;
    const m6 = /^#([0-9a-f]{6})$/i.exec(color);
    const m3 = /^#([0-9a-f]{3})$/i.exec(color);
    if (m6) { const v = parseInt(m6[1], 16); r = v >> 16 & 255; g = v >> 8 & 255; b = v & 255; }
    else if (m3) { const v = m3[1]; r = parseInt(v[0] + v[0], 16); g = parseInt(v[1] + v[1], 16); b = parseInt(v[2] + v[2], 16); }
    this._bgRgb = { src: color, r, g, b };
    return this._bgRgb;
  },

  // → re_accumulator.md#paintregion
  // ONE REGION'S WORTH OF ACCUMULATE: the clip, the background, and the trail
  // composited at THAT region's age. Split out of beginFrame the moment a beat
  // could repaint more than one, because the alpha is per region and a shared
  // one would fade a fresh region as hard as a starved one.
  _paintRegion(ctx, region, ticksThisFrame, cam, n) {
    const d = this._dpr;
    const clipped = !!(region && region.w > 0 && region.h > 0);
    if (clipped) {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.beginPath();
      ctx.rect(region.x * d, region.y * d, region.w * d, region.h * d);
      ctx.clip();
    }

    // → re_accumulator.md#beginframe
    this._bg(ctx);

    const avail  = Math.min(this._count, n - 1);
    // → re_accumulator.md#regionage
    // THE TRAIL'S CLOCK TICKS PER PRESENTATION, NOT PER BEAT. A region is
    // repainted once every beatsPerPicture beats, so its previous picture is
    // that old and not one beat old. Decaying by a single beat's worth makes a
    // streak last N times longer the moment the grid is divided — the trail
    // would become a function of a rendering setting.
    //
    // Folding the age into the tick count is exact: pow(d, 1) applied N times
    // and pow(d, N) applied once are the same number.
    const age    = Math.max(1, (region?.age ?? 1) | 0);
    const tpf    = Math.max(1, ticksThisFrame) * age;
    const feedback = this.mode === 'FEEDBACK';
    const window = feedback
      ? Math.min(1, avail)
      : Math.max(1, Math.min(avail, Math.round(this.trailDepth / tpf)));
    const fbAlpha = feedback ? Math.pow(this._decay(), tpf) : 0;

    for (let step = window; step >= 1; step--) {
      const bufIdx = (this._head - step + n) % n;
      const buf    = this._bufs[bufIdx];
      const ageT   = 1 - (step / (window + 1));    // → re_accumulator.md#age
      const alpha  = feedback ? fbAlpha : Math.pow(ageT, 1.4) * (1 - this.fadeAlpha);
      if (alpha < MIN_LAYER_ALPHA) continue;
      ctx.globalAlpha              = alpha;
      ctx.globalCompositeOperation = 'source-over';
      if (cam && buf.cam &&
          (buf.cam.x !== cam.x || buf.cam.y !== cam.y || buf.cam.zoom !== cam.zoom)) {
        const k  = cam.zoom / buf.cam.zoom;
        const tx = d * ((buf.cam.x - cam.x) * cam.zoom + (this._w / 2) * (1 - k));
        const ty = d * ((buf.cam.y - cam.y) * cam.zoom + (this._h / 2) * (1 - k));
        if (k === 1) ctx.setTransform(1, 0, 0, 1, Math.round(tx), Math.round(ty));
        else         ctx.setTransform(k, 0, 0, k, tx, ty);
      } else {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
      }
      ctx.drawImage(buf.canvas, 0, 0);
    }

    ctx.globalAlpha              = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    if (clipped) ctx.restore();
  },

  // → re_accumulator.md#beginframe-regions
  // A LIST, NEVER A RECT. One region per beat was a special case of this and
  // it read like the general one, which is how the whole-screen path and the
  // partial path drifted apart last time. Null means the whole screen.
  beginFrame(ticksThisFrame = 1, cam = null, cleanZone = null, regions = null) {
    if (!this._ready) return;
    const n   = this._bufs.length;
    const stage = this._bufs[this._head];
    const ctx = stage.ctx;

    ctx.setTransform(1, 0, 0, 1, 0, 0);

    const list = (regions && regions.length) ? regions : [null];
    for (const r of list) this._paintRegion(ctx, r, ticksThisFrame, cam, n);

    if (cleanZone && cleanZone.r > 0) {
      const d = this._dpr;
      const cx = cleanZone.x * d, cy = cleanZone.y * d, r = cleanZone.r * d;
      if (cx + r > 0 && cy + r > 0 &&
          cx - r < ctx.canvas.width && cy - r < ctx.canvas.height) {
        const clipped = !!(regions && regions.length);
        if (clipped) {
          ctx.save();
          ctx.beginPath();
          for (const g of regions) ctx.rect(g.x * d, g.y * d, g.w * d, g.h * d);
          ctx.clip();
        }
        const sp = this._cleanZoneSprite(CONFIG.render.BACKGROUND_COLOR);
        if (sp) ctx.drawImage(sp, cx - r, cy - r, r * 2, r * 2);
        if (clipped) ctx.restore();
      }
    }

    stage.cam = cam ? { x: cam.x, y: cam.y, zoom: cam.zoom } : null;
  },

  // → re_accumulator.md#flip
  // THE PARTIAL BLIT. With a rect, only that sub-rect crosses to the screen and
  // every other pixel is whatever the last blit left there — the destination
  // canvas is the second buffer, and it is never cleared. Without a rect this
  // is the whole-screen blit it has always been.
  //
  // → re_accumulator.md#advancehead
  // THE HEAD HOLDS FOR A WHOLE CYCLE, and getting this wrong deleted trails
  // outright rather than shortening them. Once beginFrame is clipped, a buffer
  // only ever holds fresh pixels in the regions it was the stage for. With the
  // head alternating every beat, region i on the stage read region i on the
  // OTHER buffer — which that buffer had never been the stage for, so it was
  // still background. The feedback chain read black and every trail vanished
  // the moment the grid was divided.
  //
  // Holding the head until the cycle completes makes a region's previous
  // picture its own last presentation, which is what it always meant.
  flip(mainCtx, rects = null, alpha = 1, advanceHead = true) {
    if (!this._ready) return;
    // → re_accumulator.md#alphaplay
    // The one write Alpha Play needs. At 1 this is the assignment that was
    // always here, so the opaque path is unchanged rather than merely equal.
    mainCtx.globalAlpha              = alpha;
    mainCtx.globalCompositeOperation = 'source-over';
    const d = this._dpr;
    const src = this._bufs[this._head].canvas;
    // → re_accumulator.md#partialblit
    // ONE BLIT PER REGION. This is the first place the region count reaches
    // the per-frame call count: at fill 1 it is the single drawImage it always
    // was, and at fill 8 it is eight. Sub-rects of one surface, so still no
    // second buffer and no extra bytes.
    const list = (rects && rects.length) ? rects : null;
    if (list) {
      for (const r of list) {
        if (!(r.w > 0 && r.h > 0)) continue;
        mainCtx.drawImage(src,
          r.x * d, r.y * d, r.w * d, r.h * d,
          r.x,     r.y,     r.w,     r.h);
      }
    } else {
      mainCtx.drawImage(src, 0, 0, this._w, this._h);
    }
    mainCtx.globalAlpha = 1;
    if (advanceHead) this._head = (this._head + 1) % this._bufs.length;
    this._count++;
  },

  clear() {
    this._count = 0;
  },

  setFade(v)       { this.fadeAlpha  = Math.max(0.04, Math.min(0.95, v)); },
  setClearCycle()  {  },

  setTrailDepth(n) {
    const prev = this._bufCount();
    this.trailDepth = Math.max(2, Math.min(16, n));
    // → re_accumulator.md#settraildepth
    if (this._bufCount() !== prev) this.init(this._w, this._h);
  },

  setMode(m) {
    const next = (m === 'RING') ? 'RING' : 'FEEDBACK';
    if (next === this.mode) return;
    this.mode = next;
    this.init(this._w, this._h);
  },

  setDpr(v) { this._dpr = Math.max(0.1, Number(v) || 1); },
  get dpr() { return this._dpr; },

  get _ringBytes() {
    const perBuf = Math.ceil(this._w * this._dpr) * Math.ceil(this._h * this._dpr) * 4;
    // → re_accumulator.md#ringbytes
    return perBuf * (this._bufs.length || this._bufCount());
  },

  get debugInfo() {
    const bw = Math.ceil(this._w * this._dpr), bh = Math.ceil(this._h * this._dpr);
    const feedback = this.mode === 'FEEDBACK';
    return {
      mode:       this.mode,
      trailDepth: this.trailDepth,
      fadeAlpha:  this.fadeAlpha,
      decay:      feedback ? this._decay().toFixed(3) : '—',
      buffers:    this._bufs.length,
      blitsPerFrame: feedback ? 2 : `≤${this.trailDepth + 1}`,
      flipCount:  this._count,
      layers:     feedback ? 1 : Math.min(this._count, this.trailDepth - 1),
      primeRes:   'full · LOCKED',
      bufferDims: `${bw}×${bh}`,
      cssRes:     `${this._w}×${this._h}`,
      deviceRes:  `${bw}×${bh}`,
      dpr:        this._dpr.toFixed(2),
      ringLayers: `${this.trailDepth}`,
      bufKB:      `${Math.round(bw * bh * 4 / 1024)} KB`,
      ringMB:     `${(this._ringBytes / 1048576).toFixed(1)} MB`,
      clearEvery: '∞',
      nextClear:  '∞',
      inRamp:     false,
      guardianActive: false,
      guardianAlpha:  '0.00'
    };
  }
};
