// → at_trial.md#file
// @role: picking a knob, proposing a candidate from its ladder, and putting it back if the trial failed

import { ManualOverrides } from '../../core/co_governor.js';
import { autoLadder } from '../de_benchmark.js';
export const TRIAL = {
  // → at_trial.md#trial
  _pickKey() {
    const keys = this._livePool();
    let lowest = Infinity, pool = [];
    for (const k of keys) {
      const n = this.ledger[k]?.n ?? 0;
      if (n < lowest) { lowest = n; pool = [k]; }
      else if (n === lowest) pool.push(k);
    }
    return pool.length ? pool[(Math.random() * pool.length) | 0] : null;
  },

  _candidateFor(key) {
    const cur = ManualOverrides[key]?.value;
    if (typeof cur !== 'number') return null;
    const opts = autoLadder(cur).filter(v => v !== cur);
    return opts.length ? opts[(Math.random() * opts.length) | 0] : null;
  },

  _revertTrial() {
    const t = this._trialKnob;
    if (t) {
      try {
        if (t.prior.wasManual) ManualOverrides.set(t.key, t.prior.value);
        else ManualOverrides.reset(t.key);      // → at_trial.md#reverttrial
      } catch (_) {}
      this._trialKnob = null;
      this._flushFutures();
    }
    this._revertWeird();
  },

  _revertWeird() {
    const w = this._weird;
    if (!w) return;
    for (const m of w.muts) {
      try {
        if (m.prior.wasManual) ManualOverrides.set(m.key, m.prior.value);
        else ManualOverrides.reset(m.key);
      } catch (_) {}
    }
    this._weird = null;
    this._flushFutures();
  },
};
