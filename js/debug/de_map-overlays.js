// → de_map-overlays.md#file
// @role: THE MAPS DRAWER — one switch per overlay, replacing five dialects of "show the map". It is short only because the Singular Map Rule already forced every renter into the same shape
import { MapRule }      from '../core/maps/ma_map-rule.js';
import { CameraModule } from '../camera/ca_camera.js';
import { InAims }       from '../input/in_aims.js';

// → de_map-overlays.md#hues
const HUES = [200, 20, 120, 300, 50, 170, 340];

export const MapOverlays = {
  // → de_map-overlays.md#mapoverlays
  show: {},

  alpha:    0.5,
  smoothed: 1,
  peakOnly: 0,

  names() {
    const out = MapRule.names ? MapRule.names.slice() : [];
    out.push('aims');
    return out;
  },

  isOn(name) { return !!this.show[name]; },
  toggle(name) { this.show[name] = this.show[name] ? 0 : 1; return this.show[name]; },
  allOff() { for (const k of Object.keys(this.show)) this.show[k] = 0; },

  get activeCount() {
    let n = 0;
    for (const k of Object.keys(this.show)) if (this.show[k]) n++;
    return n;
  },

  get debugInfo() {
    const on = Object.keys(this.show).filter(k => this.show[k]);
    return {
      count:  this.activeCount,
      active: on.length ? on.join(' · ') : 'none',
      known:  this.names().length,
    };
  },

  render(ctx) {
    if (!ctx || this.activeCount === 0) return;

    ctx.save();
    ctx.globalAlpha = Math.max(0.05, Math.min(1, this.alpha));

    for (const name of this.names()) {
      if (!this.show[name]) continue;
      if (name === 'aims') {
        // → de_map-overlays.md#render
        try { InAims.debugDraw(ctx, true); } catch (_) {}
        continue;
      }
      const r = MapRule.get?.(name);
      if (r && r.grid) this._drawRenter(ctx, r);
    }

    ctx.restore();
  },

  _drawRenter(ctx, r) {
    const g = r.grid;
    if (!g || !g.data || !g.cols || !g.rows) return;
    const ch  = g.channels || 1;
    const buf = (this.smoothed && r.smoothed && r.smoothed.length === g.data.length)
      ? r.smoothed : g.data;

    // → de_map-overlays.md#drawrenter
    const cw = g.w / g.cols, chh = g.h / g.rows;
    const p0 = CameraModule.worldToScreen(g.x0, g.y0);
    const p1 = CameraModule.worldToScreen(g.x0 + cw, g.y0 + chh);
    const sw = p1.x - p0.x, sh = p1.y - p0.y;
    if (!(sw > 0.05) || !(sh > 0.05)) return;

    const W = ctx.canvas.width, H = ctx.canvas.height;
    const c0 = Math.max(0, Math.floor((0 - p0.x) / sw));
    const c1 = Math.min(g.cols, Math.ceil((W - p0.x) / sw) + 1);
    const r0 = Math.max(0, Math.floor((0 - p0.y) / sh));
    const r1 = Math.min(g.rows, Math.ceil((H - p0.y) / sh) + 1);
    if (c1 <= c0 || r1 <= r0) return;

    let peak = 0;
    for (let y = r0; y < r1; y++) {
      for (let x = c0; x < c1; x++) {
        const i = g.index(x, y);
        for (let c = 0; c < ch; c++) { const v = buf[i + c]; if (v > peak) peak = v; }
      }
    }
    if (peak <= 1e-9) return;

    const inv = 1 / peak;
    for (let y = r0; y < r1; y++) {
      const sy = p0.y + y * sh;
      for (let x = c0; x < c1; x++) {
        const i = g.index(x, y);
        const sx = p0.x + x * sw;
        if (this.peakOnly) {
          let best = 0, bc = 0;
          for (let c = 0; c < ch; c++) { const v = buf[i + c]; if (v > best) { best = v; bc = c; } }
          if (best * inv < 0.02) continue;
          ctx.fillStyle = `hsl(${HUES[bc % HUES.length]} 90% 55% / ${(best * inv).toFixed(3)})`;
          ctx.fillRect(sx, sy, sw, sh);
        } else {
          for (let c = 0; c < ch; c++) {
            const t = buf[i + c] * inv;
            if (t < 0.02) continue;
            ctx.fillStyle = `hsl(${HUES[c % HUES.length]} 90% 55% / ${(t / ch).toFixed(3)})`;
            ctx.fillRect(sx, sy, sw, sh);
          }
        }
      }
    }
  },
};

if (typeof window !== 'undefined') window._MapOverlays = MapOverlays;

export default MapOverlays;
