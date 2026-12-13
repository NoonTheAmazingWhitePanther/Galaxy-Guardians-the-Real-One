// → mr_maprule.md#file
// @role: MapRule — the landlord. Declares renters, owns the anchor and the lattice size

import { SUN } from '../../co_state.js';
import { ManualOverrides } from '../../co_governor.js';
import { Renter } from './mr_renter.js';
import { ForceField } from './mr_force-field.js';
export const MapRule = {
  _renters: new Map(),
  _scenes: new Map(),

  // → mr_maprule.md#maprule
  get anchorSpan() { return ManualOverrides.get('sunMapSpan', 12000); },

  get latticeN() {
    return Math.max(8, Math.min(512, ManualOverrides.get('fieldLatticeN', 96) | 0));
  },

  _anchor: { x: NaN, y: NaN, span: 0 },

  anchorWatch() {
    const a = this._anchor, span = this.anchorSpan;
    if (a.x === SUN.x && a.y === SUN.y && a.span === span) return false;
    a.x = SUN.x; a.y = SUN.y; a.span = span;
    this.stats.anchorMoves = (this.stats.anchorMoves || 0) + 1;    // → mr_maprule.md#anchorwatch
    const res = ManualOverrides.get('mapRuleRes', 1);
    for (const r of this._renters.values()) { r._res = 0; r._applyResolution(res); }
    return true;
  },

  stats: { renters: 0, channels: 0, cells: 0, roster: '', forceHot: 0, anchorMoves: 0, idle: 0, fieldMs: 0, top: '—' },

  ledger() {
    const rows = [];
    for (const r of this._renters.values()) {
      const g = r.grid, w = r.win;
      const t = Math.max(1, w.ticks);
      let nonzero = 0;
      const d = g.data;
      for (let i = 0; i < d.length; i++) if (d[i] !== 0) nonzero++;
      rows.push({
        name: r.name,
        dims: `${g.cols}×${g.rows}`,
        ch: g.channels,
        cells: g.cols * g.rows,
        kb: Math.round((g.data.length * 3 * 4) / 1024),    // → mr_maprule.md#ledger
        res: +r._res.toFixed(2),
        skip: r.skip, sm: r.smoothing,
        deposits: r._deposits.size,
        splatEnergy: r._splatEnergy,
        nonzero,
        idlePct: Math.round((w.idleTicks / t) * 100),
        decayMsPerTick: +(w.decayMs / t).toFixed(4),
        smoothMsPerRun: +(w.smoothRuns ? w.smoothMs / w.smoothRuns : 0).toFixed(4),
        paintMsPerTick: +(w.paintMs / t).toFixed(4),
        paintOps: w.paintOps,
        msPerTick: +((w.decayMs + w.smoothMs + w.paintMs) / t).toFixed(4),
        window: t,
      });
      r.win = { ticks: 0, decayMs: 0, smoothMs: 0, smoothRuns: 0, idleTicks: 0, paintMs: 0, paintOps: 0 };
    }
    rows.sort((a, b) => b.msPerTick - a.msPerTick);
    return rows;
  },

  ledgerText() {
    const rows = this.ledger();
    const head = 'RENTER            DIMS      CH  CELLS   KB   RES  IDLE%  ms/tick  decay/t  smooth/run  paint/t  pOps  dep  nz';
    const lines = rows.map(r =>
      `${r.name.padEnd(17)} ${r.dims.padEnd(9)} ${String(r.ch).padEnd(3)} ${String(r.cells).padEnd(7)} ${String(r.kb).padEnd(4)} ${String(r.res).padEnd(4)} ${String(r.idlePct).padEnd(6)} ${String(r.msPerTick).padEnd(8)} ${String(r.decayMsPerTick).padEnd(8)} ${String(r.smoothMsPerRun).padEnd(11)} ${String(r.paintMsPerTick).padEnd(8)} ${String(r.paintOps).padEnd(5)} ${String(r.deposits).padEnd(4)} ${r.nonzero}`);
    const total = rows.reduce((a, r) => a + r.msPerTick, 0);
    return [head, ...lines, `TOTAL field ms/tick: ${total.toFixed(4)}  ·  anchorMoves: ${this.stats.anchorMoves}`].join('\n');
  },

  refreshAll(tick) {
    this.anchorWatch();
    let ch = 0, cells = 0;
    const names = [];
    for (const r of this._renters.values()) {
      // → mr_maprule.md#refreshall
      if (r.resKnob) r.resBias = r._baseBias * ManualOverrides.get(r.resKnob, 1);
      r._applyResolution(ManualOverrides.get('mapRuleRes', 1));
      r.refresh(tick);
      ch += r.channels.length;
      cells += r.grid.cols * r.grid.rows;
      names.push(r.name + '(' + r.channels.length + ')');
    }
    const st = this.stats;
    st.renters = this._renters.size;
    st.channels = ch;
    st.cells = cells;
    st.roster = names.join(' ');
    st.forceHot = ForceField._hotTicks;
    let idle = 0, ms = 0, ticks = 0, topMs = -1, topName = '—';
    for (const r of this._renters.values()) {
      if (r._deposits.size === 0 && !r._splatEnergy) idle++;
      const rMs = r.win.decayMs + r.win.smoothMs + r.win.paintMs;
      ms += rMs;
      ticks = Math.max(ticks, r.win.ticks);
      const per = r.win.ticks ? rMs / r.win.ticks : 0;
      if (per > topMs) { topMs = per; topName = r.name; }
    }
    st.idle = idle;
    st.fieldMs = +(ticks ? ms / ticks : 0).toFixed(3);
    st.top = topMs > 0 ? `${topName} ${topMs.toFixed(3)}ms` : '—';
  },

  declare(name, contract) {
    if (this._renters.has(name)) return this._renters.get(name);
    const r = new Renter(name, contract);
    this._renters.set(name, r);
    return r;
  },

  get(name) { return this._renters.get(name) || null; },

  get names() { return [...this._renters.keys()]; },

  list() {
    const out = [];
    for (const r of this._renters.values()) {
      out.push({ name: r.name, skip: r.skip, cells: r.grid.cols * r.grid.rows,
                 channels: r.channels.join(','), res: r._res });
    }
    return out;
  },

  setResolution(name, mult) { this._renters.get(name)?._applyResolution(mult); },

  scene(name, x0, y0, w, h) { this._scenes.set(name, { x0, y0, w, h }); },

  watchScene(sceneName, renterName, chName) {
    const s = this._scenes.get(sceneName), r = this._renters.get(renterName);
    if (!s || !r) return 0;
    const c = r.chIndex(chName);
    if (c < 0) return 0;
    const g = r.grid;
    const c0 = g.colOf(s.x0), c1 = g.colOf(s.x0 + s.w);
    const r0 = g.rowOf(s.y0), r1 = g.rowOf(s.y0 + s.h);
    let sum = 0, n = 0;
    for (let rr = r0; rr <= r1; rr++) for (let cc = c0; cc <= c1; cc++) {
      sum += r.smoothed[g.index(cc, rr) + c]; n++;
    }
    return n ? sum / n : 0;
  },
};
