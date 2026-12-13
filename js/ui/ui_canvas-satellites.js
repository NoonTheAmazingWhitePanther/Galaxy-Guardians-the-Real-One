// → ui_canvas-satellites.md#file
// @role: the satellites, drawn on canvas and not HTML (§8). That removes the exception rather than managing it: HTML is always native touch, canvas is always AimsCast. A rendering migration, not a redesign
import { DEBUG_STATE }  from '../debug/de_state.js';
import { LONG_PRESS_MS } from '../buttons/bu_button-registry.js';
import { DebugRouter }  from '../debug/de_router.js';
import { PaintingState } from '../paint/pt_painting-state.js';
import { ZoomEnhancer }  from './ui_zoom-enhancer.js';
import { AimsEdge }      from '../input/maps/static/ma_aims-edge.js';
import { SunSpread }     from './ui_sun-spread.js';
import { ButtonRebind }  from '../debug/de_button-rebind.js';
import { Bake } from './ui_bake.js';
import { FpsPiano }      from '../debug/de_fps-piano.js';

const HOLD_MS = LONG_PRESS_MS;    // → ui_canvas-satellites.md#hold-ms

// → ui_canvas-satellites.md#cssvars
function _cssVars() {
  const cs = getComputedStyle(document.documentElement);
  const safe = parseFloat(cs.getPropertyValue('--safe')) || 16;
  const pad  = parseFloat(cs.getPropertyValue('--pad-size')) || 44;
  return { safe, pad };
}

// → ui_canvas-satellites.md#anchors
function _anchors(safe, pad) {
  const rightX = window.innerWidth - safe - pad / 2;
  return {
    dbg:   { x: safe + pad / 2, y: safe + 1.5 * pad },
    aims:  { x: rightX,         y: safe + 3.5 * pad + 12 },
    paint: { x: rightX,         y: safe + 4.5 * pad + 18 },
  };
}

// → ui_canvas-satellites.md#obstacle-ids
const _OBSTACLE_IDS = ['debug-btn', 'selection-btn', 'aims-btn', 'painting-btn', 'info-btn',
                       'pan-pad', 'fpsCounter', 'bench-btn', 'bench-info', 'ui',
                       'zoom-bar', 'speed-bar'];
function _obstacles() {
  const out = [];
  for (const id of _OBSTACLE_IDS) {
    const el = document.getElementById(id);
    if (!el) continue;
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) out.push({ left: r.left, top: r.top, right: r.right, bottom: r.bottom });
  }
  return out;
}

// → ui_canvas-satellites.md#layoutkey
let _layoutKey = '';
let _layout = new Map();
function _resolveLayout(safe, pad) {
  const key = `${safe}|${pad}|${window.innerWidth}|${window.innerHeight}`;
  if (key === _layoutKey) return _layout;
  _layout = SunSpread.place(
    _anchors(safe, pad),
    _sats.map(d => ({ id: d.id, family: d.family })),
    {
      screenW: window.innerWidth,
      screenH: window.innerHeight,
      size: pad / 3,
      radius: 1.050 * pad,
      anchorHalf: pad / 2,
      gap: 4,
      obstacles: _obstacles(),
    }
  );
  _layoutKey = key;
  return _layout;
}

