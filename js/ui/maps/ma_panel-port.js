// → ma_panel-port.md#file
// @role: THE PANEL PORT — a viewport carrying CANVAS panels inside an HTML grid cell. THE CROSSING, RESOLVED: a button is a hit-target and belongs to the layout; a panel is a live drawing and belongs to the canvas. Not one axis, two

import { DEBUG_STATE } from '../../debug/de_state.js';
import { DebugRenderer } from '../../rendering/re_debug-renderer.js';
import { MsProbe } from '../../core/co_ms-probe.js';

const PAD        = 6;       // → ma_panel-port.md#pad
const SCALE_MIN  = 0.15;
const SCALE_MAX  = 3.0;
const GROUP_GAP  = 8;       // → ma_panel-port.md#group-gap

export const PanelPort = {
  _cv: null,
  _ctx: null,
  _wrap: null,
  _wCss: 0,
  _hCss: 0,
  _dpr: 1,

  // → ma_panel-port.md#panelport
  _ids: [],
  _mode: 'fit',
  _scale: 1,
  _offX: 0,
  _offY: 0,
  _arrange: 'keep',

  _held: [],
  _warned: false,

  claim(canvas, cssW, cssH, ids) {
    this._cv   = canvas;
    this._wrap = canvas.parentElement || null;
    this._wCss = Math.max(1, cssW | 0);
    this._hCss = Math.max(1, cssH | 0);
    this._ids  = Array.isArray(ids) ? ids.slice() : [];
    // → ma_panel-port.md#claim
    this._dpr  = Math.min(2, window.devicePixelRatio || 1);
    canvas.width  = Math.round(this._wCss * this._dpr);
    canvas.height = Math.round(this._hCss * this._dpr);
    this._ctx = canvas.getContext('2d');
    this._markHeld(true);
    return true;
  },

  release() {
    this._markHeld(false);
    this._cv = null; this._ctx = null; this._wrap = null; this._held = [];
  },

  get hosted() { return !!this._ctx; },

  _router() { return window._DebugRouter || null; },

  _resolve() {
    const R = this._router();
    if (!R || !Array.isArray(R.panels)) return [];
    if (!this._ids.length) return R.panels.filter(p => p.visible);
    const want = new Set(this._ids);
    return R.panels.filter(p => want.has(p.id) && p.visible);
  },

  _markHeld(on) {
    const R = this._router();
    if (!R || !Array.isArray(R.panels)) return;
    if (!on) { for (const p of R.panels) p._ported = false; return; }
    const held = new Set(this._resolve().map(p => p.id));
    for (const p of R.panels) p._ported = held.has(p.id);
  },

  setMembers(ids) {
    this._ids = Array.isArray(ids) ? ids.slice() : [];
    this._markHeld(true);
  },

  setMode(m)    { this._mode = (m === 'manual') ? 'manual' : 'fit'; },
  setArrange(a) { this._arrange = (a === 'grid') ? 'grid' : 'keep'; },
  setScale(s)   { this._scale = Math.max(SCALE_MIN, Math.min(SCALE_MAX, +s || 1)); this._mode = 'manual'; },

  _sizeOf(p) {
    let w = p.w || 120, h = p.h || 56;
    try {
      const L = p.computeLayout(p._cachedData ?? {});
      if (L && Number.isFinite(L.w) && Number.isFinite(L.h)) { w = L.w; h = L.h; }
    } catch (_) {}
    return { w, h };
  },

  _box(list) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const p of list) {
      const { w, h } = this._sizeOf(p);
      if (p.x < minX) minX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.x + w > maxX) maxX = p.x + w;
      if (p.y + h > maxY) maxY = p.y + h;
    }
    if (!Number.isFinite(minX)) return { x: 0, y: 0, w: 1, h: 1 };
    return { x: minX, y: minY, w: Math.max(1, maxX - minX), h: Math.max(1, maxY - minY) };
  },

  _arrangeGrid(list) {
    const aspect = this._wCss / Math.max(1, this._hCss);
    let rowW = 0, rowH = 0, x = 0, y = 0, widest = 0;
    // → ma_panel-port.md#arrangegrid
    let area = 0;
    for (const p of list) { const s = this._sizeOf(p); area += s.w * s.h; }
    const target = Math.sqrt(Math.max(1, area) * aspect);
    for (const p of list) {
      const { w, h } = this._sizeOf(p);
      if (rowW > 0 && rowW + GROUP_GAP + w > target) { x = 0; y += rowH + GROUP_GAP; rowW = 0; rowH = 0; }
      p.x = x; p.y = y;
      x += w + GROUP_GAP; rowW += (rowW ? GROUP_GAP : 0) + w;
      if (h > rowH) rowH = h;
      if (rowW > widest) widest = rowW;
      p._chromeDirty = true;
    }
  },

  render() {
    if (!this._ctx) return;
    MsProbe.call('render.panelPort', () => this._renderInner());
  },

  _renderInner() {
    const ctx = this._ctx;
    const list = this._resolve();
    this._held = list;
    this._markHeld(true);

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this._cv.width, this._cv.height);
    if (!list.length) return;

    if (this._arrange === 'grid') this._arrangeGrid(list);

    const box   = this._box(list);
    const availW = Math.max(1, this._wCss - PAD * 2);
    const availH = Math.max(1, this._hCss - PAD * 2);

    if (this._mode === 'fit') {
      this._scale = Math.max(SCALE_MIN, Math.min(SCALE_MAX,
        Math.min(availW / box.w, availH / box.h)));
    }
    const s = this._scale;
    // → ma_panel-port.md#renderinner
    this._offX = PAD + (availW - box.w * s) / 2 - box.x * s;
    this._offY = PAD + (availH - box.h * s) / 2 - box.y * s;

    const d = this._dpr;
    ctx.setTransform(d * s, 0, 0, d * s, this._offX * d, this._offY * d);
    for (const p of list) {
      try { DebugRenderer.renderPanel(ctx, p, p._cachedData ?? {}); }
      catch (err) {
        if (!this._warned) { this._warned = true; console.error('[PanelPort] renderPanel failed:', err?.stack || err); }
      }
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  },

  toPanelSpace(clientX, clientY) {
    if (!this._cv) return null;
    const r = this._cv.getBoundingClientRect();
    const s = this._scale || 1;
    return {
      x: (clientX - r.left - this._offX) / s,
      y: (clientY - r.top  - this._offY) / s,
    };
  },

  pick(px, py) {
    for (let i = this._held.length - 1; i >= 0; i--) {
      const p = this._held[i];
      let L = null;
      try { L = p.computeLayout(p._cachedData ?? {}); } catch (_) { continue; }
      if (!L) continue;
      if (px >= p.x && py >= p.y && px <= p.x + L.w && py <= p.y + L.h) return { panel: p, layout: L };
    }
    return null;
  },

  pointerDown(clientX, clientY) {
    const pt = this.toPanelSpace(clientX, clientY); if (!pt) return false;
    const hit = this.pick(pt.x, pt.y); if (!hit) return false;
    this._drag = hit;
    try { hit.panel.handlePointerDown(pt.x, pt.y, hit.layout); } catch (_) {}
    return true;
  },
  pointerMove(clientX, clientY) {
    if (!this._drag) return false;
    const pt = this.toPanelSpace(clientX, clientY); if (!pt) return false;
    try { this._drag.panel.handlePointerMove(pt.x, pt.y, this._drag.layout); } catch (_) {}
    return true;
  },
  pointerUp(clientX, clientY) {
    if (!this._drag) return false;
    const pt = this.toPanelSpace(clientX, clientY);
    try { this._drag.panel.handlePointerUp(pt?.x ?? 0, pt?.y ?? 0, this._drag.layout); } catch (_) {}
    this._drag = null;
    return true;
  },
  _drag: null,
};

if (typeof window !== 'undefined') window._PanelPort = PanelPort;
export default PanelPort;
