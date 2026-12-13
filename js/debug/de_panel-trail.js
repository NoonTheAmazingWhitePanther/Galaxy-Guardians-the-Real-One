// → de_panel-trail.md#file
// @role: THE PANEL TRAIL — every panel onto one surface, ONE draw call. Text updates on an ms clock; the full walk only on a drag, a change, or movement
import { DEBUG_STATE } from './de_state.js';
import { DebugRenderer } from '../rendering/re_debug-renderer.js';

function makeCanvas(w, h) {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

export const PanelTrail = {
  on:        1,      // → de_panel-trail.md#paneltrail
  _c:        null,
  _ctx:      null,
  _key:      '',
  _w: 0, _h: 0,

  stamps:    0,
  rebuilds:  0,
  restamps:  0,
  blits:     0,

  _panelKey(p) {
    return `${p.visible ? 1 : 0}|${p.x}|${p.y}|${p.w}|${p.h}|` +
           `${p.minimized ? 1 : 0}|${p.shrunk ? 1 : 0}|${p.pinned ? 1 : 0}|` +
           `${p.contentScale}|${p._scrollOffset}|${p.panelMasterValue}|` +
           `${p._dataDirty ? 1 : 0}|${p._chromeDirty ? 1 : 0}`;
  },

  _transformKey(ctx) {
    const d = DEBUG_STATE;
    return `${ctx.canvas.width}x${ctx.canvas.height}|${d.dpr || 1}|` +
           `${d.viewZoom || 1}|${d.viewPanX || 0}|${d.viewPanY || 0}|${d.scale || 1}`;
  },

  _ensure(ctx) {
    const W = ctx.canvas.width, H = ctx.canvas.height;
    if (!this._c || this._w !== W || this._h !== H) {
      this._c = makeCanvas(Math.max(1, W), Math.max(1, H));
      this._ctx = this._c.getContext('2d');
      this._w = W; this._h = H;
      return true;    // → de_panel-trail.md#ensure
    }
    return false;
  },

  _applyTransform() {
    const d   = DEBUG_STATE;
    const dpr = d.dpr || 1;
    const vz  = d.viewZoom || 1;
    const px  = d.viewPanX || 0;
    const py  = d.viewPanY || 0;
    const t = this._ctx;
    t.setTransform(1, 0, 0, 1, 0, 0);
    t.scale(dpr, dpr);
    if (px || py) t.translate(px, py);
    if (vz !== 1) t.scale(vz, vz);
  },

  _stamp(p, data) {
    if (!p.visible) return;
    DebugRenderer.renderPanel(this._ctx, p, data);
    // → de_panel-trail.md#stamp
    p._dataDirty   = false;
    p._chromeDirty = false;
    p._trailRect = { x: p.x, y: p.y, w: p.w || 0, h: p.h || 0 };
    this.restamps++;
  },

  _rect(p) {
    // → de_panel-trail.md#rect
    if (p.w && p.h) return { x: p.x, y: p.y, w: p.w, h: p.h };
    try {
      const L = p.computeLayout(p._cachedData ?? {});
      return { x: p.x, y: p.y, w: L.w, h: L.h };
    } catch (_) { return { x: p.x, y: p.y, w: 120, h: 56 }; }
  },

  _hits(a, b) {
    return !(a.x + a.w < b.x || b.x + b.w < a.x ||
             a.y + a.h < b.y || b.y + b.h < a.y);
  },

  draw(ctx, panels, getData) {
    this.stamps = 0;
    this.blits  = 0;

    const forced = this._ensure(ctx);
    const tkey   = this._transformKey(ctx);
    const full   = forced || tkey !== this._key;

    if (full) {
      // → de_panel-trail.md#draw
      this._ctx.setTransform(1, 0, 0, 1, 0, 0);
      this._ctx.clearRect(0, 0, this._w, this._h);
      this._applyTransform();
      for (const p of panels) {
        if (!p.visible) { p._trailRect = null; p._trailKey = null; continue; }
        this._stamp(p, getData(p));
        p._trailKey = this._panelKey(p);
        this.stamps++;
      }
      this._key = tkey;
      this.rebuilds++;
    } else {
      let union = null;
      const dirty = [];
      for (const p of panels) {
        const k = this._panelKey(p);
        if (k === p._trailKey) continue;
        dirty.push(p);
        const old = p._trailRect;
        const now = p.visible ? this._rect(p) : null;
        for (const r of [old, now]) {
          if (!r) continue;
          union = union
            ? {
                x: Math.min(union.x, r.x), y: Math.min(union.y, r.y),
                w: 0, h: 0,
                x2: Math.max(union.x2, r.x + r.w), y2: Math.max(union.y2, r.y + r.h),
              }
            : { x: r.x, y: r.y, w: 0, h: 0, x2: r.x + r.w, y2: r.y + r.h };
        }
      }

      if (union) {
        union.w = union.x2 - union.x;
        union.h = union.y2 - union.y;
        const PAD = 2;    // → de_panel-trail.md#pad
        union.x -= PAD; union.y -= PAD; union.w += PAD * 2; union.h += PAD * 2;

        this._applyTransform();
        this._ctx.clearRect(union.x, union.y, union.w, union.h);

        this._ctx.save();
        this._ctx.beginPath();
        this._ctx.rect(union.x, union.y, union.w, union.h);
        this._ctx.clip();
        for (const p of panels) {
          if (!p.visible) continue;
          if (!this._hits(this._rect(p), union)) continue;
          this._stamp(p, getData(p));
          this.stamps++;
        }
        this._ctx.restore();

        for (const p of dirty) p._trailKey = this._panelKey(p);
      }
    }

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(this._c, 0, 0);
    ctx.restore();
    this.blits = 1;
  },

  invalidate() {
    this._key = '';
  },
};

export default PanelTrail;