// → ui_canvas-satellites.md#sats
const _sats = [
  { id: 'dbg-closeall', family: 'dbg', icon: '▦',
    isActive: () => DebugRouter.masterEnabled && !DebugRouter._consoleMode,
    onTap: () => { window._TetrisFan?.toggle(DebugRouter); } },
  { id: 'dbg-reset', family: 'dbg', icon: '↶',
    isActive: () => DebugRouter.masterEnabled && !DebugRouter._consoleMode,
    onTap: () => DebugRouter.undo(),
    onHold: () => DebugRouter.resetAllToProfile() },
  { id: 'dbg-arrange', family: 'dbg', icon: '⊞',
    isActive: () => DebugRouter.masterEnabled && !DebugRouter._consoleMode,
    onTap: () => DebugRouter.toggleGridSnap() },
  { id: 'dbg-expand', family: 'dbg', icon: '⛶',
    isActive: () => DebugRouter.masterEnabled && !DebugRouter._consoleMode,
    onTap: () => DebugRouter.expandAll() },
  { id: 'dbg-glasses', family: 'dbg', icon: '👓',
    isActive: () => DebugRouter.masterEnabled && !DebugRouter._consoleMode,
    onTap: () => DebugRouter.cycleRatio() },
  { id: 'dbg-factory', family: 'dbg', icon: '🔴',
    isActive: () => DebugRouter.masterEnabled && !DebugRouter._consoleMode,
    onTap: () => { window.AutoTuner?.factoryReset?.(); } },

  { id: 'aims-sat-refresh', family: 'aims', icon: '↻',
    isActive: () => window._InAims?.enabled,
    onTap: () => window._InAims?.refresh() },
  { id: 'aims-sat-showmap', family: 'aims', icon: '🗺️',
    isActive: () => window._InAims?.enabled,
    onTap: () => window._InAims?.toggleShowMap() },
  { id: 'aims-sat-zoom', family: 'aims', icon: '🔍',
    isActive: () => window._InAims?.enabled,
    onTap: () => ZoomEnhancer.toggle() },
  { id: 'aims-sat-mirror', family: 'aims', icon: '⇄',
    isActive: () => window._InAims?.enabled,
    isOn: () => AimsEdge.automate || AimsEdge.mode !== 'normal',
    onTap: () => AimsEdge.cycleMode(),
    onHold: () => AimsEdge.toggleAutomate() },

  { id: 'paint-sat-pause', family: 'paint', icon: '⏸',
    isActive: () => PaintingState.enabled,
    isOn: () => PaintingState.pauseWhilePainting,
    onTap: () => PaintingState.togglePauseWhilePainting() },
  { id: 'paint-sat-spray', family: 'paint', icon: '💨',
    isActive: () => PaintingState.enabled,
    isOn: () => PaintingState.spray.enabled,
    onTap: () => PaintingState.toggleSpray(),
    onHold: () => PaintingState.cycleSpread() },
  { id: 'paint-sat-size', family: 'paint', icon: '📏',
    isActive: () => PaintingState.enabled,
    onTap: () => window.Sim?.resetBrushOverrides?.() },
];

// → ui_canvas-satellites.md#downsat
let _downSat = null, _downAt = 0, _held = false, _holdTimer = null;

function _visibleSats() {
  const { safe, pad } = _cssVars();
  const layout = _resolveLayout(safe, pad);
  const out = [];
  for (const def of _sats) {
    // → ui_canvas-satellites.md#visiblesats
    try {
      if (!def.isActive()) continue;
      const rect = layout.get(def.id);
      if (rect) out.push({ def, rect });
    } catch (err) {
      console.error(`[CanvasSatellites] "${def.id}" isActive()/layout threw — skipped, not blocking the rest:`, err);
    }
  }
  return out;
}

function _hitTest(x, y) {
  // → ui_canvas-satellites.md#hittest
  const vis = _visibleSats();
  for (let i = vis.length - 1; i >= 0; i--) {
    const { def, rect } = vis[i];
    const dx = x - rect.cx, dy = y - rect.cy;
    if (Math.abs(dx) <= rect.w / 2 && Math.abs(dy) <= rect.h / 2) return def;
  }
  return null;
}

