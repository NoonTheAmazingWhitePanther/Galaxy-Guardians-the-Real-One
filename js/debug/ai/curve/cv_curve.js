// → cv_curve.md#file
// @role: cmd_curve — sweep a knob across its range and read the shape of the cost

import { ManualOverrides } from '../../../core/co_governor.js';
import { KnobList } from '../../../ui/maps/ma_knob-list.js';
import { _n } from '../ai_util.js';
// → cv_curve.md#curve
import { _f } from '../ai_util.js';
export const CURVE = {

  async cmd_curve(a) {
    const key = a[0];
    if (!key) return this._say('usage: curve <knob> <v1> <v2> [v3...] [x<rounds>] [f<burst>]', 'bad');
    let rounds = 4, burst = 30, need = 0;
    const vals = [];
    for (const tok of a.slice(1)) {
      const s = String(tok);
      if (/^x\d+$/i.test(s)) { rounds = Math.max(2, Math.min(12, parseInt(s.slice(1), 10))); continue; }
      if (/^f\d+$/i.test(s)) { burst = Math.max(10, Math.min(240, parseInt(s.slice(1), 10))); continue; }
      const nd = /^need([\d.]+)$/i.exec(s);
      if (nd) { need = Math.max(0, parseFloat(nd[1]) || 0); continue; }
      const n = _n(s, NaN);
      if (Number.isFinite(n)) vals.push(n);
    }
    if (vals.length < 2) return this._say('need at least two values \u2014 e.g. curve physicsSubsteps 2 4 6 8', 'bad');
    // → cv_curve.md#cmd-curve
    if (!ManualOverrides.isKnown?.(key) && !(key in ManualOverrides)) {
      let known = false;
      try { known = (KnobList.list() || []).some(k => k.key === key); } catch (_) {}
      if (!known) return this._say(`unknown knob: ${key} \u2014 try: knobs ${key.slice(0, 4)}`, 'bad');
    }
    if (this._busy) return this._say('a measurement is already running', 'bad');
    this._busy = true;
    this._lastAborted = null;

    const geom  = new Set(['gravGridCols', 'mapRuleRes']).has(key);
    const heavy = new Set(['renderScale', 'guiScale', 'fieldResBurn', 'mapRuleRes', 'gravGridCols', 'sunMapSpan', 'sunMapNearR']).has(key);
    const settle = heavy ? 30 : 6;
    const REBUILD_BUDGET = 12;
    if (geom) {
      const cap = Math.max(2, Math.floor(REBUILD_BUDGET / vals.length));
      if (rounds > cap) { rounds = cap; this._say(`  ${key} rebuilds the lattice per write \u2014 rounds capped at ${cap} (\u2264${REBUILD_BUDGET} rebuilds)`); }
    }
    if (heavy) this._say(`  ${key} reallocates on write \u2014 settle raised to ${settle} frames per burst`);

    const wasManual = ManualOverrides.isManual(key);
    // .base(), NOT .get() — see ai_stats.md#base-restore.
    const wasValue  = ManualOverrides.base(key, null);
    const needGrid  = this._gridState().ok;
    const acc = new Map(vals.map(v => [v, []]));
    let liveT = 0, seenT = 0, aborted = null, early = null;
    const log = [];                                   // → cv_curve.md#log

    try {
      const pf = await this._floorCheck(3, Math.min(burst, 30));
      this._lastFloor = pf.sd; this._lastFloorAt = performance.now();
      this._say(`  preflight floor \u00b1${_f(pf.sd)}ms \u2014 resolves ${_f(pf.sd * 2)}ms` +
                (pf.sd > 2.5 ? '  \u26a0 HOT \u2014 rest the device for a 7\u00d7 finer floor' : ''));
      if (need > 0 && pf.sd * 2 > need) {
        this._say(`\u2716 aborted before spending the run \u2014 floor ${_f(pf.sd * 2)}ms cannot resolve the ${_f(need)}ms asked for.`, 'bad');
        this._lastAborted = `preflight floor ${_f(pf.sd * 2)}ms < need ${_f(need)}ms`;
        return;
      }
      this._say(`CURVE ${key}: ${vals.length} values \u00d7 ${rounds} rounds \u00d7 ${burst}f = ${vals.length * rounds * burst} frames\u2026`);
      for (let r = 0; r < rounds && !aborted; r++) {
        for (let i = 0; i < vals.length; i++) {
          const v = vals[(i + r) % vals.length];           // → cv_curve.md#v
          ManualOverrides.setMachine(key, v);
          if (needGrid && !(await this._stabilize())) { aborted = `grid would not stabilise at ${key}=${v}`; break; }
          await this._sample(settle, 3000);
          let live = 0, seen = 0;
          const s = this._measure(await this._sample(burst, this._autoBox(burst), () => {
            seen++; if (this._gridOk()) live++;
          }));
          liveT += live; seenT += seen;
          if (s.n >= 5) { acc.get(v).push(s.avg); log.push({ v, ms: s.avg, seq: log.length }); }
        }
        if (need > 0 && r >= 1) {
          const g = this._curveAgg(vals, acc);
          if (g && g.range + 2 * g.noise < need) {
            early = `no effect \u2265${_f(need)}ms \u2014 decided after ${r + 1} rounds`;
            break;
          }
          if (g && g.range - 2 * g.noise > need) {
            early = `effect \u2265${_f(need)}ms confirmed \u2014 decided after ${r + 1} rounds`;
            break;
          }
        }
      }
      if (early) this._say(`  \u23f9 stopped early: ${early}`, 'good');
      else if (need > 0) {
        const g = this._curveAgg(vals, acc);
        if (g && g.range - 2 * g.noise <= need && g.range + 2 * g.noise >= need) {
          this._say(`  \u2014 undecided at need ${_f(need)}ms after ${rounds} rounds. ` +
            `Range ${_f(g.range)} \u00b1${_f(2 * g.noise)}. Needs a floor under \u00b1${_f(Math.abs(need - g.range) / 2)}ms, or a threshold above ${_f(g.range + 2 * g.noise)}ms.`, 'bad');
        }
      }
      this._report(`CURVE ${key}`, this._curveReport(key, vals, acc, rounds, burst, liveT, seenT, aborted, log));
    } catch (e) {
      this._say('! ' + (e?.message || e), 'bad');
    } finally {
      try { if (wasManual) ManualOverrides.setMachine(key, wasValue); else ManualOverrides.reset(key); } catch (_) {}
      try { if (needGrid && !this._gridState().ok) await this._regrid(); } catch (_) {}
      this._busy = false;
    }
  },
};
