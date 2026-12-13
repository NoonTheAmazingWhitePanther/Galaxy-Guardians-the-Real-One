// → ww_life.md#file
// @role: claiming a host, preparing, releasing. A part of WorkWheel, assembled by the barrel
import { DEBUG_STATE } from '../de_state.js';
// → ww_life.md#life
import { BAKE_LADDER, LS_PREFIX } from './ww_util.js';

export const life = {
  get buzzing()  { return !!this.offer && !this._popOpen; },

  _wantFw() {
    const dpr = DEBUG_STATE.dpr || 1;
    if (!this._host) return Math.max(16, Math.round(this.size * dpr));
    const side = Math.min(this._host.cssW, this._host.cssH) * dpr;
    let fw = BAKE_LADDER[BAKE_LADDER.length - 1];
    for (const L of BAKE_LADDER) if (L >= side) { fw = L; break; }
    return Math.max(16, Math.round(fw));
  },

  async prepare(frames = this.frames) {
    if (this._baking) return;
    this._baking = true;
    try {
      const fw  = this._wantFw();
      const key = `${LS_PREFIX}.${fw}.${frames}`;
      this._bakeFor = fw;

      try {
        const saved = localStorage.getItem(key);
        if (saved) {
          const img = new Image();
          await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = saved; });
          this._install(img, fw, frames);
          console.log(`[WorkWheel] atlas ${frames}f @${fw}px loaded from cache`);
          return;
        }
      } catch (_) {  }

      // → ww_life.md#prepare
      const cols = Math.ceil(Math.sqrt(frames));
      const rows = Math.ceil(frames / cols);
      const c = document.createElement('canvas');
      c.width  = cols * fw;
      c.height = rows * fw;
      const x = c.getContext('2d');
      for (let i = 0; i < frames; i++) {
        this._bakeFrame(x, (i % cols) * fw, Math.floor(i / cols) * fw, fw,
                        (i / frames) * Math.PI * 2);
      }
      this._install(c, fw, frames);

      try { localStorage.setItem(key, c.toDataURL('image/png')); }
      catch (_) {  }
      console.log(`[WorkWheel] atlas baked: ${frames}f, ${cols}×${rows} grid @${fw}px`);
    } finally {
      this._baking = false;
    }
  },

  _install(img, fw, frames) {
    this._atlas = img;
    this._fw    = fw;
    this._bakeFor = fw;
    this._cols  = Math.ceil(Math.sqrt(frames));
    this.frames = frames;
    this._ready = true;
    this.sync();
  },

  claim(canvas, cssW, cssH) {
    if (!canvas) return;
    const same = this._host && this._host.canvas === canvas &&
                 this._host.cssW === cssW && this._host.cssH === cssH;
    if (same) return;
    let ctx = null;
    try { ctx = canvas.getContext('2d'); } catch (_) { return; }
    if (!ctx) return;
    this._host = { canvas, ctx, cssW, cssH };
    // → ww_life.md#claim
    const dpr = DEBUG_STATE.dpr || 1;
    const bw = Math.max(1, Math.round(cssW * dpr)), bh = Math.max(1, Math.round(cssH * dpr));
    if (canvas.width !== bw)  canvas.width  = bw;
    if (canvas.height !== bh) canvas.height = bh;
    if (this._wantFw() !== this._bakeFor && !this._baking) {
      this._ready = false;
      this.prepare(this.frames);
    }
  },

  release() {
    if (!this._host) return;
    this._host = null;
    if (this._cardEl) { this._cardEl.remove(); this._cardEl = null; }
    // → ww_life.md#release
    if (this._wantFw() !== this._bakeFor && !this._baking) {
      this._ready = false;
      this.prepare(this.frames);
    }
  },

  get hosted() { return !!this._host; },

  adopt() {
    const target = this.offer || this.rgv;
    if (!target || target === this.hz) return false;
    this.hz       = target;
    this.offer    = 0;
    this._popOpen = false;
    this._pop     = 0;
    this._ready   = false;           // → ww_life.md#adopt
    this.prepare(target);
    try { window.UpdateFeed?.push(`WORK WHEEL — the law is now ${target}`); } catch (_) {}
    return true;
  },

  sync(now = performance.now()) {
    this._t0 = now;
    this._n  = 0;
    this._lastSync = now;
    this._driftF = 0;
  },

  _in(box, x, y) {
    return !!box && x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h;
  },

};
