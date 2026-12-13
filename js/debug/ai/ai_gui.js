// → ai_gui.md#file
// @role: the console's layout verbs — knobs, buttons, panels and the grid. A part of AiConsole, assembled by the barrel; bodies were MOVED, not rewritten
import { ManualOverrides } from '../../core/co_governor.js';
import { state } from '../../core/co_state.js';
import { InDroplist } from '../../input/in_droplist.js';
import { KnobList } from '../../ui/maps/ma_knob-list.js';
import { KnobInfo } from '../de_knob-info.js';
import { DebugRouter } from '../de_router.js';
import { _n, _pad } from './ai_util.js';

export const gui = {
  cmd_layout() {
    const G = (typeof window !== 'undefined' && window._GuiEditor) || null;
    const M = (typeof window !== 'undefined' && window._GuiMaterializer) || null;
    const w = window.innerWidth | 0, h = window.innerHeight | 0;
    const lines = [
      `viewport     ${w}\u00d7${h}   (${w >= h ? 'LANDSCAPE' : 'PORTRAIT'})`,
      `dpr          ${window.devicePixelRatio || 1}`,
    ];
    if (G) {
      lines.push(`book         ${G._orient === 'L' ? 'LANDSCAPE' : 'PORTRAIT'}`);
      lines.push(`grid         ${G._cols}\u00d7${G._rows}  cell ${G._cell} gap ${G._gap} safe ${G._safe}`);
      const pages = Object.keys(G.layouts || {});
      lines.push(`pages        ${pages.length}`);
      for (const p of pages) {
        lines.push(`  ${_pad(p, 16)} ${Object.keys(G.layouts[p] || {}).length} widgets`);
      }
    } else lines.push('(GuiEditor not exposed on window._GuiEditor)');
    if (M) lines.push(`live page    ${M._pageId || '(none)'}`);
    this._report('LAYOUT', lines.join('\n'));
  },

  cmd_knobs(a) {
    const filt = (a[0] || '').toLowerCase();
    let cat = [];
    try { cat = KnobList.list() || []; } catch (_) {}
    if (!cat.length) return this._say('knob catalog not loaded \u2014 open the KNOBS tab once, then retry.', 'bad');
    // → ai_gui.md#cmd-knobs
    const rows = [];
    let hits = 0;
    for (const k of cat) {
      let desc = '';
      try { desc = KnobInfo.get(k.key) || ''; } catch (_) {}
      const hay = (k.key + ' ' + (k.name || '') + ' ' + desc).toLowerCase();
      if (filt && !hay.includes(filt)) continue;
      const man = ManualOverrides.isManual(k.key);
      const val = ManualOverrides.get(k.key, '(auto)');
      rows.push('  ' + _pad(k.key, 26) + _pad(man ? 'MANUAL' : 'auto', 8) + _pad(val, 10) + (k.panel || ''));
      hits++;
      if (filt && desc) rows.push('      \u21b3 ' + desc);
    }
    this._report(`KNOBS (${hits}${filt ? ' matching "' + filt + '"' : ''})`, rows.join('\n') || '(none)');
  },

  cmd_knob(a) {
    const key = a[0];
    if (!key) return this._say('usage: knob <key> [value|auto]', 'bad');
    if (a.length < 2) {
      const man = ManualOverrides.isManual(key);
      return this._say(`${key} = ${ManualOverrides.get(key, '(auto)')}  [${man ? 'MANUAL' : 'AUTO'}]`);
    }
    if (String(a[1]).toLowerCase() === 'auto') {
      try { ManualOverrides.reset(key); } catch (_) {}
      return this._say(`${key} \u2192 AUTO`, 'good');
    }
    const val = _n(a[1], NaN);
    if (!Number.isFinite(val)) return this._say(`not a number: ${a[1]}`, 'bad');
    try { ManualOverrides.set(key, val); } catch (e) { return this._say('! ' + e.message, 'bad'); }
    this._say(`${key} \u2192 ${val}`, 'good');
  },

  cmd_buttons(a) {
    const filt = (a[0] || '').toLowerCase();
    let list = [];
    try { list = InDroplist.list() || []; } catch (_) {}
    const rows = list
      .filter(e => !filt || (e.id + ' ' + e.name).toLowerCase().includes(filt))
      .map(e => '  ' + _pad(e.id, 22) + _pad(e.kind, 9) + (e.name || ''));
    this._report(`WIDGETS (${rows.length})`, rows.join('\n') || '(none)');
  },

  cmd_panels(a) {
    const sub = (a[0] || 'tile').toLowerCase();
    let ps = [];
    try { ps = DebugRouter.panels || []; } catch (_) {}
    if (!ps.length) return this._say('no panels loaded \u2014 open Debug once first.', 'bad');

    if (sub === 'show') {
      for (const p of ps) { p.visible = true; p.minimized = false; p.shrunk = false; p._chromeDirty = true; }
      return this._say(`${ps.length} panels shown`, 'good');
    }
    if (sub === 'scale') {
      const s = Math.max(0.3, Math.min(2, _n(a[1], 0.7)));
      for (const p of ps) { p.contentScale = s; p._chromeDirty = true; }
      return this._say(`${ps.length} panels \u2192 contentScale ${s}`, 'good');
    }
    if (sub === 'reset') {
      for (const p of ps) { p.contentScale = 1; p._chromeDirty = true; }
      try { DebugRouter.clampAllToViewport(); } catch (_) {}
      return this._say(`${ps.length} panels restored`, 'good');
    }
    if (sub === 'tile') {
      // → ai_gui.md#cmd-panels
      const vw = window.innerWidth | 0, vh = window.innerHeight | 0;
      const pad = 6, top = 56;
      const visible = ps.filter(p => p.visible !== false);
      const cw = Math.max(80, Math.ceil(Math.max(...visible.map(p => p.w || 120))));
      const chh = Math.max(60, Math.ceil(Math.max(...visible.map(p => p.h || 90))));
      const cols = Math.max(1, Math.floor((vw - pad) / (cw + pad)));
      let i = 0, over = 0;
      for (const p of visible) {
        const c = i % cols, r = (i / cols) | 0;
        p.x = pad + c * (cw + pad);
        p.y = top + r * (chh + pad);
        if (p.y + chh > vh) over++;
        p._chromeDirty = true;
        i++;
      }
      try { DebugRouter.clampAllToViewport(); } catch (_) {}
      this._report('PANEL PARADE',
        `panels    ${visible.length}\n` +
        `pitch     ${cw}\u00d7${chh}\n` +
        `grid      ${cols} cols \u00d7 ${Math.ceil(visible.length / cols)} rows\n` +
        `viewport  ${vw}\u00d7${vh}\n` +
        (over ? `overflow  ${over} panels ran past the bottom \u2014 try: panels scale 0.5` : 'overflow  none \u2014 the whole wall fits'));
      return;
    }
    this._say('usage: panels <tile|scale|show|reset> [n]', 'bad');
  },

  // → ai_gui.md#gui

  _gridOk() {
    const G = (typeof window !== 'undefined') && window._GravityField;
    return !!(G && G.active);
  },

  _autoBox(frames) {
    const per = (typeof window !== 'undefined' && window._VsyncProbe?.periodMs) || 16.7;
    return Math.max(2000, Math.min(60000, frames * Math.max(8, per) * 1.5));
  },

  _gridState() {
    const G = (typeof window !== 'undefined') && window._GravityField;
    if (!G) return { mode: '?', ok: false, canWarm: false, label: '(handle not exposed)', n: 0, min: 0 };
    const n = state?.bodies?.length ?? 0;
    const min = ManualOverrides.get('gravGridMinBodies', 80);
    const mode = !G.enabled ? 'OFF'
      : n === 0 ? 'EMPTY'
      : n < min ? 'SMALL'
      : G.active ? 'GRID' : 'WARMUP';
    const label = {
      OFF:    'OFF \u2014 gravGridOn 0, gravity is legacy all-pairs by choice',
      EMPTY:  'ASLEEP (EMPTY) \u2014 no bodies, no gravity work to do',
      SMALL:  `ASLEEP (SMALL) \u2014 ${n} bodies < gravGridMinBodies ${min}; the legacy loop is CHEAPER here, this is correct`,
      WARMUP: 'WARMUP \u2014 still building, gravity on LEGACY all-pairs',
      GRID:   'GRID \u2014 grid path live',
    }[mode];
    return { mode, ok: mode === 'GRID', canWarm: mode === 'WARMUP', label, n, min };
  },

  _atlasState(quietMs = 700) {
    const A = (typeof window !== 'undefined') && window._DotAtlas;
    if (!A || !A.bakes) {
      return { ok: true, known: false, quietFor: null, firstEver: 0,
               label: '(no _DotAtlas handle — atlas state unknown)' };
    }
    const b = A.bakes;
    const quietFor = (b.lastFirstAt === -Infinity)
      ? Infinity
      : performance.now() - b.lastFirstAt;
    const ok = quietFor >= quietMs;
    return {
      ok, known: true, quietFor, firstEver: b.firstEver, total: b.total,
      label: ok
        ? `atlas SETTLED — ${b.firstEver} first bakes, none for ${
            quietFor === Infinity ? 'this session' : (quietFor / 1000).toFixed(1) + 's'}`
        : `atlas BAKING — last first-ever bake ${(quietFor / 1000).toFixed(1)}s ago (${b.firstEver} so far)`,
    };
  },

};
