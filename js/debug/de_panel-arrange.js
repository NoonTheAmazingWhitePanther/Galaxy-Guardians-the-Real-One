// → de_panel-arrange.md#file
// @role: how a dragged panel comes to rest. ONE knob decides everything: panelGridSize 0 is free roam with overlaps allowed, above 0 snaps the grabbed point and plays Tetris out of any collision
import { ManualOverrides } from '../core/co_governor.js';
import { DEBUG_STATE } from './de_state.js';

const MIN_GAP  = 2;       // → de_panel-arrange.md#min-gap
const SAMPLES  = 5;       // → de_panel-arrange.md#samples
const EASE     = 0.30;    // → de_panel-arrange.md#ease
const STOP_EPS = 0.4;     // → de_panel-arrange.md#stop-eps
const DEF_W    = 120;     // → de_panel-arrange.md#def-w
const DEF_H    = 56;
const EJECT_PASSES = 16;  // → de_panel-arrange.md#eject-passes

export const PanelArrange = {
  _traj: [],               // → de_panel-arrange.md#panelarrange
  _anim: new Map(),
  _raf: null,

  sample(dx, dy) {
    if (!dx && !dy) return;
    this._traj.push({ dx, dy });
    if (this._traj.length > SAMPLES) this._traj.shift();
  },
  clearTraj() { this._traj.length = 0; },

  _avgDir() {
    let sx = 0, sy = 0;
    for (const s of this._traj) { sx += s.dx; sy += s.dy; }
    const m = Math.hypot(sx, sy);
    if (m < 1e-3) return null;
    return { x: sx / m, y: sy / m };
  },

  gridSize() {
    const v = ManualOverrides && ManualOverrides.panelGridSize
      ? ManualOverrides.panelGridSize.value : 48;
    return Number.isFinite(v) ? v : 48;
  },

  _rect(p) { return { x: p.x, y: p.y, w: p.w || DEF_W, h: p.h || DEF_H }; },

  _overlap(a, b) {
    return !(a.x + a.w + MIN_GAP <= b.x ||
             b.x + b.w + MIN_GAP <= a.x ||
             a.y + a.h + MIN_GAP <= b.y ||
             b.y + b.h + MIN_GAP <= a.y);
  },

  settle(panel, panels, grab) {
    const others = (panels || []).filter(p => p !== panel && p.visible !== false);
    const g = this.gridSize();
    let tx = panel.x, ty = panel.y;

    if (g > 0) {
      // → de_panel-arrange.md#settle
      const ax = panel.x + grab.x;
      const ay = panel.y + grab.y;
      tx = Math.round(ax / g) * g - grab.x;
      ty = Math.round(ay / g) * g - grab.y;
      const res = this._eject({ x: tx, y: ty, w: panel.w || DEF_W, h: panel.h || DEF_H }, others);
      tx = res.x; ty = res.y;
    }

    const R  = window._DebugRouter;
    const on = !(R?.masterEnabled && R?._consoleMode);
    const vz = on ? (DEBUG_STATE.viewZoom || 1) : 1;
    const px = on ? (DEBUG_STATE.viewPanX || 0) : 0;
    const py = on ? (DEBUG_STATE.viewPanY || 0) : 0;
    const minX = (0 - px) / vz;
    const minY = (0 - py) / vz;
    const maxX = ((window.innerWidth  || 9999) - px) / vz - 24;
    const maxY = ((window.innerHeight || 9999) - py) / vz - 24;
    tx = Math.max(minX, Math.min(tx, maxX));
    ty = Math.max(minY, Math.min(ty, maxY));

    this.clearTraj();
    this._glide(panel, tx, ty);
  },

  _eject(rect, others) {
    let x = rect.x, y = rect.y;
    const dir = this._avgDir();
    const w = rect.w, h = rect.h;

    for (let pass = 0; pass < EJECT_PASSES; pass++) {
      let moved = false;
      const a = { x, y, w, h };
      for (const o of others) {
        const b = this._rect(o);
        if (!this._overlap(a, b)) continue;

        const useX = dir
          ? Math.abs(dir.x) >= Math.abs(dir.y)
          : (Math.min(a.x + a.w - b.x, b.x + b.w - a.x) <=
             Math.min(a.y + a.h - b.y, b.y + b.h - a.y));

        if (useX) {
          const goLeft = dir ? dir.x > 0 : (a.x < b.x);    // → de_panel-arrange.md#goleft
          x = goLeft ? (b.x - a.w - MIN_GAP) : (b.x + b.w + MIN_GAP);
        } else {
          const goUp = dir ? dir.y > 0 : (a.y < b.y);      // → de_panel-arrange.md#goup
          y = goUp ? (b.y - a.h - MIN_GAP) : (b.y + b.h + MIN_GAP);
        }
        a.x = x; a.y = y;
        moved = true;
      }
      if (!moved) break;
    }
    return { x, y };
  },

  _glide(panel, tx, ty) {
    this._anim.set(panel, { tx, ty });
    if (!this._raf) this._raf = requestAnimationFrame(() => this._step());
  },
  _step() {
    this._raf = null;
    let finishedAny = false;
    for (const [panel, t] of this._anim) {
      const nx = panel.x + (t.tx - panel.x) * EASE;
      const ny = panel.y + (t.ty - panel.y) * EASE;
      if (Math.abs(t.tx - nx) < STOP_EPS && Math.abs(t.ty - ny) < STOP_EPS) {
        panel.x = t.tx; panel.y = t.ty;
        panel._chromeDirty = true;
        this._anim.delete(panel);
        finishedAny = true;
      } else {
        panel.x = nx; panel.y = ny;
        panel._chromeDirty = true;
      }
    }
    // → de_panel-arrange.md#step
    if (finishedAny) { try { window._InAims?.syncDebugPanels(); } catch (_) {} }
    if (this._anim.size) this._raf = requestAnimationFrame(() => this._step());
  },

  cancel(panel) { if (this._anim.has(panel)) this._anim.delete(panel); },
};

export default PanelArrange;
