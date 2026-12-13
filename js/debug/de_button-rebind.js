// → de_button-rebind.md#file
// @role: THE REBIND OFFER — every button owes a TAP and a LONG HOLD; one that owes neither opens this instead of silently doing nothing. Every option in the picker is a real function verified to exist
import { accent } from './de_ink.js';

const GG_BIND_KEY = 'gg_button_bindings';
const OFFER_MS    = 5000;    // → de_button-rebind.md#offer-ms
const ROWS_VISIBLE = 7;      // → de_button-rebind.md#rows-visible

// → de_button-rebind.md#actions
const ACTIONS = [
  { key: 'piano.toggle',      label: 'FPS Piano — open / close',  fn: () => window._FpsPiano?.toggle?.() },
  { key: 'debug.toggle',      label: 'Debug — open / close',      fn: () => window._DebugRouter?.toggleAll?.() },
  { key: 'debug.expandAll',   label: 'Panels — expand all',       fn: () => window._DebugRouter?.expandAll?.() },
  { key: 'debug.undo',        label: 'Panels — undo layout',      fn: () => window._DebugRouter?.undo?.() },
  { key: 'debug.gridSnap',    label: 'Panels — toggle grid snap', fn: () => window._DebugRouter?.toggleGridSnap?.() },
  { key: 'debug.cycleRatio',  label: 'Panels — cycle ratio',      fn: () => window._DebugRouter?.cycleRatio?.() },
  { key: 'debug.resetProfile',label: 'Panels — reset to profile', fn: () => window._DebugRouter?.resetAllToProfile?.() },
  { key: 'tetris.toggle',     label: 'Tetris fan — open / close', fn: () => window._TetrisFan?.toggle?.(window._DebugRouter) },
  { key: 'gov.min',           label: 'Governor — MIN (floor all)',fn: () => window._GovernorProfiles?.applyProfile?.('MIN') },
  { key: 'gov.balance',       label: 'Governor — BALANCE',        fn: () => window._GovernorProfiles?.applyProfile?.('BALANCE') },
  { key: 'gov.max',           label: 'Governor — MAX',            fn: () => window._GovernorProfiles?.applyProfile?.('MAX') },
  { key: 'tuner.factory',     label: 'Governor — factory reset',  fn: () => window.AutoTuner?.factoryReset?.() },
  { key: 'bench.run',         label: 'Benchmark — run (full)',    fn: () => window._Benchmark?.run?.({ mode: 'FULL' }) },
  { key: 'bench.stop',        label: 'Benchmark — stop',          fn: () => window._Benchmark?.stop?.() },
  { key: 'sim.reset',         label: 'Sim — reset the metaverse',  fn: () => window.Sim?.reset?.() },
  { key: 'aims.refresh',      label: 'AIMS — refresh map',        fn: () => window._InAims?.refresh?.() },
  { key: 'aims.showMap',      label: 'Maps — toggle AIMS overlay',  fn: () => window._MapOverlays?.toggle?.('aims') },
  { key: 'zoom.toggle',       label: 'Zoom enhancer — toggle',    fn: () => window.Sim?.ZoomEnhancer?.toggle?.() },
  { key: 'paint.toggle',      label: 'Painting — toggle',         fn: () => window.Sim?.PaintingState?.toggle?.() },
  { key: 'paint.spray',       label: 'Painting — toggle spray',   fn: () => window.Sim?.PaintingState?.toggleSpray?.() },
  { key: 'paint.resetBrush',  label: 'Painting — reset brush',    fn: () => window.Sim?.resetBrushOverrides?.() },
];

let _bindings = null;

function _load() {
  if (_bindings) return _bindings;
  try { _bindings = JSON.parse(localStorage.getItem(GG_BIND_KEY) || '{}'); }
  catch (_) { _bindings = {}; }
  return _bindings;
}
function _save() {
  try { localStorage.setItem(GG_BIND_KEY, JSON.stringify(_load())); } catch (_) {}
}

// → de_button-rebind.md#ui
const _ui = {
  phase: null,
  def: null,
  gesture: '',
  until: 0,
  scroll: 0,
  _rects: [],
};

