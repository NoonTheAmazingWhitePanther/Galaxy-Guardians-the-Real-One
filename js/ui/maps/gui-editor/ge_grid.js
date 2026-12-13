// → ge_grid.md#file
// @role: the grid itself — measuring, columns, cell geometry. The same --pad-size × --grid-cols table styles.css already owns, drawn visible
import { GuiMenubar } from '../ma_gui-menubar.js';
import { guiBand } from './ge_band.js';
import { K_COLS, K_DEBUGPOS, _cellKey, _orientOf } from './ge_util.js';

export const grid = {
  onViewportChange() {
    const next = _orientOf();
    const flipped = next !== this._orient;
    if (flipped) {
      this._save();             // → ge_grid.md#onviewportchange
      this._orient = next;
      this._load();
      this._loadDebugPos();
      this._sizing = null;
      this._press = null;
    }
    this._measure();
    if (this.open) { try { this._closeDrop(); this._closeSats(); } catch (_) {} this._render(); }
    if (flipped) console.log(`[GuiEditor] ORIENTATION \u2192 ${next === 'L' ? 'LANDSCAPE' : 'PORTRAIT'} \u2014 ${this._cols}\u00d7${this._rows} grid, own book`);
    return flipped;
  },

  // → ge_grid.md#grid

  _measure() {
    // → ge_grid.md#measure
    // THE BAND SUM MOVED TO ge_band.js. It is unchanged arithmetic — same four
    // properties, same +1 column, same left0 — lifted out because the Piano
    // fits itself against this edge and a second copy of the sum would drift.
    const b = guiBand();
    this._cell = b.cell; this._gap = b.gap; this._safe = b.safe;
    this._cols = b.cols; this._left0 = b.left;
    try {
      const cs = getComputedStyle(document.documentElement);
      this._rows = parseInt(cs.getPropertyValue('--grid-rows')) || 13;
    } catch (_) { this._rows = 13; }
    const vw = b.vw;
    const pitch = b.pitch;
    this._top0 = this._safe + Math.max(pitch, GuiMenubar.bandHeight());
    const vh = (typeof window !== 'undefined' && window.innerHeight) || 640;
    let bottomLimit = vh - this._safe;
    const ui = document.getElementById('ui');
    if (ui) {
      const rct = ui.getBoundingClientRect();
      if (rct.top > vh * 0.3) bottomLimit = rct.top - this._safe;
    }
    this._rows = Math.max(1, Math.floor((bottomLimit - this._top0 + this._gap) / pitch));
    this._migrateCols();
  },

  _migrateCols() {
    let saved = 0;
    try { saved = parseInt(localStorage.getItem(K_COLS(this._orient))) || 0; } catch (_) {}
    if (saved === this._cols) return;
    if (saved > 0) {
      const delta = this._cols - saved;
      for (const pageId of Object.keys(this.layouts)) {
        const oldL = this.layouts[pageId], newL = {};
        for (const [k, w] of Object.entries(oldL)) {
          const [c, r] = k.split(',').map(Number);
          const nc = Math.max(1, Math.min(this._cols, c + delta));
          const nr = Math.max(1, Math.min(this._rows, r));    // → ge_grid.md#nr
          newL[_cellKey(nc, nr)] = w;
        }
        this.layouts[pageId] = newL;
      }
      this.debugPos.c = Math.max(1, Math.min(this._cols, this.debugPos.c + delta));    // → ge_grid.md#migratecols
      try { localStorage.setItem(K_DEBUGPOS(this._orient), JSON.stringify(this.debugPos)); } catch (_) {}
      this._save();
      console.log(`[GuiEditor] columns ${saved} \u2192 ${this._cols}: layouts shifted ${this._cols - saved > 0 ? '+' : ''}${this._cols - saved} to stay on their tracks`);
    }
    try { localStorage.setItem(K_COLS(this._orient), String(this._cols)); } catch (_) {}
  },

  _leftPad() {
    if (this._left0 != null) return this._left0;    // → ge_grid.md#leftpad
    const content = this._cols * this._cell + (this._cols - 1) * this._gap;
    const vw = (typeof window !== 'undefined' && window.innerWidth) || 360;
    return vw - this._safe - content;
  },

  _topPad() { return this._top0 ?? this._safe; },

  _cellPx(c, r) {
    const pitch = this._cell + this._gap;
    return { x: this._leftPad() + (c - 1) * pitch, y: this._topPad() + (r - 1) * pitch };
  },

  _cellAt(x, y) {
    const pitch = this._cell + this._gap;
    const c = Math.floor((x - this._leftPad()) / pitch) + 1;
    const r = Math.floor((y - this._topPad()) / pitch) + 1;
    if (c < 1 || r < 1 || c > this._cols || r > this._rows) return null;
    return { c, r };
  },

  clusterRole(i, j, W, H = W) {
    // → ge_grid.md#clusterrole
    const pi = (W % 2 === 1) ? (W - 1) / 2 : 0;
    const pj = (H % 2 === 1) ? (H - 1) / 2 : 0;
    if (i === pi && j === pj) return { role: 'prime', strength: 0 };
    const dx = Math.sign(i - pi), dy = Math.sign(j - pj);
    const role = (dy < 0 ? 'N' : dy > 0 ? 'S' : '') + (dx < 0 ? 'W' : dx > 0 ? 'E' : '') || 'prime';
    const strength = Math.max(Math.abs(i - pi), Math.abs(j - pj));
    return { role, strength };
  },

};
