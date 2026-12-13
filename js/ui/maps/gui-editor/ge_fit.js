// → ge_fit.md#file
// @role: does it fit, can it move, can it change size or rate — every permission question a widget asks before it lands
import { SIZES, VIEW_MS_DEFAULT, VIEW_RATES, _cellKey } from './ge_util.js';

export const fit = {
  _fits(c, r, W, H, selfKey) {
    if (c < 1 || r < 1 || c + W - 1 > this._cols || r + H - 1 > this._rows) return false;
    const layout = this._pageLayout();
    for (const [key, w] of Object.entries(layout)) {
      if (key === selfKey) continue;
      const [oc, or] = key.split(',').map(Number);
      const o = this._wh(w);
      if (c < oc + o.W && oc < c + W && r < or + o.H && or < r + H) return false;    // → ge_fit.md#fits
    }
    return true;
  },

  _move(key, c, r) {
    const layout = this._pageLayout();
    const w = layout[key]; if (!w) return;
    if (w.id === 'debug') {            // → ge_fit.md#move
      this._syncDebug(c, r, w.w);
      return;
    }
    delete layout[key];
    layout[_cellKey(c, r)] = w;
    this._save();
  },

  _resize(key, W, H = W) {
    const layout = this._pageLayout();
    const w = layout[key]; if (!w) return;
    if (w.id === 'debug') return;    // → ge_fit.md#resize
    w.w = W;
    if (H === W) delete w.h; else w.h = H;
    this._save();
    this._render();
  },

  _sealSizing() { if (this._sizing) { this._sizing = null; if (this.open) this._render(); } },

  // → ge_fit.md#fit

  _anySizeFits(key, w) {
    const [c, r] = key.split(',').map(Number);
    const { W, H } = this._wh(w);
    return SIZES.some((s) => (s !== W || s !== H) && this._fits(c, r, s, s, key));
  },

  _cycleSize(key, w) {
    const [c, r] = key.split(',').map(Number);
    const { W, H } = this._wh(w);
    const cur = W === H ? SIZES.indexOf(W) : -1;    // → ge_fit.md#cur
    for (let i = 1; i <= SIZES.length; i++) {
      const s = SIZES[((cur < 0 ? SIZES.length - 1 : cur) + i) % SIZES.length];
      if (s === W && s === H) continue;
      if (this._fits(c, r, s, s, key)) { this._resize(key, s, s); return; }
    }
  },

  _dimHasAlternative(key, w, axis) {
    const [c, r] = key.split(',').map(Number);
    const { W, H } = this._wh(w);
    const limit = axis === 'w' ? this._cols : this._rows;
    for (let s = 1; s <= limit; s++) {
      if (s === (axis === 'w' ? W : H)) continue;
      if (this._fits(c, r, axis === 'w' ? s : W, axis === 'w' ? H : s, key)) return true;
    }
    return false;
  },

  _cycleRate(key, w) {
    const layout = this._pageLayout();
    const o = layout[key]; if (!o) return;
    const cur = this.rateOf(o);
    const i = VIEW_RATES.indexOf(cur);
    const next = VIEW_RATES[(i < 0 ? VIEW_RATES.indexOf(VIEW_MS_DEFAULT) : i + 1) % VIEW_RATES.length];
    if (next === VIEW_MS_DEFAULT) delete o.t; else o.t = next;    // → ge_fit.md#cyclerate
    this._save();
    this._render();
  },

  _cycleDim(key, w, axis) {
    const [c, r] = key.split(',').map(Number);
    const { W, H } = this._wh(w);
    const cur = axis === 'w' ? W : H;
    const limit = axis === 'w' ? this._cols : this._rows;
    for (let i = 1; i <= limit; i++) {
      const s = ((cur - 1 + i) % limit) + 1;
      if (s === cur) continue;
      const nw = axis === 'w' ? s : W, nh = axis === 'w' ? H : s;
      if (this._fits(c, r, nw, nh, key)) { this._resize(key, nw, nh); return; }
    }
  },

  _fitsOn(pageId, c, r, W, H, selfKey) {
    if (c < 1 || r < 1 || c + W - 1 > this._cols || r + H - 1 > this._rows) return false;
    const layout = this.layoutFor(pageId);
    for (const [k, o] of Object.entries(layout)) {
      if (k === selfKey) continue;
      const [oc, or] = k.split(',').map(Number);
      const oh = this._wh(o);
      if (c < oc + oh.W && oc < c + W && r < or + oh.H && or < r + H) return false;
    }
    return true;
  },
};