function _label(def) { return def?.icon || def?.id || 'this button'; }
function _gestureName(g) { return g === 'hold' ? 'Long Press' : 'Tap'; }

export const ButtonRebind = {

  // → de_button-rebind.md#buttonrebind
  resolve(buttonId, gesture) {
    const key = _load()[`${buttonId}:${gesture}`];
    if (!key) return null;
    const a = ACTIONS.find((x) => x.key === key);
    return a ? a.fn : null;
  },

  run(buttonId, gesture) {
    const fn = this.resolve(buttonId, gesture);
    if (!fn) return false;
    try { fn(); } catch (err) { console.error('[ButtonRebind] bound action failed:', err); }
    return true;
  },

  offer(def, gesture) {
    _ui.phase   = 'offer';
    _ui.def     = def;
    _ui.gesture = gesture;
    _ui.until   = performance.now() + OFFER_MS;
    _ui.scroll  = 0;
  },

  close() { _ui.phase = null; _ui.def = null; _ui._rects = []; },

  get isOpen() { return _ui.phase !== null; },

  tick() {
    if (_ui.phase === 'offer' && performance.now() > _ui.until) this.close();
    return this.isOpen;
  },

  render(ctx) {
    if (!this.tick()) return;
    const W = ctx.canvas.width, H = ctx.canvas.height;
    const dpr = (typeof window !== 'undefined' && window.devicePixelRatio) || 1;
    const S = (n) => n * dpr;                      // → de_button-rebind.md#s
    const font = (px, w = 400) => `${w} ${S(px)}px system-ui, -apple-system, sans-serif`;
    _ui._rects = [];

    const panelW = Math.min(S(300), W * 0.86);
    const rowH   = S(30);

    if (_ui.phase === 'offer') {
      const panelH = S(104);
      const x = (W - panelW) / 2, y = (H - panelH) / 2;
      _chrome(ctx, x, y, panelW, panelH, S);

      const left = performance.now() < _ui.until ? (_ui.until - performance.now()) / 1000 : 0;
      ctx.fillStyle = 'rgba(232,240,255,0.95)';
      ctx.font = font(13, 600);
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.fillText(`${_gestureName(_ui.gesture)} at ${_label(_ui.def)}`, x + S(14), y + S(12));
      ctx.fillStyle = 'rgba(198,214,240,0.72)';
      ctx.font = font(11);
      ctx.fillText('executes nothing. Connect it?', x + S(14), y + S(32));
      ctx.fillStyle = 'rgba(255,180,120,0.85)';
      ctx.fillText(`${left.toFixed(1)}s`, x + panelW - S(46), y + S(12));

      // → de_button-rebind.md#render
      const byW = S(74), byH = S(28), byY = y + panelH - byH - S(12);
      _button(ctx, x + S(14), byY, byW, byH, 'YES', true, S, font);
      _ui._rects.push({ act: 'yes', x: x + S(14), y: byY, w: byW, h: byH });
      _button(ctx, x + S(14) + byW + S(8), byY, byW, byH, 'not now', false, S, font);
      _ui._rects.push({ act: 'close', x: x + S(14) + byW + S(8), y: byY, w: byW, h: byH });
      return;
    }

    const headH = S(34);
    const panelH = headH + rowH * ROWS_VISIBLE + S(10);
    const x = (W - panelW) / 2, y = (H - panelH) / 2;
    _chrome(ctx, x, y, panelW, panelH, S);

    ctx.fillStyle = accent(0.95);
    ctx.font = font(12, 600);
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(`Bind ${_gestureName(_ui.gesture)} → ${_label(_ui.def)}`, x + S(14), y + headH / 2);
    ctx.fillStyle = 'rgba(198,214,240,0.5)';
    ctx.font = font(10);
    ctx.textAlign = 'right';
    ctx.fillText(`${_ui.scroll + 1}-${Math.min(_ui.scroll + ROWS_VISIBLE, ACTIONS.length)}/${ACTIONS.length}`,
                 x + panelW - S(12), y + headH / 2);

    const maxScroll = Math.max(0, ACTIONS.length - ROWS_VISIBLE);
    if (_ui.scroll > maxScroll) _ui.scroll = maxScroll;

    ctx.textAlign = 'left';
    for (let i = 0; i < ROWS_VISIBLE; i++) {
      const a = ACTIONS[_ui.scroll + i];
      if (!a) break;
      const ry = y + headH + i * rowH;
      ctx.fillStyle = (i % 2) ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.06)';
      ctx.fillRect(x + S(8), ry + S(1), panelW - S(16), rowH - S(2));
      ctx.fillStyle = 'rgba(220,232,248,0.9)';
      ctx.font = font(11);
      ctx.fillText(a.label, x + S(16), ry + rowH / 2);
      _ui._rects.push({ act: 'pick', key: a.key, x: x + S(8), y: ry, w: panelW - S(16), h: rowH });
    }

    if (maxScroll > 0) {
      ctx.fillStyle = accent(0.75);
      ctx.font = font(13, 700);
      ctx.textAlign = 'center';
      if (_ui.scroll > 0) {
        ctx.fillText('▲', x + panelW - S(20), y + headH + rowH * 0.5);
        _ui._rects.push({ act: 'up', x: x + panelW - S(34), y: y + headH, w: S(28), h: rowH });
      }
      if (_ui.scroll < maxScroll) {
        ctx.fillText('▼', x + panelW - S(20), y + headH + rowH * (ROWS_VISIBLE - 0.5));
        _ui._rects.push({ act: 'down', x: x + panelW - S(34), y: y + headH + rowH * (ROWS_VISIBLE - 1), w: S(28), h: rowH });
      }
    }
  },

  handleDown(e) {
    if (!this.isOpen) return false;
    const dpr = (typeof window !== 'undefined' && window.devicePixelRatio) || 1;
    const px = (e.clientX ?? 0) * dpr, py = (e.clientY ?? 0) * dpr;

    for (const r of _ui._rects) {
      if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) {
        if (r.act === 'yes')   { _ui.phase = 'picker'; _ui.scroll = 0; return true; }
        if (r.act === 'close') { this.close(); return true; }
        if (r.act === 'up')    { _ui.scroll = Math.max(0, _ui.scroll - 1); return true; }
        if (r.act === 'down')  { _ui.scroll = Math.min(Math.max(0, ACTIONS.length - ROWS_VISIBLE), _ui.scroll + 1); return true; }
        if (r.act === 'pick') {
          const id = _ui.def?.id;
          if (id) {
            _load()[`${id}:${_ui.gesture}`] = r.key;
            _save();
            const a = ACTIONS.find((x) => x.key === r.key);
            console.log(`[ButtonRebind] ${id} · ${_gestureName(_ui.gesture)} → ${a?.label || r.key}`);
          }
          this.close();      // → de_button-rebind.md#handledown
          return true;
        }
      }
    }
    this.close();
    return true;
  },

  get bindings() { return { ..._load() }; },
  get actions()  { return ACTIONS.map(({ key, label }) => ({ key, label })); },
  unbind(buttonId, gesture) { delete _load()[`${buttonId}:${gesture}`]; _save(); },
};

function _chrome(ctx, x, y, w, h, S) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,14,22,0.96)';
  ctx.strokeStyle = accent(0.55);
  ctx.lineWidth = S(1.5);
  if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(x, y, w, h, S(10)); ctx.fill(); ctx.stroke(); }
  else { ctx.fillRect(x, y, w, h); ctx.strokeRect(x, y, w, h); }
  ctx.restore();
}

function _button(ctx, x, y, w, h, label, primary, S, font) {
  ctx.save();
  ctx.fillStyle = primary ? accent(0.22) : 'rgba(255,255,255,0.06)';
  ctx.strokeStyle = primary ? accent(0.9) : 'rgba(255,255,255,0.25)';
  ctx.lineWidth = S(1.2);
  if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(x, y, w, h, S(6)); ctx.fill(); ctx.stroke(); }
  else { ctx.fillRect(x, y, w, h); ctx.strokeRect(x, y, w, h); }
  ctx.fillStyle = primary ? 'rgba(200,235,255,1)' : 'rgba(198,214,240,0.75)';
  ctx.font = font(11, primary ? 700 : 400);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2);
  ctx.restore();
}

export default ButtonRebind;
