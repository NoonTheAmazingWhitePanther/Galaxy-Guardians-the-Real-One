// → de_fps-piano.md#file
// @role: THE PIANO — one screen-space window, one render pass, no camera matrix and no second canvas, so a stale copy cannot survive a resize. 804 lines: the largest file in the repo and on no watch list
// FPS Piano — screen-space, touch-first temporal workload window.
// The Piano is a single responsive window. No zoom layer is used: every resize
// reflows the complete document so the sections remain inside the window.

import { RenderPulse } from '../core/co_render-pulse.js';
import { PulseAdapt } from '../core/render-pulse/rp_adapt.js';
import { AutoM1 } from '../core/render-pulse/rp_auto-m1.js';
import { Red } from '../core/render-pulse/rp_red.js';
import { PulseCheckup } from '../core/render-pulse/rp_checkup.js';
import { ScreenGov } from '../core/co_governor.js';
import { DEBUG_STATE } from './de_state.js';

const TRAIL = 12;
const SIM_FPS = [60, 90, 120, 180, 240, 360, 480, 720, 960];
const FIXED_PRESETS = [2, 3, 4, 5, 6, 10, 12, 15, 20, 30, 60];
const UNFIXED_PRESETS = [52, 50, 48, 45, 42, 39, 36, 33, 27, 25, 22, 18, 15, 12, 9, 5];
const _NUM = Array.from({ length: 960 }, (_, i) => String(i));

const TITLE_ROW_H = 22;
const RATE_ROW_H = 31;
const TITLE_H = TITLE_ROW_H + RATE_ROW_H;
const TITLE_HZ_H = 23;
const MIN_W = 230;
const MIN_H = 220;
const DOC_PAD = 10;
const CELL = 34;
const CELL_GAP = 3;
const MIN_CELL = 16;
const MOBILE_BREAKPOINT = 700;
const BOARD_HEAD_H = 30;
const SECTION_GAP = 10;
const SECTION_PAD = 9;
const BUTTON_H = 28;
const BUTTON_GAP = 6;
const SCROLL_W = 0;
const SECTION_MIN_W = 150;
const TITLE_HZ = 34;
const TITLE_HZ_GAP = 4;
const TITLE_SIDE = 10;
const TITLE_RIGHT = DOC_PAD;

function _titleHzMetrics(width) {
  const available = Math.max(40, width - TITLE_SIDE - TITLE_RIGHT);
  const gap = Math.max(2, Math.min(TITLE_HZ_GAP, available / 60));
  const buttonW = Math.max(18, (available - gap * (SIM_FPS.length - 1)) / SIM_FPS.length);
  return { available, gap, buttonW };
}

let _open = false;
let _rects = [];
let _sig = null;
let _screenHz = 60;
let _simFps = 60;
let _mode = 'fixed';
let _slotOffsets = [0];
let _slotCount = 60;
let _pattern = new Uint8Array(60);
let _patternRev = 0;
let _lastMaskRev = -1;
let _lastScreenHz = 60;
let _painting = false;
let _paintValue = 1;
let _lastPaintPx = 0, _lastPaintPy = 0;
let _animClock = 0;
let _docScrollY = 0;
let _window = null;
let _windowReady = false;
let _scrollDrag = null;
let _pendingAction = null;
let _pointers = new Map();
let _titleHzScroll = 0;
let _titleScrollDrag = null;

function _bottomBarLimit() {
  const h = Math.max(MIN_H, Number(window?.innerHeight) || 640);
  try {
    const ui = document?.getElementById?.('ui');
    const r = ui?.getBoundingClientRect?.();
    if (r && Number.isFinite(r.top) && r.top > 0) return Math.max(120, r.top - 12);
  } catch (_) {}
  return Math.max(120, h - 16);
}

function _viewport() {
  const w = Math.max(MIN_W, Number(window?.innerWidth) || 360);
  const h = Math.max(MIN_H, Number(window?.innerHeight) || 640);
  return { w, h, bottom: _bottomBarLimit() };
}

function _resetWindowToFixedBounds() {
  const v = _viewport();
  // FPS Piano is a fixed child window. It never drags or resizes.
  // Keep it inside the game's usable canvas with the same proportions on phones.
  const w = Math.max(MIN_W, Math.min(v.w - 12, v.w * 0.75));
  const h = Math.max(MIN_H, Math.min(v.h - 12, v.h * 0.80));
  _window = {
    x: Math.max(6, (v.w - w) * 0.5),
    y: Math.max(6, (v.h - h) * 0.5),
    w, h,
  };
  _windowReady = true;
}

function _ensureWindow() {
  if (_windowReady && _window) return;
  _resetWindowToFixedBounds();
}

function _clampWindow() {
  _ensureWindow();
  const v = _viewport();
  const w = Math.max(MIN_W, Math.min(v.w - 12, v.w * 0.75));
  const h = Math.max(MIN_H, Math.min(v.h - 12, v.h * 0.80));
  _window.x = Math.max(6, (v.w - w) * 0.5);
  _window.y = Math.max(6, (v.h - h) * 0.5);
  _window.w = w;
  _window.h = h;
}

function _screenRate() {
  const h = Math.round(Number(ScreenGov.hz) || 60);
  return Math.max(60, Math.min(480, h));
}

function _defaultSim(hz) {
  for (const v of SIM_FPS) if (v >= hz) return v;
  return 960;
}

function _clampSim(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return _defaultSim(_screenHz);
  return SIM_FPS.reduce((best, x) => Math.abs(x - n) < Math.abs(best - n) ? x : best, SIM_FPS[0]);
}

