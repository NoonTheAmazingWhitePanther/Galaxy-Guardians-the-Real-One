// → cv_floor.md#file
// @role: cmd_floor and _floorCheck — is this device fit to measure? Ten seconds to find out

import { _f, _n } from '../ai_util.js';
import { state } from '../../../core/co_state.js';
export const FLOOR = {
  // → cv_floor.md#floor

  async cmd_floor(a) {
    const rounds = Math.max(2, Math.min(10, _n(a[0], 4) | 0));
    const burst  = Math.max(10, Math.min(120, _n(a[1], 30) | 0));
    if (this._busy) return this._say('a measurement is already running', 'bad');
    this._busy = true;
    try {
      const f = await this._floorCheck(rounds, burst);
      this._lastFloor = f.sd; this._lastFloorAt = performance.now();
      this._report('FLOOR', [
        `sample   ${rounds}\u00d7${burst}f at the live settings, no knob touched`,
        `frame    ${_f(f.mean)}ms mean \u00b7 repeats ${f.runs.map(x => _f(x)).join('  ')}`,
        `floor    \u00b1${_f(f.sd)}ms \u2014 resolves ${_f(f.sd * 2)}ms`,
        `verdict  ${f.sd <= 1.0 ? 'COLD \u2014 fit for fine work'
                  : f.sd <= 2.5 ? `WARM \u2014 only effects above ${_f(f.sd * 2)}ms are readable`
                  : 'HOT \u2014 rest the device. A rested POCO reaches \u00b10.7ms; measuring now wastes the run.'}`,
        `bodies   ${state?.bodies?.length ?? '?'}   grid ${this._gridState().mode}`,
      ].join('\n'));
    } catch (e) {
      this._say('! ' + (e?.message || e), 'bad');
    } finally { this._busy = false; }
  },

  async _floorCheck(rounds = 4, burst = 30) {
    const runs = [];
    for (let i = 0; i < rounds; i++) {
      await this._sample(6, 1500);
      const s = this._measure(await this._sample(burst, this._autoBox(burst)));
      if (s.n >= 5) runs.push(s.avg);
    }
    const m = runs.length ? runs.reduce((p, q) => p + q, 0) / runs.length : 0;
    const sd = runs.length < 2 ? 0
      : Math.sqrt(runs.reduce((s, x) => s + (x - m) ** 2, 0) / (runs.length - 1));
    return { mean: m, sd, runs };
  },

};
