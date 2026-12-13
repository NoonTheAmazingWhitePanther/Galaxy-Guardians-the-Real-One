// → cv_smooth.md#file
// @role: cmd_smooth — the smooth command, the one verb here that is not a measurement

import { MapRule } from '../../../core/maps/ma_map-rule.js';
export const SMOOTH = {
  cmd_smooth() {
    const rows = [], zeros = [];
    let total = 0, waste = 0;
    try {
      for (const r of MapRule._renters.values()) {
        const w = r.win, g = r.grid;
        if (!w || !g) continue;
        const t = Math.max(1, w.ticks);
        const msTick = w.smoothMs / t;
        total += msTick;
        rows.push({
          name: r.name, sm: r.smoothing, skip: r.skip, runs: w.smoothRuns,
          msRun: w.smoothRuns ? w.smoothMs / w.smoothRuns : 0, msTick,
        });
        if (r.smoothing === 0) {
          const kb = Math.round((g.data.length * 2 * 4) / 1024);    // → cv_smooth.md#kb
          waste += kb;
          zeros.push(`   ${r.name.padEnd(18)} ${kb} KB`);
        }
      }
    } catch (e) {
      this._say('! smooth: ' + e.message, 'bad');
      return;
    }
    if (!rows.length) { this._report('SMOOTHING BILL', 'No renters have declared yet — run the sim first.'); return; }

    rows.sort((a, b) => b.msTick - a.msTick);
    const pct = (ms) => ((ms / 16.7) * 100).toFixed(2) + '%';
    const body = [];
    body.push('RENTER             SM SKIP   RUNS   ms/run   ms/tick  %frame');
    for (const r of rows) {
      body.push(`${r.name.padEnd(18)} ${String(r.sm).padEnd(2)} ${String(r.skip).padEnd(4)} ${String(r.runs).padEnd(6)} ${r.msRun.toFixed(4).padEnd(8)} ${r.msTick.toFixed(4).padEnd(8)} ${pct(r.msTick)}`);
    }
    body.push('');
    body.push(`SMOOTHING TOTAL: ${total.toFixed(4)} ms/tick  ·  ${pct(total)} of a 16.7ms frame`);
    body.push('');
    if (zeros.length) {
      body.push('ZERO-SMOOTHING RENTERS — buffers held, never written:');
      body.push(...zeros);
      body.push(`   → ${waste} KB reclaimable, and sample2 falls back to the RAW grid once they are null.`);
    } else {
      body.push('Every renter blurs — nothing is holding a buffer it cannot use.');
    }
    body.push('');
    body.push('Window counts since the last `ledger` (which resets it; this does not).');
    body.push('Let it run a while before reading, or ms/tick is one sample pretending to be a rate.');
    this._report('SMOOTHING BILL', body.join('\n'));
  },
};