function _buildOffsets(screenHz, simFps) {
  // The Piano always has exactly 60 presentation keys. Higher simulation
  // rates are temporal slots distributed inside those 60 keys.
  const offsets = new Int32Array(61);
  for (let i = 0; i <= 60; i++) offsets[i] = Math.floor((i * simFps) / 60);
  offsets[60] = simFps;
  return offsets;
}

function _rebuildTemporal(screenHz, simFps, preserve = true) {
  const old = _pattern;
  const oldCount = _slotCount;
  _screenHz = screenHz;
  _simFps = simFps;
  _slotOffsets = Array.from(_buildOffsets(60, simFps));
  _slotCount = simFps;
  _pattern = new Uint8Array(_slotCount);
  if (preserve && old.length) {
    for (let i = 0; i < _slotCount; i++) {
      const u = (i + 0.5) / _slotCount;
      const oi = Math.min(oldCount - 1, Math.floor(u * oldCount));
      _pattern[i] = old[oi] || 0;
    }
  }
  _patternRev++;
}

function _outerState(i) {
  const a = _slotOffsets[i], z = _slotOffsets[i + 1];
  for (let s = a; s < z; s++) if (_pattern[s]) return 1;
  return 0;
}

function _applyPatternToPulse() {
  for (let k = 0; k < 60; k++) {
    const a = _slotOffsets[k], z = _slotOffsets[k + 1];
    let on = 0;
    for (let i = a; i < z; i++) if (_pattern[i]) on++;
    RenderPulse.setKey(k, on * 2 >= Math.max(1, z - a) ? 1 : 0);
  }
  _lastMaskRev = RenderPulse.maskRev;
}

function _syncFromPulse() {
  const nextScreen = _screenRate();
  const nextSim = _clampSim(_simFps || _defaultSim(nextScreen));
  _rebuildTemporal(nextScreen, nextSim, false);
  for (let k = 0; k < 60; k++) {
    const on = RenderPulse.isKeyOn(k) ? 1 : 0;
    const a = _slotOffsets[k], z = _slotOffsets[k + 1];
    for (let s = a; s < z; s++) _pattern[s] = on;
  }
  _patternRev++;
  _lastMaskRev = RenderPulse.maskRev;
  _lastScreenHz = _screenHz;
}

function _applyPreset(targetFps, mode = 'fixed') {
  const target = Math.max(1, Math.min(60, Number(targetFps)));
  _mode = mode;
  _pattern.fill(0);
  if (mode === 'fixed') {
    const n = Math.max(1, Math.round(60 / target));
    for (let i = 0; i < 60; i++) {
      if (i % n === 0) {
        const a = _slotOffsets[i], z = _slotOffsets[i + 1];
        for (let s = a; s < z; s++) _pattern[s] = 1;
      }
    }
  } else {
    const wanted = Math.max(1, Math.min(60, Math.round(target)));
    let acc = 0;
    for (let i = 0; i < 60; i++) {
      acc += wanted;
      if (acc >= 60) {
        acc -= 60;
        const a = _slotOffsets[i], z = _slotOffsets[i + 1];
        for (let s = a; s < z; s++) _pattern[s] = 1;
      }
    }
  }
  _patternRev++;
  _applyPatternToPulse();
  _sig = null;
}

function _setSimFps(v) {
  const next = _clampSim(v);
  if (next === _simFps && _screenHz === _screenRate()) return;
  _rebuildTemporal(_screenRate(), next, true);
  _applyPatternToPulse();
  _sig = null;
}

function _setTemporalCell(index, value) {
  if (index < 0 || index >= _pattern.length) return;
  const v = value ? 1 : 0;
  if (_pattern[index] === v) return;
  _pattern[index] = v;
  _patternRev++;
  _applyPatternToPulse();
  _sig = null;
}

function _litOf(act) {
  if (act === 'adapt') return PulseAdapt.isOn;
  if (act === 'm1') return AutoM1.isOn;
  if (act === 'even') return Red.isOn && Red.even;
  if (act.startsWith('red')) return Red.isOn && !Red.even && Red.spacing === +act.slice(3);
  return false;
}

function _drawRound(b, x, y, w, h, r) {
  if (b.roundRect) { b.beginPath(); b.roundRect(x, y, w, h, r); b.fill(); b.stroke(); }
  else { b.fillRect(x, y, w, h); b.strokeRect(x, y, w, h); }
}

function _easeIn(t) { return t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 4); }
function _easeOut(t) { return t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 2); }
function _fadeAlpha(local, rise = 0.25, fall = 0.50) {
  if (local < 0) return 0;
  if (local < rise) return _easeIn(local / rise);
  if (local < 1 - fall) return 1;
  return _easeOut((1 - local) / fall);
}

function _actionForPreset(act) {
  PulseAdapt.disable();
  AutoM1.disable();
  if (act === 'all') _applyPreset(_screenHz, 'fixed');
  else if (act.startsWith('fixed')) _applyPreset(60 / Number(act.slice(5)), 'fixed');
  else if (act.startsWith('unfixed')) _applyPreset(Number(act.slice(7)), 'unfixed');
}

function _boardShape(contentW) {
  // The 60 presentation frames are a child of the Piano board section.
  // Never let the grid become wider than that section: shrink the cells and
  // spacing to the available width instead of overflowing its border.
  const cols = 10, rows = 6;
  const gap = contentW < 330 ? 2 : CELL_GAP;
  const cell = Math.max(MIN_CELL, Math.floor((contentW - (cols - 1) * gap) / cols));
  return { cols, cell, gap, rows };
}

function _sectionColumns(contentW) {
  const gaps = 2 * SECTION_GAP;
  if (contentW >= SECTION_MIN_W * 3 + gaps) return 3;
  if (contentW >= SECTION_MIN_W * 2 + SECTION_GAP) return 2;
  return 1;
}

