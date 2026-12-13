// → dr_dock.md#file
// @role: shrinking, maximising, collecting, packing. A part of DebugRouter, assembled by the barrel
import { DEBUG_STATE } from '../de_state.js';

export const dock = {
  shrinkToBar(p) {
    p.shrunk = true;
    p._chromeDirty = true;
    this._dockShrunk();
    this._rebuildAimsMap();
  },

  _dockShrunk() {
    const vz = DEBUG_STATE.viewZoom || 1;
    const ox = DEBUG_STATE.viewPanX || 0;
    const oy = DEBUG_STATE.viewPanY || 0;
    let sBottom = window.innerHeight - 12;
    const ui = (typeof document !== 'undefined') ? document.getElementById('ui') : null;
    if (ui) { const r = ui.getBoundingClientRect(); if (r.top > 0) sBottom = r.top - 6; }
    const L = (8 - ox) / vz;
    const R = ((window.innerWidth - 70) - ox) / vz;
    const B = (sBottom - oy) / vz;
    const GAP = 4;
    let cx = L, row = 0, rowH = 0;
    for (const p of this.panels) {
      if (!p.visible || !p.shrunk) continue;
      const Lay = p.computeLayout({});
      if (cx + Lay.w > R && cx > L) { cx = L; row++; }
      rowH = Math.max(rowH, Lay.h);
      p.x = cx;
      p.y = B - Lay.h - row * (rowH + GAP);
      cx += Lay.w + GAP;
    }
  },

  // → dr_dock.md#dock

  maximizePanel(p) {
    const vz = DEBUG_STATE.viewZoom || 1;
    const ox = DEBUG_STATE.viewPanX || 0;
    const oy = DEBUG_STATE.viewPanY || 0;
    const M = 8, GAP = 2;
    const R = this._panelRect(p);
    let limR = ((window.innerWidth  || 0) - M - ox) / vz;
    let limB = ((window.innerHeight || 0) - M - oy) / vz;

    for (const o of this.panels) {                     // → dr_dock.md#o
      if (o === p || !o.visible) continue;
      const r = this._panelRect(o);
      if (r.y < R.y + R.h && r.y + r.h > R.y && r.x >= R.x + R.w) limR = Math.min(limR, r.x - GAP);
    }
    const newW = Math.max(60, limR - R.x);

    for (const o of this.panels) {
      if (o === p || !o.visible) continue;
      const r = this._panelRect(o);
      if (r.x < R.x + newW && r.x + r.w > R.x && r.y >= R.y + R.h) limB = Math.min(limB, r.y - GAP);
    }
    const newH = Math.max(60, limB - R.y);

    if (p.minimized) { p._userMinW = newW; p._userMinH = newH; }
    else             { p._userW    = newW; p._userH    = newH; }
    p._chromeDirty = true;
    this._rebuildAimsMap();
    this.snapshotLayout();
  },

  collectInto(rect) {
    const GAP = 8;
    const caught = this.panels.filter(p => {
      if (!p.visible) return false;
      let w = p.w || 120, h = p.h || 56;
      try {
        const L = p.computeLayout(p._cachedData ?? {});
        if (L && Number.isFinite(L.w) && Number.isFinite(L.h)) { w = L.w; h = L.h; }
      } catch (_) {}
      return p.x < rect.x + rect.w && p.x + w > rect.x &&
             p.y < rect.y + rect.h && p.y + h > rect.y;
    });
    if (!caught.length) return;

    const right = rect.x + Math.max(60, rect.w);
    let cx = rect.x, cy = rect.y, shelfH = 0;
    for (const p of caught) {
      let w = p.w || 120, h = p.h || 56;
      try {
        const L = p.computeLayout(p._cachedData ?? {});
        if (L && Number.isFinite(L.w) && Number.isFinite(L.h)) { w = L.w; h = L.h; }
      } catch (_) {}
      if (cx + w > right && cx > rect.x) { cx = rect.x; cy += shelfH + GAP; shelfH = 0; }
      p.x = cx;
      p.y = cy;
      cx += w + GAP;
      shelfH = Math.max(shelfH, h);
    }
    this._rebuildAimsMap();
    this.snapshotLayout();
  },

  closeAllDock() {
    this._packMinimized({ vertical: false, rowMajor: false });
  },

  _packMinimized({ vertical, rowMajor }) {
    const LEFT   = 16;
    const TOP    = 120;                        // → dr_dock.md#top
    const GAP    = 8;
    const RIGHT  = Math.max(LEFT + 60, window.innerWidth  - 70);   // → dr_dock.md#right
    const BOTTOM = Math.max(TOP  + 60, window.innerHeight - 16);

    const panels = this.panels.filter(p => p.visible);
    for (const p of panels) {
      p.minimized    = true;
      p._minVertical = vertical;
      p._userMinW    = null;    // → dr_dock.md#packminimized
      p._userMinH    = null;
      p.contentScale = 1;
      p._chromeDirty = true;
    }

    let cx = LEFT, cy = TOP, band = 0;
    for (const p of panels) {
      const { w, h } = p.computeLayout(p._cachedData ?? {});
      if (rowMajor) {
        if (cx + w > RIGHT && cx > LEFT) { cx = LEFT; cy += band + GAP; band = 0; }
        p.x = cx; p.y = cy;
        cx  += w + GAP;
        band = Math.max(band, h);
      } else {
        if (cy + h > BOTTOM && cy > TOP) { cy = TOP; cx += band + GAP; band = 0; }
        p.x = cx; p.y = cy;
        cy  += h + GAP;
        band = Math.max(band, w);
      }
    }
    this._rebuildAimsMap();
  },

};
