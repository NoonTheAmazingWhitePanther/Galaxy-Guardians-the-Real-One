// → ww_render.md#file
// @role: painting the wheel, hosted or anchored. Two wheels drawn the same size in the same place: see one and the pipeline is clean, see two and it is not
import { DEBUG_STATE } from '../de_state.js';

export const render = {
  render(ctx) {
    if (!this.on) return;

    const now = performance.now();
    if (!this._t0) this.sync(now);

    // → ww_render.md#render
    if (this._lastAt && (now - this._lastAt) > 200) this.sync(now);
    const dt = this._lastAt ? now - this._lastAt : 0;
    this._lastAt = now;

    this._measure(dt, now);
    if (!this._ready) return;

    const A = this._n++;
    const B = Math.round((now - this._t0) / this.period);
    this._driftF = A - B;

    if (this.resyncSec > 0 && (now - this._lastSync) >= this.resyncSec * 1000) {
      this._t0 = now - A * this.period;
      this._lastSync = now;
    }

    if (this._host) this._renderHosted(A, B, now);
    else            this._renderAnchored(ctx, A, B, now);
  },

  _renderHosted(A, B, now) {
    const h = this._host;
    const g = h.ctx;
    const dpr = DEBUG_STATE.dpr || 1;
    const cw = h.canvas.width, ch = h.canvas.height;    // → ww_render.md#ch
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, cw, ch);

    // → ww_render.md#renderhosted
    const d = Math.min(cw, ch) * 0.82;
    let bx = 0, by = 0, buzz = 0;
    if (this.buzzing) {
      buzz = 0.5 + 0.5 * Math.sin(now / 90);
      bx = Math.sin(now / 37) * 1.6 * dpr * buzz;
      by = Math.cos(now / 43) * 1.6 * dpr * buzz;
    }
    const cx = cw / 2 + bx, cy = ch / 2 + by - d * 0.06;    // → ww_render.md#cy
    this._paintWheel(g, cx, cy, d, now, buzz, dpr);

    const fs = Math.round(Math.max(7, Math.min(11, d * 0.16)));
    g.font = `${fs}px ${DEBUG_STATE.style.font}`;
    g.textAlign = 'center';
    g.textBaseline = 'top';
    g.fillStyle = this.buzzing ? 'rgba(255,205,90,0.95)' : 'rgba(180,200,225,0.6)';
    g.fillText(String(this.hz), cx, cy + d * 0.5 + 2);

    this._bounds = null; this._gearBox = null;
  },

  _renderAnchored(ctx, A, B, now) {
    const dpr = DEBUG_STATE.dpr || 1;
    const at  = this._anchor(dpr);
    if (!at) { this._bounds = null; this._gearBox = null; return; }

    const d  = this.size * dpr;

    // → ww_render.md#renderanchored
    let bx = 0, by = 0, buzz = 0;
    if (this.buzzing) {
      buzz = 0.5 + 0.5 * Math.sin(now / 90);
      bx = Math.sin(now / 37) * 1.6 * dpr * buzz;
      by = Math.cos(now / 43) * 1.6 * dpr * buzz;
    }
    const cx = at.x + bx, cy = at.y + by;

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    this._paintWheel(ctx, cx, cy, d, now, buzz, dpr);

    ctx.font = `${8 * dpr}px ${DEBUG_STATE.style.font}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = this.buzzing ? 'rgba(255,205,90,0.95)' : 'rgba(180,200,225,0.55)';
    ctx.fillText(String(this.hz), cx, cy + d * 0.62);

    this._bounds = { x: at.x - d * 0.6, y: at.y - d * 0.6, w: d * 1.2, h: d * 1.2 };

    this._drawCard(ctx, at, dpr, now);
    ctx.restore();
  },

  _paintWheel(ctx, cx, cy, d, now, buzz, dpr) {
    const N  = this.frames;
    const ai = (((this._n - 1) % N) + N) % N;    // → ww_render.md#ai
    const B  = Math.round((now - this._t0) / this.period);
    const bi = ((B % N) + N) % N;
    const fw = this._fw;

    ctx.beginPath();
    ctx.arc(cx, cy, d * 0.58, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(8,8,18,0.72)';
    ctx.fill();

    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.72;
    this._blit(ctx, bi, cx, cy, d, fw, 'rgba(255,190,90,1)');     // → ww_render.md#paintwheel
    ctx.globalAlpha = 0.72;
    this._blit(ctx, ai, cx, cy, d, fw, 'rgba(120,220,255,1)');
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;

    const split = Math.abs(this._driftF) >= 0.5;
    ctx.beginPath();
    ctx.arc(cx, cy, d * 0.58, 0, Math.PI * 2);
    ctx.strokeStyle = this.buzzing
      ? `rgba(255,205,90,${0.5 + 0.45 * buzz})`
      : (split ? 'rgba(255,90,90,0.9)' : 'rgba(120,255,160,0.5)');
    ctx.lineWidth = Math.max(1, (this.buzzing ? 2.5 : 1.5) * dpr);
    ctx.stroke();
  },

  _blit(ctx, idx, cx, cy, d, fw, tint) {
    if (!this._tintC || this._tintC.width !== fw) {
      this._tintC = document.createElement('canvas');
      this._tintC.width = fw; this._tintC.height = fw;
    }
    const sx = (idx % this._cols) * fw;
    const sy = Math.floor(idx / this._cols) * fw;
    const t  = this._tintC.getContext('2d');
    t.globalCompositeOperation = 'source-over';
    t.clearRect(0, 0, fw, fw);
    t.drawImage(this._atlas, sx, sy, fw, fw, 0, 0, fw, fw);
    t.globalCompositeOperation = 'source-in';
    t.fillStyle = tint;
    t.fillRect(0, 0, fw, fw);
    ctx.drawImage(this._tintC, cx - d / 2, cy - d / 2, d, d);
  },

  _anchor(dpr) {
    const el = document.getElementById('debug-btn');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    if (!r.width) return null;
    return {
      x: (r.left + r.width / 2) * dpr,
      y: (r.bottom + this.size * 0.85) * dpr,
    };
  },
};
