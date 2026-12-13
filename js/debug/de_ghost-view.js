// → de_ghost-view.md#file
// @role: draws the future FutureCache has already computed on top of the present — how far it reaches in world distance, and whether it is smooth. A counter saying twelve cannot tell you if they are the RIGHT twelve

import { FutureCache } from '../core/co_future-cache.js';
import { ManualOverrides } from '../core/co_governor.js';
import { CameraModule } from '../camera/ca_camera.js';

const PSTRIDE = 5;           // → de_ghost-view.md#pstride

export const GhostView = {
  _warned: false,

  get on()     { return ManualOverrides.get('ghostViewOn', 0) >= 1; },
  get steps()  { return Math.max(1, Math.min(240, ManualOverrides.get('ghostViewSteps', 12) | 0)); },
  get stride() { return Math.max(1, Math.min(64,  ManualOverrides.get('ghostViewStride', 4) | 0)); },
  get alpha()  { return Math.max(0.02, Math.min(1, ManualOverrides.get('ghostViewAlpha', 0.35))); },
  // → de_ghost-view.md#ghostview
  get mode()   { return ManualOverrides.get('ghostViewMode', 0) | 0; },

  render(ctx) {
    if (!this.on) return;
    try { this._draw(ctx); }
    catch (err) {
      if (!this._warned) { this._warned = true; console.error('[GhostView] draw failed:', err?.stack || err); }
    }
  },

  _draw(ctx) {
    const head = FutureCache._playheadTick | 0;
    const ahead = FutureCache.bufferedAhead | 0;
    if (ahead <= 0) return;

    const want   = Math.min(this.steps, ahead);
    const stride = this.stride;
    const baseA  = this.alpha;
    const withEdge = this.mode >= 1;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    let drawn = 0;
    for (let n = 1; n <= want; n++) {
      const e = FutureCache.peekAt(head + n);
      if (!e || e.kind !== 'packed' || !e.pdata) continue;

      // → de_ghost-view.md#draw
      const t = n / want;
      const a = baseA * (1 - t * 0.85);
      const pd = e.pdata;
      const dead = e.pdead;
      const count = (pd.length / PSTRIDE) | 0;

      ctx.fillStyle = `rgba(120,220,255,${a.toFixed(3)})`;
      for (let i = 0; i < count; i += stride) {
        if (dead && dead[i]) continue;
        const o = i * PSTRIDE;
        ctx.fillRect(pd[o], pd[o + 1], 1, 1);
      }
      drawn++;

      if (withEdge && n === want) {
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = `rgba(255,215,127,${Math.min(0.9, baseA + 0.3).toFixed(3)})`;
        ctx.lineWidth = 1;
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        for (let i = 0; i < count; i += stride) {
          if (dead && dead[i]) continue;
          const o = i * PSTRIDE;
          const x = pd[o], y = pd[o + 1];
          if (x < minX) minX = x; if (x > maxX) maxX = x;
          if (y < minY) minY = y; if (y > maxY) maxY = y;
        }
        if (Number.isFinite(minX)) ctx.strokeRect(minX, minY, maxX - minX, maxY - minY);
      }
    }

    ctx.restore();
    this.lastDrawnSteps = drawn;
  },

  lastDrawnSteps: 0,

  getDebugInfo() {
    return {
      on: this.on ? 1 : 0,
      steps: this.steps,
      stride: this.stride,
      drawn: this.lastDrawnSteps,
      bufferedAhead: FutureCache.bufferedAhead | 0,
      playhead: FutureCache._playheadTick | 0,
    };
  },
};

if (typeof window !== 'undefined') window._GhostView = GhostView;
export default GhostView;
