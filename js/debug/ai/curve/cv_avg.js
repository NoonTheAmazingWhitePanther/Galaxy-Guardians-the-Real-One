// → cv_avg.md#file
// @role: cmd_avg — 153 lines. Repeated rounds pooled into one reading, the longest verb in the console

import { MsProbe } from '../../../core/co_ms-probe.js';
import { _f, _n, _pad } from '../ai_util.js';
export const AVG = {
  // → cv_avg.md#avg

  async cmd_avg(a) {
    const sec     = Math.max(1, Math.min(120, _n(a[0], 10)));
    const settle  = Math.max(0, Math.min(60,  _n(a[1], 3)));
    const repeats = Math.max(1, Math.min(20,  _n(a[2], 6) | 0));
    if (this._busy) return this._say('a measurement is already running', 'bad');
    this._busy = true;

    // → cv_avg.md#cmd-avg
    let quantum = Infinity;
    {
      let prev = performance.now();
      for (let k = 0; k < 20000; k++) {
        const t = performance.now(), d = t - prev;
        if (d > 0 && d < quantum) quantum = d;
        prev = t;
      }
    }
    if (!isFinite(quantum)) quantum = 0;

    const mins = {}, maxs = {}, runs = {}, callsTotal = {};
    const soak = () => {
      let m = {};
      try { m = MsProbe.allAsMap() || {}; } catch (e) { return; }
      for (const [label, s] of Object.entries(m)) {
        if (!s || !s.n) continue;
        if (mins[label] === undefined || s.min < mins[label]) mins[label] = s.min;
        if (maxs[label] === undefined || s.max > maxs[label]) maxs[label] = s.max;
      }
    };

    let frames = 0, held = 0, done = 0;
    try {
      if (settle > 0) {
        this._say(`settling ${settle}s \u2014 engine live, nothing kept\u2026`);
        await new Promise(r => setTimeout(r, settle * 1000));
      }
      this._say(`holding ${repeats}\u00d7${sec}s = ${repeats * sec}s total`
              + ` \u00b7 quantum ${_f(quantum, 4)}ms\u2026`);
      const tStart = performance.now();
      for (let rep = 0; rep < repeats; rep++) {
        try { MsProbe.resetAll(); } catch (e) {}
        const t0 = performance.now(), deadline = t0 + sec * 1000;
        const poll = setInterval(soak, 250);
        await new Promise(res => {
          const step = () => {
            frames++;
            if (performance.now() >= deadline) return res();
            requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        });
        clearInterval(poll);
        soak();
        let m = {};
        try { m = MsProbe.allAsMap() || {}; } catch (e) {}
        for (const [label, s] of Object.entries(m)) {
          const c = s?.calls || 0;
          if (!runs[label]) { runs[label] = []; callsTotal[label] = 0; }
          callsTotal[label] += c;
          runs[label].push(c ? (s.total || 0) / c : null);
        }
        done = rep + 1;
        this._say(`  \u00b7 repeat ${done}/${repeats} done`);
      }
      held = performance.now() - tStart;
    } finally {
      this._busy = false;
    }

    const measured = [], quant = [], sparse = [], silent = [];
    const means = {}, calls = {}, spreads = {}, verdicts = {};
    for (const [label, list] of Object.entries(runs)) {
      const seen = list.filter(v => v !== null);
      const c = callsTotal[label] || 0;
      calls[label] = c;
      if (!seen.length) { silent.push(label); continue; }
      const mean = seen.reduce((x, y) => x + y, 0) / seen.length;
      const lo = Math.min(...seen), hi = Math.max(...seen);
      const spread = mean > 0 ? (hi - lo) / mean : 0;
      const k = Math.max(1, Math.floor(seen.length / 3));
      const head = seen.slice(0, k).reduce((x, y) => x + y, 0) / k;
      const tail = seen.slice(-k).reduce((x, y) => x + y, 0) / k;
      const drift = mean > 0 ? (tail - head) / mean : 0;
      const quantized = quantum > 0 && mean < quantum;
      let verdict = 'STEADY';
      if (Math.abs(drift) > 0.10) verdict = drift > 0 ? 'DRIFT\u2191' : 'DRIFT\u2193';
      else if (spread > 0.15) verdict = 'SPIKY';
      means[label] = mean; spreads[label] = spread; verdicts[label] = verdict;
      const row = { label, mean, lo, hi, spread, verdict, calls: c, quantized,
                    subs: seen, wLo: mins[label], wHi: maxs[label] };
      if (seen.length < repeats) sparse.push(row);
      else if (quantized) quant.push(row);
      else measured.push(row);
    }
    const perFrame  = r => (frames > 0 ? r.calls / frames : 0);
    const frameCost = r => r.mean * perFrame(r);
    const bym = (x, y) => frameCost(y) - frameCost(x);
    measured.sort(bym); quant.sort(bym); sparse.sort(bym);

    this._held = { sec: held / 1000, frames, at: Date.now(), quantum,
                   repeats: done, subSec: sec,
                   means, calls, mins, maxs, spreads, verdicts };

    const line = r => '  ' + (r.quantized ? 'q' : r.verdict === 'STEADY' ? '\u00b7' : '!')
      + ' ' + _pad(r.label, 30)
      + _pad(_f(r.mean, 3), 10)
      + _pad(_f(frameCost(r), 3), 10)
      + _pad(_f(r.lo, 3), 9) + _pad(_f(r.hi, 3), 9)
      + _pad((r.spread * 100).toFixed(0) + '%', 7)
      + _pad(r.verdict, 8) + r.calls + '\n';

    const steady = measured.filter(r => r.verdict === 'STEADY').length;
    let body = '';
    body += '  design     ' + done + ' repeats \u00d7 ' + sec + 's = '
          + _f(held / 1000, 1) + 's actual, ' + frames + ' frames ('
          + _f(frames / (held / 1000 || 1), 1) + ' fps)\n';
    body += '  quantum    ' + _f(quantum, 4) + 'ms\n';
    body += '  STEADY     ' + steady + ' of ' + measured.length
          + '   (spread < 15%, no drift \u2014 these you may reason with)\n';
    body += '  unsteady   ' + (measured.length - steady)
          + '   (SPIKY or DRIFT \u2014 the mean is an average of unlike things)\n';
    body += '  QUANTIZED  ' + quant.length + '   (a hit rate, NOT a duration)\n';
    body += '  partial    ' + sparse.length + '   (missed at least one repeat)\n';
    body += '  SILENT     ' + silent.length + '   (never fired \u2014 no reading, not zero)\n\n';
    body += '  ' + _pad('label', 32) + _pad('mean', 10) + _pad('ms/frame', 10)
                 + _pad('sub-lo', 9)
                 + _pad('sub-hi', 9) + _pad('spread', 7) + _pad('verdict', 8) + 'calls\n';
    for (const r of measured) body += line(r);
    for (const r of quant)    body += line(r);
    for (const r of sparse)   body += line(r);
    if (silent.length) body += '\n  SILENT: ' + silent.join(' ') + '\n';
    body += '\n  mean   = mean of the ' + done + ' sub-means, each total/calls over '
          + sec + 's\n  sub-lo/hi = the smallest and largest SUB-MEAN, not the'
          + ' smallest sample.\n  A wide spread means the mean is not a property'
          + ' of the engine.\n'
          + '  ms/frame = mean \u00d7 calls-per-frame. THE TABLE IS SORTED BY THIS,'
          + ' not by mean:\n  a cheap call made 125\u00d7 a frame outranks an expensive'
          + ' one made once.\n';
    this._report('MS AVG \u2014 ' + done + '\u00d7' + sec + 's \u00b7 '
               + steady + ' steady, ' + (measured.length - steady) + ' unsteady, '
               + quant.length + ' quantized', body);
  },
};
