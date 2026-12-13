// → ge_layout.md#file
// @role: layout books — defaults, approve/revert, cleaning. A part of GuiEditor, assembled by the barrel
import { KEY_ORDER, KEY_ROWS } from '../../../input/in_virtual-keyboard.js';
import { PAGES, _cellKey, _permanentIds } from './ge_util.js';
import { pageById } from '../ma_page-contexts.js';

export const layout = {
  _placeFirstFree(layout, o) {
    const { W, H } = this._wh(o);
    const free = (c, r) => {
      if (c < 1 || r < 1 || c + W - 1 > this._cols || r + H - 1 > this._rows) return false;
      for (const [k, w] of Object.entries(layout)) {
        const [oc, or] = k.split(',').map(Number);
        const oh = this._wh(w);
        if (c < oc + oh.W && oc < c + W && r < or + oh.H && or < r + H) return false;
      }
      return true;
    };
    for (let r = 1; r <= this._rows; r++) for (let c = 1; c <= this._cols; c++) {
      if (free(c, r)) { layout[_cellKey(c, r)] = o; return; }
    }
  },

  _pageLayout() { return this.layoutFor(PAGES[this.page].id); },

  // → ge_layout.md#layout

  layoutFor(id) {
    const layout = (this.layouts[id] = this.layouts[id] || {});
    if (!Object.keys(layout).length) {
      Object.assign(layout, this._defaultLayout(id));
      this._save();
    }
    this._ensurePermanent(layout);
    // → ge_layout.md#layoutfor
    const p = this.debugPos;
    const want = _cellKey(p.c, p.r);
    const at = layout[want];
    if (!at || at.id !== 'debug' || at.w !== p.w ||
        Object.entries(layout).some(([k, w]) => w.id === 'debug' && k !== want)) {
      const bumped = [];
      for (const [k, w] of Object.entries(layout)) {
        if (w.id === 'debug') { delete layout[k]; continue; }
        const [oc, or] = k.split(',').map(Number);
        const { W, H } = this._wh(w);
        if (p.c < oc + W && oc < p.c + p.w && p.r < or + H && or < p.r + p.w) { delete layout[k]; bumped.push(w); }
      }
      layout[want] = { id: 'debug', w: p.w };
      for (const o of bumped) this._placeFirstFree(layout, o);
      this._save();
    }
    return layout;
  },

  _defaultLayout(pageId) {
    const C = this._cols;
    const L = {};
    const put = (c, r, id) => { L[_cellKey(c, r)] = { id, w: 1 }; };
    // → ge_layout.md#defaultlayout
    L[_cellKey(this.debugPos.c, this.debugPos.r)] = { id: 'debug', w: this.debugPos.w };
    put(1, 3, 'fps-piano');
    put(1, 4, 'benchmark');
    put(C, 1, 'pan');
    // → ge_layout.md#piano-page-default
    // THE PIANO PAGE OPENS WITH ITS FOUR TABS ALREADY PLACED. An empty page is
    // indistinguishable from a broken one — the check list spent eleven
    // artifacts proving that — so this page arrives showing the four buttons
    // that are the whole reason it exists.
    if (pageById(pageId)?.context === 'piano') {
      // The four tab buttons, 1x1 each.
      put(1, 3, 'piano-fps');
      put(1, 4, 'piano-physics');
      put(1, 5, 'piano-input');
      put(1, 6, 'piano-texture');
      // The board, grown, because at 1x1 it draws below its own minimum and
      // says so instead of drawing — a page that opens showing an error is
      // worse than one that opens showing the thing.
      L[_cellKey(2, 3)] = { id: 'piano:board', w: 4, h: 3 };
      // The three clocks side by side. This arrangement is the argument for
      // the page: the Piano window draws ONE tab at a time, so three clocks
      // together is a reading that cannot be had anywhere else.
      L[_cellKey(2, 6)] = { id: 'piano:physics', w: 2, h: 2 };
      L[_cellKey(4, 6)] = { id: 'piano:input',   w: 2, h: 2 };
      L[_cellKey(2, 8)] = { id: 'piano:texture', w: 2, h: 2 };
      L[_cellKey(4, 8)] = { id: 'piano:header',  w: 2, h: 1 };
      put(C, 1, 'pan');
      return L;
    }
    // → ge_layout.md#flow-page-default
    // THE FLOW PAGE OPENS SHOWING THE GRAPH AND THE SENTENCE. Same ruling as the
    // Piano page: an empty page is indistinguishable from a broken one, and this
    // page's whole claim is that it tells you something at a glance. It opens
    // telling you something.
    //
    // The graph is 4x6 because at anything smaller the thirty-one rows draw
    // below one pixel each and the picture becomes a gradient. The verdict is
    // 4x1 and sits ABOVE it — the sentence is the deliverable, the picture is
    // the evidence, and they are read in that order.
    if (pageById(pageId)?.context === 'flow') {
      L[_cellKey(1, 3)] = { id: 'flow:verdict', w: 4, h: 1 };
      L[_cellKey(1, 4)] = { id: 'flow:graph',   w: 4, h: 6 };
      put(C, 1, 'pan');
      put(C, 2, 'info');
      return L;
    }
    // \u2192 ge_layout.md#defaults-by-context
    // WHICH SET OF BUTTONS A PAGE OPENS WITH IS A QUESTION ABOUT ITS CONTEXT,
    // and it used to be answered by reading the id for the letters 'sel-'. That
    // held only while every selection page happened to be spelled that way; the
    // Selection Default is spelled 'ctx-selection' and would have opened with
    // the wrong buttons. The page already declares its context \u2014 ask it.
    const P = pageById(pageId);
    const ctx = P?.context || null;
    let r = 2;
    if (ctx === 'selection') {
      put(C, r++, 'selection.box'); put(C, r++, 'selection.polygon'); put(C, r++, 'selection.pointer');
    } else put(C, r++, 'selection');
    if (ctx === 'inaims') {
      put(C, r++, 'aims.trackpad'); put(C, r++, 'aims.joystick'); put(C, r++, 'aims.offset');
    } else put(C, r++, 'aims');
    put(C, r++, 'painting');
    put(C, r++, 'info');
    return L;
  },

  approve() {
    this._snap = JSON.stringify(this.layouts);
    this._save();
    try { window.UpdateFeed?.push('Layout approved — this is the new baseline'); } catch (_) {}
    return true;
  },

  revert() {
    try { this.layouts = JSON.parse(this._snap || '{}'); } catch (_) { this.layouts = {}; }
    this._save(); this._sealSizing(); this._closeDrop(); this._closeSats(); this._render();
    try { window.UpdateFeed?.push('Reverted to the approved baseline'); } catch (_) {}
    return true;
  },

  defaultsPage() {
    const id = PAGES[this.page].id;
    const host = this._cellsHost;
    if (host) for (const el of host.querySelectorAll('[data-key]')) el.classList.add('gg-hidden');
    setTimeout(() => {
      this.layouts[id] = this._defaultLayout(id);
      this._save(); this._closeDrop(); this._closeSats(); this._sealSizing(); this._render();
      try { window.UpdateFeed?.push(`Page returned to DEFAULTS — ${PAGES[this.page].title}`); } catch (_) {}
    }, 230);
    return true;
  },

  _placeKeyboard(c0, r0, mode = 'fit') {
    const layout = this._pageLayout();
    const taken = (c, r) => {
      for (const [k, w] of Object.entries(layout)) {
        const [oc, or] = k.split(',').map(Number);
        const { W, H } = this._wh(w);
        if (c >= oc && c < oc + W && r >= or && r < or + H) return true;
      }
      return false;
    };
    // → ge_layout.md#placekeyboard
    let rowsToLay;
    if (mode === 'qwerty') rowsToLay = KEY_ROWS;
    else {
      const width = Math.max(1, this._cols - (c0 - 1));
      rowsToLay = [];
      for (let i = 0; i < KEY_ORDER.length; i += width) rowsToLay.push(KEY_ORDER.slice(i, i + width));
    }

    let placed = 0, skipped = 0, clipped = 0;
    for (let ri = 0; ri < rowsToLay.length; ri++) {
      const r = r0 + ri;
      if (r > this._rows) { clipped += rowsToLay[ri].length; continue; }
      for (let ci = 0; ci < rowsToLay[ri].length; ci++) {
        const c = c0 + ci;
        if (c > this._cols) { clipped++; continue; }
        if (taken(c, r)) { skipped++; continue; }
        layout[_cellKey(c, r)] = { id: `key:${rowsToLay[ri][ci]}`, w: 1 };
        placed++;
      }
    }
    this._save();
    this._render();
    const msg = `Keyboard (${mode}): ${placed} placed` +
      (skipped ? `, ${skipped} skipped (cell taken)` : '') +
      (clipped ? `, ${clipped} off-grid` : '');
    try { window.UpdateFeed?.push(msg); } catch (_) {}
    console.log(`[GuiEditor] ${msg}`);
    return placed;
  },

  _cleanInto(id) {
    const L = {};
    this.layouts[id] = L;
    this._ensurePermanent(L);    // → ge_layout.md#cleaninto
    return L;
  },

  cleanPage() {
    const id = PAGES[this.page].id;
    const host = this._cellsHost;
    if (host) for (const el of host.querySelectorAll('[data-key]')) el.classList.add('gg-hidden');
    setTimeout(() => {
      this._cleanInto(id);
      this._save(); this._closeDrop(); this._closeSats(); this._sealSizing(); this._render();
      try { window.UpdateFeed?.push(`Cleaned page — ${PAGES[this.page].title}`); } catch (_) {}
    }, 230);
  },

  cleanAll() {
    const host = this._cellsHost;
    if (host) for (const el of host.querySelectorAll('[data-key]')) el.classList.add('gg-hidden');
    setTimeout(() => {
      for (const pg of PAGES) this._cleanInto(pg.id);
      this._save(); this._closeDrop(); this._closeSats(); this._sealSizing(); this._render();
      try { window.UpdateFeed?.push(`Cleaned ALL ${PAGES.length} pages`); } catch (_) {}
    }, 230);
  },

  defaultsAll() {
    const host = this._cellsHost;
    if (host) for (const el of host.querySelectorAll('[data-key]')) el.classList.add('gg-hidden');
    setTimeout(() => {
      for (const pg of PAGES) this.layouts[pg.id] = this._defaultLayout(pg.id);
      this._save(); this._closeDrop(); this._closeSats(); this._sealSizing(); this._render();
      try { window.UpdateFeed?.push(`Returned ALL ${PAGES.length} pages to DEFAULTS`); } catch (_) {}
    }, 230);
  },

  _familyCount(layout, pid) {
    return Object.values(layout).filter(w => w.id === pid || w.id.startsWith(pid + '.')).length;
  },

  _ensurePermanent(layout) {
    for (const pid of _permanentIds()) {
      if (this._familyCount(layout, pid) > 0) continue;
      if (pid === 'debug') {    // → ge_layout.md#ensurepermanent
        layout[_cellKey(this.debugPos.c, this.debugPos.r)] = { id: 'debug', w: this.debugPos.w };
        this._save();
        continue;
      }
      const free = (c, r) => {
        for (const [key, w] of Object.entries(layout)) {
          const [oc, or] = key.split(',').map(Number);
          const { W, H } = this._wh(w);
          if (c < oc + W && oc < c + 1 && r < or + H && or < r + 1) return false;
        }
        return true;
      };
      outer:
      for (let r = 1; r <= this._rows; r++) for (let c = 1; c <= this._cols; c++) {
        if (free(c, r)) { layout[_cellKey(c, r)] = { id: pid, w: 1 }; this._save(); break outer; }
      }
    }
  },

};
