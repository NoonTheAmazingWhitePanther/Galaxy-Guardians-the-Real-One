// → ge_pin.md#file
// @role: pinning a widget across every page. A part of GuiEditor, assembled by the barrel
import { PAGES } from './ge_util.js';

export const pin = {
  _isPinned(key, w) {
    const here = PAGES[this.page].id;
    let others = 0, present = 0;
    for (const pg of PAGES) {
      if (pg.id === here) continue;
      others++;
      const at = this.layouts[pg.id]?.[key];
      if (at && at.id === w.id && at.w === w.w && (at.h ?? at.w) === (w.h ?? w.w)) present++;
    }
    return others > 0 && present === others;    // → ge_pin.md#ispinned
  },

  _pinToAll(key, w) {
    const [c, r] = key.split(',').map(Number);
    const here = PAGES[this.page].id;
    let n = 1;    // → ge_pin.md#n
    for (const pg of PAGES) {
      if (pg.id === here) continue;
      const layout = this.layoutFor(pg.id);
      const at = layout[key];
      const { W, H } = this._wh(w);
      if (at && at.id === w.id && at.w === w.w && (at.h ?? at.w) === H) { n++; continue; }    // → ge_pin.md#pintoall
      if (at) continue;
      if (this._fitsOn(pg.id, c, r, W, H, null)) { layout[key] = H === W ? { id: w.id, w: W } : { id: w.id, w: W, h: H }; n++; }
    }
    this._save();
    return n;
  },

  _unpinFromAll(key, w) {
    const here = PAGES[this.page].id;
    for (const pg of PAGES) {
      if (pg.id === here) continue;                // → ge_pin.md#unpinfromall
      const layout = this.layouts[pg.id];
      const at = layout?.[key];
      if (at && at.id === w.id && at.w === w.w && (at.h ?? at.w) === (w.h ?? w.w)) delete layout[key];
    }
    this._save();
  },

  // → ge_pin.md#pin
};