export const CanvasSatellites = {
  // → ui_canvas-satellites.md#canvassatellites
  getRect(id) {
    for (const { def, rect } of _visibleSats()) {
      if (def.id === id) return { left: rect.cx - rect.w / 2, top: rect.cy - rect.h / 2, right: rect.cx + rect.w / 2, bottom: rect.cy + rect.h / 2, width: rect.w, height: rect.h };
    }
    return null;
  },

  familyBottom(family) {
    const { safe, pad } = _cssVars();
    let max = null;
    for (const r of _resolveLayout(safe, pad).values()) {
      if (r.family !== family) continue;
      const b = r.cy + r.h / 2;
      if (max === null || b > max) max = b;
    }
    return max;
  },

  candidates() {
    return _visibleSats().map(({ def, rect }) => ({
      type: 'satellite',
      satellite: def,
      rect: { left: rect.cx - rect.w / 2, top: rect.cy - rect.h / 2, width: rect.w, height: rect.h },
      depth: 2
    }));
  },

  fireTap(def) {
    // → ui_canvas-satellites.md#firetap
    if (ButtonRebind.run(def.id, 'tap')) return;
    if (def.onTap) {
      try { def.onTap(); } catch (e) { console.error(`[CanvasSatellites] ${def.id} onTap error:`, e); }
      return;
    }
    ButtonRebind.offer(def, 'tap');
  },

  handleDown(e) {
    // → ui_canvas-satellites.md#handledown
    if (FpsPiano.handleDown(e)) {
      if (e.cancelable) e.preventDefault();
      if (e.stopPropagation) e.stopPropagation();
      return true;
    }
    if (ButtonRebind.handleDown(e)) {
      if (e.cancelable) e.preventDefault();
      if (e.stopPropagation) e.stopPropagation();
      return true;
    }
    const hit = _hitTest(e.clientX, e.clientY);
    if (!hit) return false;
    _downSat = hit; _downAt = performance.now(); _held = false;
    clearTimeout(_holdTimer);
    _holdTimer = setTimeout(() => {
      _held = true;
      if (ButtonRebind.run(hit.id, 'hold')) return;
      if (hit.onHold) {
        try { hit.onHold(); } catch (err) { console.error(`[CanvasSatellites] ${hit.id} onHold error:`, err); }
        return;
      }
      ButtonRebind.offer(hit, 'hold');
    }, HOLD_MS);
    if (e.cancelable) e.preventDefault();
    if (e.stopPropagation) e.stopPropagation();
    return true;
  },

  handleMove(e) {
    // → ui_canvas-satellites.md#handlemove
    if (FpsPiano.handleMove(e)) {
      if (e.cancelable) e.preventDefault();
      if (e.stopPropagation) e.stopPropagation();
      return true;
    }
    return !!_downSat;
  },

  handleUp(e) {
    if (FpsPiano.handleUp(e)) {
      if (e.cancelable) e.preventDefault();
      if (e.stopPropagation) e.stopPropagation();
      return true;
    }
    if (!_downSat) return false;
    clearTimeout(_holdTimer);
    if (!_held) this.fireTap(_downSat);
    _downSat = null; _held = false;
    return true;
  },

  render(ctx) {
    const s = DEBUG_STATE.style;
    const dpr = DEBUG_STATE.dpr || 1;
    const sats = _visibleSats();

    // → ui_canvas-satellites.md#render
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    let sig = `${dpr}|${s.bg}|${s.border}|${s.textDim}|${s.font}`;
    for (const { def, rect } of sats) {
      const w = rect.w * dpr, h = rect.h * dpr;
      const x = rect.cx * dpr - w / 2, y = rect.cy * dpr - h / 2;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x + w > maxX) maxX = x + w;
      if (y + h > maxY) maxY = y + h;
      let on = false;
      try { on = !!def.isOn?.(); } catch (_) {}
      sig += `|${def.id},${def.icon},${on ? 1 : 0},${x | 0},${y | 0},${w | 0},${h | 0}`;
    }

    if (sats.length) {
      const pad = 2 * dpr;
      minX = Math.floor(minX - pad); minY = Math.floor(minY - pad);
      const bw = Math.ceil(maxX + pad - minX), bh = Math.ceil(maxY + pad - minY);

      const layer = Bake.layer('satellites', sig, bw, bh, (bctx) => {
        bctx.font = `${9 * dpr}px ${s.font}`;
        bctx.textAlign = 'center';
        bctx.textBaseline = 'middle';
        for (const { def, rect } of sats) {
          try {
            const on = def.isOn?.();
            const w = rect.w * dpr, h = rect.h * dpr;
            const cx = rect.cx * dpr - minX, cy = rect.cy * dpr - minY;
            const x = cx - w / 2, y = cy - h / 2;

            bctx.beginPath();
            bctx.roundRect(x, y, w, h, 6 * dpr);
            bctx.fillStyle = on ? 'rgba(30, 80, 50, 0.9)' : s.bg;
            bctx.fill();
            bctx.strokeStyle = on ? 'rgba(130, 255, 160, 0.5)' : s.border;
            bctx.lineWidth = 1 * dpr;
            bctx.stroke();

            bctx.fillStyle = on ? 'rgba(130, 255, 160, 0.95)' : s.textDim;
            bctx.fillText(def.icon, cx, cy + 0.5 * dpr);
          } catch (err) {
            console.error(`[CanvasSatellites] "${def.id}" failed to draw \u2014 skipped, not blocking the rest:`, err);
          }
        }
      });

      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(layer, minX, minY);
      ctx.restore();
    }

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    try { FpsPiano.render(ctx); }
    catch (err) { console.error('[CanvasSatellites] fps piano draw failed:', err); }
    try { ButtonRebind.render(ctx); }
    catch (err) { console.error('[CanvasSatellites] rebind popup draw failed:', err); }
    ctx.restore();
  }
};

export default CanvasSatellites;