function _buttonGrid(contentW, count, minW = 62) {
  const cols = Math.max(1, Math.min(count, Math.floor((contentW + BUTTON_GAP) / (minW + BUTTON_GAP))));
  const w = Math.max(48, (contentW - (cols - 1) * BUTTON_GAP) / cols);
  const rows = Math.ceil(count / cols);
  return { cols, w, rows };
}

function _docMetrics() {
  const contentW = Math.max(180, _window.w - DOC_PAD * 2);
  const board = _boardShape(contentW);
  const boardH = BOARD_HEAD_H + DOC_PAD + board.rows * (board.cell + board.gap) - board.gap + DOC_PAD + 8;
  const fixedCount = 1 + FIXED_PRESETS.length;
  const unfixedCount = UNFIXED_PRESETS.length;
  const fixedGrid = _buttonGrid(contentW, fixedCount, 54);
  const unfixedGrid = _buttonGrid(contentW, unfixedCount, 54);
  const fixedH = 38 + fixedGrid.rows * (BUTTON_H + BUTTON_GAP) + SECTION_PAD;
  const unfixedH = 38 + unfixedGrid.rows * (BUTTON_H + BUTTON_GAP) + SECTION_PAD;
  const lowerCols = _sectionColumns(contentW);
  const lowerW = (contentW - (lowerCols - 1) * SECTION_GAP) / lowerCols;
  const lowerRows = Math.ceil(3 / lowerCols);
  const lowerH = lowerRows * 230 + (lowerRows - 1) * SECTION_GAP;
  const lowerStart = boardH + SECTION_GAP;
  const totalH = lowerStart + fixedH + SECTION_GAP + unfixedH + SECTION_GAP + lowerH + DOC_PAD;
  return { contentW, board, boardH, fixedGrid, unfixedGrid, fixedH, unfixedH, lowerCols, lowerW, lowerH, lowerStart, totalH };
}

function _layout() {
  _ensureWindow();
  _clampWindow();
  const m = _docMetrics();
  const viewportH = Math.max(80, _window.h - TITLE_H);
  const scrollViewport = Math.max(1, viewportH - m.lowerStart);
  const lowerTotal = Math.max(0, m.totalH - m.lowerStart);
  const maxY = Math.max(0, lowerTotal - scrollViewport);
  _docScrollY = Math.max(0, Math.min(maxY, _docScrollY));
  return { ...m, viewportH, scrollViewport, maxY, sx: _window.x + DOC_PAD, sy: _window.y + TITLE_H + DOC_PAD };
}

function _ty(y, layout) { return layout.sy + y - _docScrollY; }

function _section(x, y, w, h, title, layout) {
  return { type: 'sectionBox', x: layout.sx + x, y: _ty(y, layout), w, h, title, docX: x, docY: y, docW: w, docH: h };
}

function _button(x, y, w, h, label, act, layout) {
  return {
    type: 'button',
    docX: x, docY: y,
    x: layout.sx + x, y: _ty(y, layout),
    w, h, label, act,
  };
}

function _controlLayout(layout) {
  const out = [];
  const w = layout.contentW;
  let y = layout.boardH + SECTION_GAP;

  out.push(_section(0, y, w, layout.fixedH, 'PRESETS  •  FIXED  (60 / N)', layout));
  const fixed = [['ALL', 'all'], ...FIXED_PRESETS.map(n => [`1/${n}`, `fixed${n}`])];
  let fy = y + 34;
  fixed.forEach((it, i) => {
    const row = Math.floor(i / layout.fixedGrid.cols), col = i % layout.fixedGrid.cols;
    out.push(_button(col * (layout.fixedGrid.w + BUTTON_GAP), fy + row * (BUTTON_H + BUTTON_GAP), layout.fixedGrid.w, BUTTON_H, it[0], it[1], layout));
  });
  y += layout.fixedH + SECTION_GAP;

  out.push(_section(0, y, w, layout.unfixedH, 'PRESETS  •  UNFIXED  (CONSTANT BEAT)', layout));
  let uy = y + 34;
  UNFIXED_PRESETS.forEach((v, i) => {
    const row = Math.floor(i / layout.unfixedGrid.cols), col = i % layout.unfixedGrid.cols;
    out.push(_button(col * (layout.unfixedGrid.w + BUTTON_GAP), uy + row * (BUTTON_H + BUTTON_GAP), layout.unfixedGrid.w, BUTTON_H, `${v}.0`, `unfixed${v}`, layout));
  });
  y += layout.unfixedH + SECTION_GAP;

  const cols = layout.lowerCols;
  const colW = layout.lowerW;
  for (let i = 0; i < 3; i++) {
    const row = Math.floor(i / cols), col = i % cols;
    const x = col * (colW + SECTION_GAP), yy = y + row * (230 + SECTION_GAP);
    const title = i === 0 ? 'CONFIGURATION' : i === 1 ? 'STATISTICS' : 'INFO';
    out.push(_section(x, yy, colW, 230, title, layout));
  }

  const cfgX = 0, cfgY = y, rowW = colW - 18;
  out.push({ type: 'checkup', docX: cfgX + 9, docY: cfgY + 38, x: layout.sx + cfgX + 9, y: _ty(cfgY + 38, layout), w: rowW, h: 44 });
  const acts = [[PulseAdapt.label, 'adapt'], [AutoM1.label, 'm1'], [Red.label, 'red1'], ['EVEN', 'even'], ['2', 'red2'], ['3', 'red3'], ['4', 'red4']];
  const aw = (rowW - BUTTON_GAP) / 2;
  acts.forEach((it, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    out.push(_button(9 + col * (aw + BUTTON_GAP), cfgY + 92 + row * (BUTTON_H + BUTTON_GAP), aw, BUTTON_H, it[0], it[1], layout));
  });
  return { items: out, contentEnd: y + layout.lowerH, controlY: y };
}

