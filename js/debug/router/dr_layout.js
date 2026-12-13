// → dr_layout.md#file
// @role: layout history, undo/redo, ratios, resets. A part of DebugRouter, assembled by the barrel
import { ManualOverrides } from '../../core/co_governor.js';
import { GovernorProfiles } from '../../core/governors/go_governor-profiles.js';
import { UpdateFeed } from '../../ui/ui_update-feed.js';
import { PhysicsCounter } from '../de_physics-counter.js';

export const layout = {
  _layHist: [],

  _layPtr: -1,

  snapshotLayout() {
    const snap = {};
    for (const p of this.panels) {
      snap[p.id] = { x: p.x, y: p.y, minimized: !!p.minimized, shrunk: !!p.shrunk,
                     contentScale: p.contentScale || 1 };
    }
    // → dr_layout.md#snapshotlayout
    this._layHist.length = this._layPtr + 1;
    this._layHist.push(snap);
    if (this._layHist.length > 60) this._layHist.shift();
    this._layPtr = this._layHist.length - 1;
  },

  _applyLayout(snap) {
    if (!snap) return;
    for (const p of this.panels) {
      const r = snap[p.id];
      if (!r) continue;
      p.x = r.x; p.y = r.y;
      p.minimized = r.minimized; p.shrunk = r.shrunk;
      p.contentScale = r.contentScale;
      p._chromeDirty = true;
    }
    this._dockShrunk();
    this._rebuildAimsMap();
  },

  undoLayout(toStart = false) {
    if (this._layHist.length === 0) return;
    this._layPtr = toStart ? 0 : Math.max(0, this._layPtr - 1);
    this._applyLayout(this._layHist[this._layPtr]);
    try { window.UpdateFeed?.push(toStart ? 'LAYOUT → SESSION START' : 'LAYOUT UNDO'); } catch (_) {}
  },

  redoLayout(toFirstRecorded = false) {
    if (this._layHist.length === 0) return;
    this._layPtr = toFirstRecorded ? 0 : Math.min(this._layHist.length - 1, this._layPtr + 1);
    this._applyLayout(this._layHist[this._layPtr]);
    try { window.UpdateFeed?.push(toFirstRecorded ? 'LAYOUT → FIRST RECORDED' : 'LAYOUT REDO'); } catch (_) {}
  },

  // → dr_layout.md#layout

  undo() {
    const now = (typeof performance !== 'undefined') ? performance.now() : Date.now();
    if (now - (this._lastUndo || 0) < 150) return;    // → dr_layout.md#undo
    this._lastUndo = now;
    if (ManualOverrides.undo()) {
      for (const panel of this.panels) panel._chromeDirty = true;
    }
  },

  clampAllToViewport() {
    const vw = (typeof window !== 'undefined' && window.innerWidth)  || 360;
    const vh = (typeof window !== 'undefined' && window.innerHeight) || 640;
    const GRAB = 56;    // → dr_layout.md#grab
    for (const p of this.panels) {
      if (!p) continue;
      if (!Number.isFinite(p.x)) p.x = 16;
      if (!Number.isFinite(p.y)) p.y = 80;
      p.x = Math.max(8 - 0, Math.min(vw - GRAB, p.x));
      p.y = Math.max(8,     Math.min(vh - GRAB, p.y));
    }
  },

  cycleRatio() {
    const cur = ManualOverrides.psOverall?.value ?? 2;
    const next = cur < 1.5 ? 2 : (cur < 2.5 ? 3 : 1);
    ManualOverrides.set('psOverall', next);
    for (const p of this.panels) p._chromeDirty = true;
    try { window._ConsoleView?.setScale(next); } catch (_) {}
    try { window.UpdateFeed?.push(`GLASSES ×${next}`); } catch (_) {}
    this._rebuildAimsMap();
  },

  expandAll() {
    const allAlreadyExpanded = this.panels.every(p =>
      !p.visible || (!p.minimized && !p.shrunk));
    for (const p of this.panels) {
      if (!p.visible) continue;
      if (allAlreadyExpanded) {
        p.minimized = true;
      } else {
        p.minimized = false;
        p.shrunk = false;
        p._userW = null;    p._userH = null;
        p._userMinW = null; p._userMinH = null;
        // → dr_layout.md#expandall
        p.contentScale = 1;
        p._collapsedSections?.clear?.();
      }
      p._chromeDirty = true;
    }
    this._rebuildAimsMap();
  },

  resetAll() {
    PhysicsCounter.reset();
  },

  resetAllToProfile() {
    const now = (typeof performance !== 'undefined') ? performance.now() : Date.now();
    if (now - (this._lastReset || 0) < 200) return;
    this._lastReset = now;
    ManualOverrides._suppressUndo = true;             // → dr_layout.md#resetalltoprofile
    try {
      ManualOverrides.resetAllVariables();
      const p = GovernorProfiles.activeProfile;        // → dr_layout.md#p
      if (p) GovernorProfiles.applyProfile(p);
    } finally {
      ManualOverrides._suppressUndo = false;
      ManualOverrides.clearUndo();
    }
    for (const panel of this.panels) panel._chromeDirty = true;
  },

  toggleGridSnap() {
    const g = ManualOverrides.panelGridSize;
    if (!g) return;
    if (g.value > 0) { this._lastGrid = g.value; g.value = 0; }
    else             { g.value = this._lastGrid || 8; }
    g.isManual = true;
  },

  _rebuildAimsMap() {
    try { window._InAims?.syncDebugPanels(); } catch (_) {}
  },

};
