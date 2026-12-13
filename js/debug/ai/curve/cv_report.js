// → cv_report.md#file
// @role: the aggregator and the report writer — how a set of rounds becomes a table, plus cmd_report

import { Plan } from '../../de_ai-plan.js';
import { _bestNoise, _f, _pad } from '../ai_util.js';
import { state } from '../../../core/co_state.js';
export const REPORT = {
  _curveAgg(vals, acc) {
    const mean = xs => xs.reduce((p, q) => p + q, 0) / xs.length;
    const sd = xs => xs.length < 2 ? 0
      : Math.sqrt(xs.reduce((s, x) => s + (x - mean(xs)) ** 2, 0) / (xs.length - 1));
    const pts = vals.filter(v => acc.get(v).length)
      .map(v => ({ v, m: mean(acc.get(v)), s: sd(acc.get(v)), n: acc.get(v).length }))
      .sort((p, q) => p.v - q.v);
    if (pts.length < 2) return null;
    const withVar = pts.filter(p => p.n > 1).map(p => p.s ** 2);
    const noise = withVar.length ? Math.sqrt(mean(withVar)) : 0;
    return { pts, noise, range: Math.max(...pts.map(p => p.m)) - Math.min(...pts.map(p => p.m)) };
  },

  _curveReport(key, vals, acc, rounds, burst, liveT, seenT, aborted, log = []) {
    const mean = xs => xs.reduce((p, q) => p + q, 0) / xs.length;
    const sd = xs => xs.length < 2 ? 0
      : Math.sqrt(xs.reduce((s, x) => s + (x - mean(xs)) ** 2, 0) / (xs.length - 1));
    const pts = vals.filter(v => acc.get(v).length)
      .map(v => ({ v, m: mean(acc.get(v)), s: sd(acc.get(v)), n: acc.get(v).length }))
      .sort((p, q) => p.v - q.v);
    if (pts.length < 2) return 'not enough data \u2014 every burst came back thin';

    // → cv_report.md#curvereport
    const withVar = pts.filter(p => p.n > 1).map(p => p.s ** 2);
    const noise = withVar.length ? Math.sqrt(mean(withVar)) : 0;

    const out = [
      `env      ${state?.bodies?.length ?? '?'} bodies \u00b7 grid live ${seenT ? ((liveT / seenT) * 100).toFixed(0) : '?'}% \u00b7 ` +
      // → cv_report.md#out
      `${window.Sim?.bufferPx ?? '?'} \u00b7 ${pts.length}\u00d7${Math.max(...pts.map(p => p.n))}\u00d7${burst}f` +
      (Math.max(...pts.map(p => p.n)) < rounds ? ` (asked ${rounds}, stopped early)` : ''),
      ...pts.map(p => '  ' + _pad(p.v, 8) + _pad(_f(p.m), 9) +
        (p.n > 1 ? `\u00b1${_f(p.s)}${p.s === 0 ? ' (!)' : ''}` : '(1 round)')),
    ];
    if (pts.some(p => p.n > 1 && p.s === 0)) {
      out.push('         (!) zero spread \u2014 vsync-quantised, not precise; add rounds before trusting that point');
    }

    const xb = mean(pts.map(p => p.v)), yb = mean(pts.map(p => p.m));
    const den = pts.reduce((s, p) => s + (p.v - xb) ** 2, 0);
    const range = Math.max(...pts.map(p => p.m)) - Math.min(...pts.map(p => p.m));
    const flat = range < noise * 2;
    if (flat) {
      out.push(`NO EFFECT  range ${_f(range)}ms across ${pts[0].v}\u2026${pts[pts.length - 1].v} is under the ${_f(noise * 2)}ms floor \u2014 no fit attempted`);
    } else if (den > 0) {
      const m = pts.reduce((s, p) => s + (p.v - xb) * (p.m - yb), 0) / den;
      const b = yb - m * xb;
      const ssRes = pts.reduce((s, p) => s + (p.m - (m * p.v + b)) ** 2, 0);
      const ssTot = pts.reduce((s, p) => s + (p.m - yb) ** 2, 0);
      const r2 = ssTot > 0 ? 1 - ssRes / ssTot : 1;
      const maxRes = Math.max(...pts.map(p => Math.abs(p.m - (m * p.v + b))));
      out.push(pts.length < 3
        ? `fit      ms = ${_f(b)} + ${_f(m, 3)}\u00d7${key}   (2 points \u2014 a line, not a fit; no R2)`
        : `fit      ms = ${_f(b)} + ${_f(m, 3)}\u00d7${key}   R2 ${r2.toFixed(4)}   max resid ${_f(maxRes)}`);
      if (pts.length >= 3 && r2 < 0.98) out.push('         \u26a0 NOT LINEAR \u2014 read the points, not the slope');
      if (log.length >= 6) {
        const res = log.map(e => ({ seq: e.seq, r: e.ms - (m * e.v + b) }));
        const half = Math.floor(res.length / 2);
        const early = mean(res.slice(0, half).map(e => e.r));
        const late  = mean(res.slice(-half).map(e => e.r));
        const drift = late - early;
        if (Math.abs(drift) > Math.max(noise, 0.5)) {
          out.push(`drift    ${drift > 0 ? '+' : ''}${_f(drift)}ms early\u2192late \u2014 the world moved under the run. ` +
                   `Interleaving hid it from the slope; if this knob causes it, the slope UNDER-reports.`);
        }
      }
    }
    out.push(`noise    \u00b1${_f(noise)}ms pooled from round spread \u2014 deltas under ${_f(noise * 2)}ms are not readable`);
    if (noise > 0) {
      if (noise < _bestNoise) _bestNoise = noise;
      else if (noise > _bestNoise * 2) {
        out.push(`         \u26a0 ${_f(noise / _bestNoise, 1)}\u00d7 this session's best floor (\u00b1${_f(_bestNoise)}ms) \u2014 the device is hot. ` +
                 `Rest it and re-run; a cold POCO resolves ~7\u00d7 finer.`);
      }
    }
    if (rounds % pts.length !== 0) {
      out.push(`         positions unbalanced (${rounds} rounds, ${pts.length} values) \u2014 use x${pts.length} for a full rotation`);
    }
    if (aborted) out.push(`ABORTED  ${aborted}`);
    return out.join('\n');
  },

  // → cv_report.md#report

  cmd_report() { this._report('PLAN', Plan.report()); },
};
