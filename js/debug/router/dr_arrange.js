// → dr_arrange.md#file
// @role: tetris arrangement — where a panel goes when it cannot stay where it was dropped. A part of DebugRouter, assembled by the barrel
import { DEBUG_STATE } from '../de_state.js';

export const arrange = {
  arrangeTetris() {
    const GAP  = 8;
    const vz = DEBUG_STATE.viewZoom || 1;
    const ox = DEBUG_STATE.viewPanX || 0;
    const oy = DEBUG_STATE.viewPanY || 0;
    const toPanelX = (sx) => (sx - ox) / vz;
    const toPanelY = (sy) => (sy - oy) / vz;

    // → dr_arrange.md#arrangetetris
    let sRight  = window.innerWidth - 70;               // → dr_arrange.md#sright
    try { const mb = window._MasterSlider?._bounds; if (mb && mb.x) sRight = mb.x - GAP; } catch (_) {}
    let sBottom = window.innerHeight - 16;
    const ui = (typeof document !== 'undefined') ? document.getElementById('ui') : null;
    if (ui) { const r = ui.getBoundingClientRect(); if (r.top > 0) sBottom = r.top - GAP; }

    const LEFT   = toPanelX(16);
    const TOP    = toPanelY(120);                       // → dr_arrange.md#top
    const RIGHT  = toPanelX(sRight);
    const BOTTOM = toPanelY(sBottom);

    const panels = this.panels.filter(p => p.visible && !p.shrunk);    // → dr_arrange.md#panels
    for (let i = panels.length - 1; i > 0; i--) {       // → dr_arrange.md#i
      const j = (Math.random() * (i + 1)) | 0;
      [panels[i], panels[j]] = [panels[j], panels[i]];
    }

    const size = (p) => { const l = p.computeLayout(p._cachedData ?? {}); return { w: l.w, h: l.h }; };
    const regionW = Math.max(60, RIGHT - LEFT);

    let cx = LEFT, cy = TOP, shelfH = 0;
    for (const p of panels) {
      let { w, h } = size(p);

      if (w > regionW) {
        p.minimized = true; p._userMinW = null; p._userMinH = null;
        p._minVertical = (Math.random() < 0.5);
        p._chromeDirty = true;
        ({ w, h } = size(p));
      }

      if (cx + w > RIGHT && cx > LEFT) { cx = LEFT; cy += shelfH + GAP; shelfH = 0; }

      if (cy + h > BOTTOM && !p.minimized) {
        p.minimized = true; p._userMinW = null; p._userMinH = null;
        p._minVertical = false;
        p._chromeDirty = true;
        ({ w, h } = size(p));
        if (cx + w > RIGHT && cx > LEFT) { cx = LEFT; cy += shelfH + GAP; shelfH = 0; }
      }

      p.x = cx;
      p.y = cy;
      cx += w + GAP;
      shelfH = Math.max(shelfH, h);
    }
    this._rebuildAimsMap();
    this.snapshotLayout();
  },

  // → dr_arrange.md#arrange

  arrangeToggle() {
    for (const p of this.panels) {
      if (!p.visible) continue;
      p.minimized = true;              // → dr_arrange.md#arrangetoggle
      p.toggleMinOrientation();
    }
    this._rebuildAimsMap();
  }
};
