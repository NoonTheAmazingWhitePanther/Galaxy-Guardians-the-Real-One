// @role: Bake.layer(id, sig, w, h, paint) — draw once, blit every frame, repaint only when the signature changes. Built because the piano was paying ~3,000 font parses a second to draw sixty numbers that had not changed
/**
 * @role ui_bake — offscreen bake and blit. Draw once, blit every frame,
 * redraw only when a declared signature changes.
 */
// → ui_bake.md#file

const _store = new Map();

export const Bake = {
  _hits: 0,
  _misses: 0,

  // → ui_bake.md#layer
  layer(id, sig, w, h, paint) {
    const W = Math.max(1, Math.ceil(w));
    const H = Math.max(1, Math.ceil(h));
    let e = _store.get(id);

    if (e && e.sig === sig && e.w === W && e.h === H) { this._hits++; return e.cv; }

    if (!e || e.w !== W || e.h !== H) {
      let cv;
      try { cv = new OffscreenCanvas(W, H); }
      catch (_) { cv = document.createElement('canvas'); cv.width = W; cv.height = H; }
      e = { cv, ctx: cv.getContext('2d'), w: W, h: H, sig: null };
      _store.set(id, e);
    }

    e.ctx.setTransform(1, 0, 0, 1, 0, 0);
    e.ctx.clearRect(0, 0, W, H);
    e.ctx.save();
    try { paint(e.ctx, W, H); }
    catch (err) {
      console.error(`[Bake] "${id}" paint failed — layer left blank, frame not blocked:`, err);
    }
    e.ctx.restore();
    e.sig = sig;
    this._misses++;
    return e.cv;
  },

  // → ui_bake.md#drop
  drop(id) { _store.delete(id); },

  // → ui_bake.md#report
  report() {
    const t = this._hits + this._misses;
    return {
      layers: _store.size,
      hits: this._hits,
      rebakes: this._misses,
      hitRate: t ? this._hits / t : 0,
      bytes: [..._store.values()].reduce((s, e) => s + e.w * e.h * 4, 0),
    };
  },

  // → ui_bake.md#resetcounters
  resetCounters() { this._hits = 0; this._misses = 0; },
};

export default Bake;