function _boardRects(layout) {
  const out = [];
  const { cols, cell } = layout.board;
  const gridY = BOARD_HEAD_H + DOC_PAD;
  for (let i = 0; i < 60; i++) {
    const c = i % cols, r = Math.floor(i / cols);
    const bx = layout.sx + c * (cell + layout.board.gap);
    const by = layout.sy + gridY + r * (cell + layout.board.gap);
    const a = _slotOffsets[i], z = _slotOffsets[i + 1], count = Math.max(0, z - a);
    const innerCols = count <= 0 ? 1 : count <= 2 ? count : count <= 4 ? 2 : 4;
    const innerRows = Math.max(1, Math.ceil(Math.max(1, count) / innerCols)), sg = 2;
    const sw = (cell - sg * (innerCols - 1)) / innerCols;
    const sh = (cell - sg * (innerRows - 1)) / innerRows;
    for (let s = 0; s < count; s++) {
      const sc = s % innerCols, sr = Math.floor(s / innerCols);
      out.push({ act: 'slot', i: a + s, frame: i, x: bx + sc * (sw + sg), y: by + sr * (sh + sg), w: sw, h: sh });
    }
  }
  return out;
}

function _titleHzRects() {
  const out = [];
  const width = _window.w;
  const { gap, buttonW } = _titleHzMetrics(width);
  const left = _window.x + TITLE_SIDE;
  const y = _window.y + TITLE_ROW_H + 4;
  for (let i = 0; i < SIM_FPS.length; i++) {
    const x = left + i * (buttonW + gap);
    out.push({ act: `sim${SIM_FPS[i]}`, x, y, w: buttonW, h: Math.min(TITLE_HZ_H, RATE_ROW_H - 7) });
  }
  return out;
}

function _makeRects(layout) {
  _rects = [];
  _rects.push({ act: 'title', x: _window.x, y: _window.y, w: _window.w, h: TITLE_H });
  _rects.push({ act: 'documentViewport', x: _window.x + 1, y: _window.y + TITLE_H, w: Math.max(0, _window.w - 2), h: Math.max(0, _window.h - TITLE_H - 1) });
  _rects.push({ act: 'rateStrip', x: _window.x, y: _window.y + TITLE_ROW_H, w: _window.w, h: RATE_ROW_H });
  _rects.push(..._titleHzRects());
  _rects.push(..._boardRects(layout));
  const controls = _controlLayout(layout);
  for (const item of controls.items) {
    if (item.type === 'button' || item.type === 'checkup') _rects.push({ ...item, act: item.act || 'checkup' });
  }
}

function _hitRect(px, py, act = null) {
  for (let i = _rects.length - 1; i >= 0; i--) {
    const r = _rects[i];
    if (act && r.act !== act) continue;
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return r;
  }
  return null;
}

function _pointer(e) { return { x: Number(e.clientX) || 0, y: Number(e.clientY) || 0 }; }

function _executeAction(act) {
  if (act === 'adapt') { AutoM1.disable(); Red.disable(); PulseAdapt.toggle(); return; }
  if (act === 'm1') { PulseAdapt.disable(); Red.disable(); AutoM1.toggle(); return; }
  if (act === 'even') { PulseAdapt.disable(); AutoM1.disable(); if (!Red.isOn || !Red.even) Red.enable(1); Red.setEven(true); return; }
  if (act.startsWith('red')) { PulseAdapt.disable(); AutoM1.disable(); Red.enable(+act.slice(3)); Red.setEven(false); return; }
  if (act.startsWith('fixed')) return _applyPreset(60 / Number(act.slice(5)), 'fixed');
  if (act.startsWith('unfixed')) return _applyPreset(Number(act.slice(7)), 'unfixed');
  if (act === 'all') return _applyPreset(_screenHz, 'fixed');
  if (act.startsWith('sim')) return _setSimFps(Number(act.slice(3)));
}

function _slotState(screenFrame) {
  const a = _slotOffsets[screenFrame], z = _slotOffsets[screenFrame + 1];
  const engineKey = Math.min(59, screenFrame);
  const deferred = RenderPulse.isKeyOn(engineKey) && RenderPulse.starvedAge(engineKey) >= 0 && RenderPulse.starvedAge(engineKey) < TRAIL;
  let used = false;
  for (let s = a; s < z; s++) if (_pattern[s]) { used = true; break; }
  if (!used) return 'unused';
  return deferred ? 'deferred' : 'drawn';
}

function _stats() {
  const info = RenderPulse.debugInfo || {};
  const phase = RenderPulse.phaseAvg || {};
  let drawn = 0, deferred = 0, unused = 0;
  for (let i = 0; i < 60; i++) {
    const st = _slotState(i);
    if (st === 'drawn') drawn++;
    else if (st === 'deferred') deferred++;
    else unused++;
  }
  const total = Math.max(1, _screenHz);
  return {
    screenHz: _screenHz, renderHz: RenderPulse.hz, simFps: _simFps, checkup: PulseCheckup.hz,
    drawn, deferred, unused,
    drawnPct: (drawn * 100 / total).toFixed(1), deferredPct: (deferred * 100 / total).toFixed(1), unusedPct: (unused * 100 / total).toFixed(1),
    interval: Math.max(1, Math.round(1000 / Math.max(1, RenderPulse.hz))), spare: Number.isFinite(info.spareMs) ? info.spareMs : 0,
    headroom: info.headroomPct, overruns: info.overruns, worst: info.worstMs,
    physics: phase.physics || 0, queOps: phase.queOps || phase.queops || 0, render: phase.render || 0, debug: phase.debug || 0,
  };
}

