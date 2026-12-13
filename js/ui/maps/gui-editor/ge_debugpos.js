// → ge_debugpos.md#file
// @role: remembered positions for the debug faces. A part of GuiEditor, assembled by the barrel
import { K_DEBUGPOS, _cellKey } from './ge_util.js';

export const debugpos = {
  debugPos: { c: 1, r: 1, w: 1 },    // → ge_debugpos.md#debugpos

  _loadDebugPos() {
    try {
      const d = JSON.parse(localStorage.getItem(K_DEBUGPOS(this._orient)) || 'null');
      if (d && d.c >= 1 && d.r >= 1) this.debugPos = { c: d.c | 0, r: d.r | 0, w: 1 };    // → ge_debugpos.md#loaddebugpos
    } catch (_) {}
  },

  _syncDebug(c, r, _w) {
    const w = 1;    // → ge_debugpos.md#w
    this.debugPos = { c, r, w };
    try { localStorage.setItem(K_DEBUGPOS(this._orient), JSON.stringify(this.debugPos)); } catch (_) {}
    const overlaps = (oc, or, ow) => c < oc + ow && oc < c + w && r < or + ow && or < r + w;
    for (const pageId of Object.keys(this.layouts)) {
      const layout = this.layouts[pageId];
      const bumped = [];
      for (const [k, o] of Object.entries(layout)) {
        const [oc, or] = k.split(',').map(Number);
        if (o.id === 'debug') { delete layout[k]; continue; }
        if (overlaps(oc, or, o.w)) { delete layout[k]; bumped.push(o); }
      }
      layout[_cellKey(c, r)] = { id: 'debug', w };
      for (const o of bumped) this._placeFirstFree(layout, o);
    }
    this._save();
  },
};
