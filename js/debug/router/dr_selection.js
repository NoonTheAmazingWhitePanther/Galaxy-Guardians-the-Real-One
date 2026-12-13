// → dr_selection.md#file
// @role: selecting panels, the band, the grips. A part of DebugRouter, assembled by the barrel
import { UpdateFeed } from '../../ui/ui_update-feed.js';
import { DEBUG_STATE } from '../de_state.js';

export const selection = {
  _panelRect(p) {
    let w = p.w || 120, h = p.h || 56;
    try {
      const L = p.computeLayout(p._cachedData ?? {});
      if (L && Number.isFinite(L.w) && Number.isFinite(L.h)) { w = L.w; h = L.h; }
    } catch (_) {}
    return { x: p.x, y: p.y, w, h };
  },

  // → dr_selection.md#selection

  selectInRect(rect) {
    const ids = [];
    for (const p of this.panels) {
      if (!p.visible) continue;
      const r = this._panelRect(p);
      if (r.x < rect.x + rect.w && r.x + r.w > rect.x &&
          r.y < rect.y + rect.h && r.y + r.h > rect.y) ids.push(p.id);
    }
    return ids.length ? { ids } : null;
  },

  selectionBand(sb) {
    const vz = DEBUG_STATE.viewZoom || 1;
    const h = 22 / vz, PAD = 4;
    return { x: sb.x - PAD, y: sb.y - PAD - h - 2 / vz, w: sb.w + PAD * 2, h };
  },

  _selectionIcons(sb) {
    const vz = DEBUG_STATE.viewZoom || 1;
    const band = this.selectionBand(sb);
    const s = 16 / vz, g = 4 / vz;
    const y = band.y + (band.h - s) / 2;
    const right = band.x + band.w - g;
    const glyphs = [
      { glyph: '⇅', act: 'col' },       // → dr_selection.md#glyphs
      { glyph: '⇆', act: 'row' },
      { glyph: '⤓', act: 'shrink' },
      { glyph: '▼', act: 'min' },
      { glyph: '⛶', act: 'max' },
      { glyph: '📌', act: 'pin' },
    ];
    return glyphs.map((it, i) => ({ ...it, s, x: right - (i + 1) * (s + g), y }));
  },

  selectionGrip(sb) {
    const vz = DEBUG_STATE.viewZoom || 1;
    const s = 22 / vz, PAD = 4;
    return { x: sb.x + sb.w + PAD - s, y: sb.y + sb.h + PAD - s, w: s, h: s };
  },

  selectedPanels() {
    const sel = DEBUG_STATE.selection;
    if (!sel?.ids?.length) return [];
    return this.panels.filter(p => p.visible && sel.ids.includes(p.id));
  },

  selectionAction(act) {
    const list = this.selectedPanels();
    if (!list.length) return;
    const sb0 = this.selectionBBox();
    if (act === 'row' || act === 'col') {
      // → dr_selection.md#selectionaction
      const GAP = 8;
      let cx = sb0.x, cy = sb0.y;
      for (const p of list) {
        const r = this._panelRect(p);
        p.x = cx; p.y = cy;
        if (act === 'row') cx += r.w + GAP; else cy += r.h + GAP;
        p._chromeDirty = true;
      }
      this.snapshotLayout();
      this._rebuildAimsMap();
      try { window.UpdateFeed?.push(`SELECTION ${act === 'row' ? 'ROW ⇆' : 'COLUMN ⇅'} × ${list.length}`); } catch (_) {}
      return;
    }
    const pinAll = act === 'pin' && list.some(p => !p.pinned);
    for (const p of list) {
      if (act === 'pin')    { pinAll ? p.pin() : p.unpin(); }
      if (act === 'max')    { p.shrunk = false; this.maximizePanel(p); }
      if (act === 'min')    { p.shrunk = false; p.minimized = true; }
      if (act === 'shrink') p.shrunk = true;
      p._chromeDirty = true;
    }
    if (act === 'shrink') this._dockShrunk();
    this._rebuildAimsMap();
    try { window.UpdateFeed?.push(`SELECTION ${act.toUpperCase()} × ${list.length}`); } catch (_) {}
  },

  selectionBBox() {
    const sel = DEBUG_STATE.selection;
    if (!sel?.ids?.length) return null;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity, n = 0;
    for (const p of this.panels) {
      if (!p.visible || !sel.ids.includes(p.id)) continue;
      const r = this._panelRect(p);
      minX = Math.min(minX, r.x);       minY = Math.min(minY, r.y);
      maxX = Math.max(maxX, r.x + r.w); maxY = Math.max(maxY, r.y + r.h);
      n++;
    }
    if (!n) return null;
    return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
  },

};