function _prepare() {
  _ensureWindow();
  _clampWindow();
  const sh = _screenRate();
  if (_lastMaskRev !== RenderPulse.maskRev || _lastScreenHz !== sh || _pattern.length !== _simFps) _syncFromPulse();
  _layout();
}

function _titleLayout(ctx, panelW, dpr) {
  const width = panelW / dpr;
  const titleX = TITLE_SIDE;
  const finalW = Math.min(150, Math.max(100, width * 0.34));
  const finalX = width - finalW - TITLE_RIGHT;
  const { available, gap, buttonW } = _titleHzMetrics(width);
  _titleHzScroll = 0;

  ctx.save();
  // Dedicated rate band: all nine virtual-Hz buttons are painted directly
  // inside the header, with the exact same rectangles used for hit-testing.
  ctx.fillStyle = 'rgba(7,14,22,0.98)';
  ctx.fillRect(0, dpr * TITLE_ROW_H, dpr * width, dpr * RATE_ROW_H);

  for (let i = 0; i < SIM_FPS.length; i++) {
    const x = TITLE_SIDE + i * (buttonW + gap);
    const active = SIM_FPS[i] === _simFps;
    const by = TITLE_ROW_H + 4;
    const bh = Math.min(TITLE_HZ_H, RATE_ROW_H - 7);

    ctx.fillStyle = active
      ? 'rgba(45,160,225,0.88)'
      : 'rgba(38,58,78,0.98)';
    ctx.strokeStyle = active
      ? 'rgba(125,235,255,1)'
      : 'rgba(150,205,235,0.90)';
    ctx.lineWidth = Math.max(1, dpr);
    _drawRound(ctx, dpr*x, dpr*by, dpr*buttonW, dpr*bh, dpr*4);

    ctx.fillStyle = active ? 'rgba(255,255,255,1)' : 'rgba(235,247,255,1)';
    ctx.font = `700 ${Math.max(7, Math.min(8.5, buttonW * 0.34) * dpr)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(SIM_FPS[i]), dpr*(x + buttonW/2), dpr*(by + bh/2));
  }
  ctx.restore();
  return { titleX, finalX, finalW, hzStart: TITLE_SIDE, hzEnd: TITLE_SIDE + available, available, maxScroll: 0 };
}


export const FpsPiano = {
  get isOpen() { return _open; },
  get virtualFps() { return _simFps; },
  get screenHz() { return _screenHz; },
  get checkupHz() { return PulseCheckup.hz; },

  toggle() { _open = !_open; if (_open) { _resetWindowToFixedBounds(); _docScrollY = 0; _prepare(); } return _open; },
  open() { _open = true; _resetWindowToFixedBounds(); _docScrollY = 0; _prepare(); },
  close() {
    _open = false; _rects = []; _sig = null; _painting = false; _scrollDrag = null; _pendingAction = null; _pointers.clear(); _titleScrollDrag = null;
  },

  render(ctx) {
    if (!_open || !ctx || !ctx.canvas) return;
    _prepare();
    const dpr = DEBUG_STATE.dpr || (typeof window !== 'undefined' && window.devicePixelRatio) || 1;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const W = ctx.canvas.width, H = ctx.canvas.height;
    const x = _window.x * dpr, y = _window.y * dpr, panelW = _window.w * dpr, panelH = _window.h * dpr;
    const layout = _layout();
    const S = n => n * dpr;
    const font = (px, w = 400) => `${w} ${Math.max(6, px * dpr)}px system-ui, -apple-system, sans-serif`;
    const sig = `${W}x${H}|${dpr}|${_window.x}|${_window.y}|${_window.w}|${_window.h}|${_docScrollY}|${_screenHz}|${_simFps}|${_patternRev}|${PulseCheckup.hz}|${_mode}|${PulseAdapt.isOn}|${AutoM1.isOn}|${Red.isOn}|${Red.even}|${Red.spacing}`;
    if (sig !== _sig) { _sig = sig; _makeRects(layout); }

    // One screen-space Piano window. No camera transform and no second canvas.
    ctx.fillStyle = 'rgba(8,12,18,0.975)';
    ctx.strokeStyle = 'rgba(130,210,255,0.70)';
    ctx.lineWidth = S(1.5);
    if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(x, y, panelW, panelH, S(10)); ctx.fill(); ctx.stroke(); }
    else { ctx.fillRect(x, y, panelW, panelH); ctx.strokeRect(x, y, panelW, panelH); }

    // Header is clipped to the fixed Piano window. Nothing in the header can
    // paint or receive visual overflow beyond the window border.
    ctx.save();
    // Header uses a local coordinate system whose origin is the Piano window.
    // This keeps the title, virtual-Hz buttons and hitboxes glued to the same
    // fixed child window instead of painting at canvas (0,0).
    ctx.translate(x, y);
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(0, 0, panelW, S(TITLE_H), S(10));
    else ctx.rect(0, 0, panelW, S(TITLE_H));
    ctx.clip();

    ctx.fillStyle = 'rgba(130,210,255,0.96)'; ctx.font = font(11.5, 750); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('FPS PIANO', S(TITLE_SIDE), S(9));
    ctx.fillStyle = 'rgba(198,214,240,0.56)'; ctx.font = font(6.5, 500);
    ctx.fillText(`SCREEN ${_screenHz}Hz  •  ${_simFps} temporal slots  •  integer 1000ms timing`, S(TITLE_SIDE), S(17.5));
    const tl = _titleLayout(ctx, panelW, dpr);
    ctx.fillStyle = 'rgba(130,255,160,0.95)'; ctx.font = font(8, 750); ctx.textAlign = 'right';
    ctx.fillText(`${_screenHz} FPS`, S(tl.finalX + tl.finalW), S(9));
    ctx.fillStyle = 'rgba(255,210,100,0.92)'; ctx.font = font(7, 650);
    ctx.fillText(`Δ${Math.max(1, RenderPulse.beatsMissed|0)}  ${Math.round(RenderPulse.hz / Math.max(1, RenderPulse.beatsMissed|0))}fps`, S(tl.finalX + tl.finalW), S(17.5));
    ctx.restore();

    const bodyTop = y + S(TITLE_H);
    const bodyH = panelH - S(TITLE_H);
    ctx.fillStyle = 'rgba(5,8,13,0.96)';
    ctx.fillRect(x, bodyTop, panelW, bodyH);

    // Sticky 60-key Piano. It never participates in the document scroll.
    ctx.save();
    const ox = x + S(DOC_PAD);
    const board = layout.board;
    // The board is its own section. Everything inside it is clipped to this
    // exact rectangle, so neither the frame cells nor their effects can cross
    // the section border on narrow screens.
    const boardBoxY = bodyTop + S(DOC_PAD);
    const boardBoxH = S(layout.boardH - DOC_PAD);
    ctx.beginPath(); ctx.rect(ox, boardBoxY, S(layout.contentW), boardBoxH); ctx.clip();
    ctx.fillStyle = 'rgba(7,11,18,0.55)'; ctx.strokeStyle = 'rgba(130,210,255,0.34)'; ctx.lineWidth = S(1);
    _drawRound(ctx, ox, boardBoxY, S(layout.contentW), boardBoxH, S(7));
    ctx.fillStyle = 'rgba(130,210,255,0.82)'; ctx.font = font(8.5, 700); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('PIANO  •  60 SCREEN FRAMES', ox + S(9), bodyTop + S(DOC_PAD + 16));
    ctx.fillStyle = 'rgba(198,214,240,0.54)'; ctx.font = font(6.5, 500);
    ctx.fillText(`${_screenHz} Hz screen  •  ${_simFps} temporal slots`, ox + S(130), bodyTop + S(DOC_PAD + 16));
    ctx.textAlign = 'right'; ctx.fillText(`Δ${Math.max(1, RenderPulse.beatsMissed|0)}`, ox + S(layout.contentW - 9), bodyTop + S(DOC_PAD + 16));

    const gridY = BOARD_HEAD_H + DOC_PAD;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now(); _animClock = now;
    for (let i = 0; i < 60; i++) {
      const c = i % board.cols, r = Math.floor(i / board.cols);
      const bx = ox + S(c * (board.cell + board.gap));
      const by = bodyTop + S(gridY + r * (board.cell + board.gap));
      const a = _slotOffsets[i], zz = _slotOffsets[i + 1], count = Math.max(0, zz - a);
      const innerCols = count <= 0 ? 1 : count <= 2 ? count : count <= 4 ? 2 : 4;
      const innerRows = Math.max(1, Math.ceil(Math.max(1, count) / innerCols)), sg = 2;
      const sw = (board.cell - sg * (innerCols - 1)) / innerCols;
      const sh = (board.cell - sg * (innerRows - 1)) / innerRows;
      const state = _slotState(i);
      if (state !== 'unused') {
        const glow = state === 'deferred' ? 'rgba(255,72,72,0.30)' : 'rgba(70,190,255,0.24)';
        ctx.save();
        ctx.shadowColor = glow; ctx.shadowBlur = S(5);
        ctx.fillStyle = state === 'deferred' ? 'rgba(80,24,28,0.38)' : 'rgba(22,74,108,0.28)';
        ctx.fillRect(bx, by, S(board.cell), S(board.cell));
        ctx.restore();
      }
      ctx.fillStyle = 'rgba(18,23,31,0.98)';
      ctx.fillRect(bx, by, S(board.cell), S(board.cell));
      ctx.strokeStyle = state === 'deferred' ? 'rgba(255,86,86,0.75)' : state === 'drawn' ? 'rgba(74,186,240,0.58)' : 'rgba(0,0,0,0.42)'; ctx.lineWidth = S(state === 'unused' ? 1 : 1.2); ctx.strokeRect(bx, by, S(board.cell), S(board.cell));
      if (state !== 'unused') {
        const phase = ((now + i * (1000 / 60)) % 1000) / 1000;
        const active = Math.min(Math.max(0, count - 1), Math.floor(phase * Math.max(1, count)));
        const prog = phase * Math.max(1, count) - active;
        for (let s = 0; s < count; s++) {
          if (!_pattern[a + s]) continue;
          const sc = s % innerCols, sr = Math.floor(s / innerCols);
          const alpha = s === active ? _fadeAlpha(prog) : s < active ? 0.16 : 0;
          if (alpha <= 0.001) continue;
          const color = state === 'deferred' ? [224, 55, 55] : [55, 157, 214];
          ctx.fillStyle = `rgba(${color[0]},${color[1]},${color[2]},${(alpha * 0.88).toFixed(3)})`;
          ctx.fillRect(bx + S(sc * (sw + sg)), by + S(sr * (sh + sg)), S(sw), S(sh));
        }
      }
      ctx.fillStyle = 'rgba(235,244,255,0.90)'; ctx.font = font(7, 600); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(_NUM[i], bx + S(board.cell / 2), by + S(board.cell / 2));
    }
    ctx.restore();

    // One vertical scroll surface beneath the sticky Piano.
    const lowerTop = bodyTop + S(layout.lowerStart);
    const lowerViewportH = Math.max(0, bodyH - S(layout.lowerStart));
    ctx.save();
    ctx.beginPath(); ctx.rect(x, lowerTop, panelW, lowerViewportH); ctx.clip();
    ctx.translate(0, -S(_docScrollY));
    const controls = _controlLayout(layout);
    for (const item of controls.items) {
      if (item.type === 'sectionBox') {
        ctx.fillStyle = 'rgba(7,11,18,0.36)'; ctx.strokeStyle = 'rgba(130,210,255,0.32)'; ctx.lineWidth = S(1);
        _drawRound(ctx, ox + S(item.docX), y + S(TITLE_H + DOC_PAD + item.docY), S(item.docW), S(item.docH), S(6));
        ctx.fillStyle = 'rgba(130,210,255,0.78)'; ctx.font = font(7.5, 700); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(item.title, ox + S(item.docX + 9), y + S(TITLE_H + DOC_PAD + item.docY + 17));
      } else if (item.type === 'button') {
        const lit = _litOf(item.act) || (item.act.startsWith('sim') && Number(item.act.slice(3)) === _simFps) || (item.act === 'all' && _mode === 'fixed' && _pattern.every(Boolean));
        const isRed = item.act === 'even' || item.act.startsWith('red');
        const col = isRed ? [255,96,96] : [130,210,255];
        const bx = ox + S(item.docX), by = y + S(TITLE_H + DOC_PAD + item.docY);
        ctx.fillStyle = lit ? `rgba(${col[0]},${col[1]},${col[2]},0.20)` : 'rgba(255,255,255,0.065)';
        ctx.strokeStyle = lit ? `rgba(${col[0]},${col[1]},${col[2]},0.72)` : 'rgba(255,255,255,0.22)'; ctx.lineWidth = S(1);
        _drawRound(ctx, bx, by, S(item.w), S(item.h), S(5));
        ctx.fillStyle = lit ? `rgba(${Math.min(255,col[0]+40)},${Math.min(255,col[1]+40)},${Math.min(255,col[2]+40)},0.95)` : 'rgba(210,226,246,0.88)';
        ctx.font = font(item.label.length > 8 ? 6.2 : 7.5, 600); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(item.label, bx + S(item.w/2), by + S(item.h/2));
      } else if (item.type === 'checkup') {
        const bx = ox + S(item.docX), by = y + S(TITLE_H + DOC_PAD + item.docY);
        const bw = S(item.w);
        ctx.fillStyle = 'rgba(198,214,240,0.72)'; ctx.font = font(7.5, 700); ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        ctx.fillText(`CHECKUP (Hz)  ${PulseCheckup.hz}`, bx, by);
      }
    }

    const colGap = SECTION_GAP, colW = layout.lowerW, lowerY = layout.controlY;
    const sectionPositions = [];
    for (let i = 0; i < 3; i++) {
      const row = Math.floor(i / layout.lowerCols), col = i % layout.lowerCols;
      sectionPositions.push({ x: col * (colW + colGap), y: lowerY + row * (230 + colGap) });
    }
    const statPos = sectionPositions[1] || sectionPositions[0];
    const infoPos = sectionPositions[2] || sectionPositions[0];
    const st2 = _stats();
    const statLines = [
      ['Screen Hz', String(st2.screenHz)], ['Render Hz', String(st2.renderHz)], ['Simulation', String(st2.simFps)], ['Checkup Hz', String(st2.checkup)],
      ['Drawn', String(st2.drawn)], ['Deferred', String(st2.deferred)], ['Not Used', String(st2.unused)], ['Draw', `${st2.drawnPct}%`], ['Deferred', `${st2.deferredPct}%`],
      ['Headroom', `${Number(st2.headroom || 0).toFixed(1)}%`], ['Overruns', String(st2.overruns)], ['Worst', `${Number(st2.worst || 0).toFixed(1)}ms`],
    ];
    let sy = statPos.y + 42;
    for (const [k,v] of statLines) {
      ctx.fillStyle='rgba(198,214,240,0.64)'; ctx.font=font(6.5,500); ctx.textAlign='left'; ctx.fillText(k, ox + S(statPos.x + 9), y + S(TITLE_H + DOC_PAD + sy));
      ctx.fillStyle=(k==='Draw'||k==='Deferred')?'rgba(130,255,160,0.88)':'rgba(235,244,255,0.82)'; ctx.font=font(6.5,650); ctx.textAlign='right'; ctx.fillText(v, ox + S(statPos.x + colW - 9), y + S(TITLE_H + DOC_PAD + sy)); sy += 14;
    }
    const info = ['One second = 60 Piano frames.', 'Simulation adds temporal slots.', 'Fixed presets = 60 / N.', 'Unfixed keeps the beat.', 'Timing uses integer ms.', 'Dark grey = not designated.', 'Blue = drawn.', 'Red = deferred / skipped.'];
    let iy = infoPos.y + 42;
    for (const line of info) { ctx.fillStyle='rgba(198,214,240,0.68)'; ctx.font=font(6.5,500); ctx.textAlign='left'; ctx.fillText(line, ox + S(infoPos.x + 9), y + S(TITLE_H + DOC_PAD + iy)); iy += 15; }
    ctx.fillStyle='rgba(130,210,255,0.75)'; ctx.font=font(7,700); ctx.fillText('LEGEND', ox + S(infoPos.x + 9), y + S(TITLE_H + DOC_PAD + iy + 3));
    [['rgba(55,157,214,0.95)','Drawn'],['rgba(224,55,55,0.95)','Deferred'],['rgba(70,75,84,1)','Not Used']].forEach((it,i)=>{ ctx.fillStyle=it[0]; ctx.fillRect(ox+S(infoPos.x+9),y+S(TITLE_H+DOC_PAD+iy+12+i*18),S(9),S(9));ctx.fillStyle='rgba(198,214,240,0.68)';ctx.font=font(6.5);ctx.fillText(it[1],ox+S(infoPos.x+23),y+S(TITLE_H+DOC_PAD+iy+20+i*18)); });
    ctx.restore();

    // Scroll remains touch-driven; no visual scrollbar/slider is rendered.

    // Single, final border.
    ctx.strokeStyle='rgba(130,210,255,0.72)'; ctx.lineWidth=S(1.5);
    if(ctx.roundRect){ctx.beginPath();ctx.roundRect(x,y,panelW,panelH,S(10));ctx.stroke();}else ctx.strokeRect(x,y,panelW,panelH);
    ctx.restore();
  },

  handleDown(e) {
    if (!_open) return false;
    _ensureWindow();
    const p = _pointer(e); const pid = e.pointerId ?? 0; _pointers.set(pid, p);
    const hz = _hitRect(p.x, p.y);
    if (hz && hz.act?.startsWith('sim')) {
      _titleScrollDrag = { pointerId: pid, startX: p.x, startScroll: 0, moved: false, act: hz.act };
      e.currentTarget?.setPointerCapture?.(pid);
      return true;
    }
    const slot = _hitRect(p.x, p.y, 'slot');
    if (slot) { _painting = true; _paintValue = _pattern[slot.i] ? 0 : 1; _lastPaintPx = p.x; _lastPaintPy = p.y; _setTemporalCell(slot.i, _paintValue); e.currentTarget?.setPointerCapture?.(pid); return true; }
    const check = _hitRect(p.x, p.y, 'checkup');
    if (check) { const t = Math.max(0, Math.min(1, (p.x - check.x) / check.w)); PulseCheckup.setHz(Math.round(1 + t * 59)); _sig = null; e.currentTarget?.setPointerCapture?.(pid); return true; }
    let button = null;
    for (let i = _rects.length - 1; i >= 0; i--) {
      const rr = _rects[i];
      if (!rr.act || ['title','slot','documentViewport','checkup'].includes(rr.act) || rr.act.startsWith('sim')) continue;
      if (p.x >= rr.x && p.x <= rr.x + rr.w && p.y >= rr.y && p.y <= rr.y + rr.h) { button = rr; break; }
    }
    if (button) { _pendingAction = button.act; _scrollDrag = { pointerId: pid, startX: p.x, startY: p.y, startScrollY: _docScrollY, moved: false }; e.currentTarget?.setPointerCapture?.(pid); return true; }
    const viewport = _hitRect(p.x, p.y, 'documentViewport');
    if (viewport) { _scrollDrag = { pointerId: pid, startX: p.x, startY: p.y, startScrollY: _docScrollY, moved: false }; e.currentTarget?.setPointerCapture?.(pid); return true; }
    return true;
  },

  handleMove(e) {
    if (!_open) return false;
    const p = _pointer(e); const pid = e.pointerId ?? 0; _pointers.set(pid, p);
    if (_titleScrollDrag?.pointerId === pid) {
      const d = _titleScrollDrag;
      const dx = p.x - d.startX;
      if (Math.abs(dx) > 5) d.moved = true;
      if (d.moved) {
        const width = Math.max(40, _window.w - TITLE_SIDE - TITLE_RIGHT);
        const total = SIM_FPS.length * (TITLE_HZ + TITLE_HZ_GAP) - TITLE_HZ_GAP;
        const maxScroll = Math.max(0, total - width);
        _titleHzScroll = 0;
        _sig = null;
      }
      return true;
    }
    if (_painting) {
      const dx = p.x - _lastPaintPx, dy = p.y - _lastPaintPy, dist = Math.hypot(dx, dy), steps = Math.max(1, Math.ceil(dist / 3));
      for (let n = 1; n <= steps; n++) { const t = n / steps; const px = _lastPaintPx + dx * t, py = _lastPaintPy + dy * t; const r = _hitRect(px, py, 'slot'); if (r) _setTemporalCell(r.i, _paintValue); }
      _lastPaintPx = p.x; _lastPaintPy = p.y; return true;
    }
    if (_scrollDrag?.pointerId === pid) {
      const dx = p.x - _scrollDrag.startX, dy = p.y - _scrollDrag.startY;
      if (Math.abs(dx) + Math.abs(dy) > 8) _scrollDrag.moved = true;
      if (_scrollDrag.moved) { const l = _layout(); _docScrollY = Math.max(0, Math.min(l.maxY, _scrollDrag.startScrollY - dy)); _pendingAction = null; _sig = null; }
      return true;
    }
    return true;
  },

  handleUp(e) {
    if (!_open) return false;
    const pid = e.pointerId ?? 0;
    _pointers.delete(pid);
    if (_painting) { _painting = false; return true; }
    if (_titleScrollDrag?.pointerId === pid) {
      const d = _titleScrollDrag;
      _titleScrollDrag = null;
      if (!d.moved && d.act !== 'rateStrip') _executeAction(d.act);
      return true;
    }
    if (_scrollDrag?.pointerId === pid) {
      if (!_scrollDrag.moved && _pendingAction) { const act = _pendingAction; _pendingAction = null; _executeAction(act); }
      _scrollDrag = null; return true;
    }
    _pendingAction = null; return true;
  },
};

if (typeof window !== 'undefined') {
  window._FpsPiano = FpsPiano;
  window.addEventListener('resize', () => {
    if (!_open || !_window) return;
    _resetWindowToFixedBounds();
    _docScrollY = 0;
    _titleHzScroll = 0;
    _sig = null;
  }, { passive: true });
}

export default FpsPiano;
