// → at_reset.md#file
// @role: factoryReset and debugInfo — putting every knob back, and the read-only window on what the tuner thinks

import { ManualOverrides } from '../../core/co_governor.js';
import { GovernorProfiles } from '../../core/governors/go_governor-profiles.js';
import { Benchmark } from '../de_benchmark.js';
import { STORAGE_KEY } from './at_consts.js';
export const RESET = {
  // → at_reset.md#reset
  factoryReset() {
    this.stop();
    let n = 0;
    for (const key of Object.keys(ManualOverrides)) {
      const desc = Object.getOwnPropertyDescriptor(ManualOverrides, key);
      if (!desc || typeof desc.get === 'function') continue;
      const entry = desc.value;
      if (!entry || typeof entry !== 'object' || typeof entry.isManual !== 'boolean') continue;
      try { ManualOverrides.reset(key); n++; } catch (_) {}
    }
    this.ledger = {};
    this.weirdHistory = [];
    this._roundCount = 0;
    try {
      localStorage.removeItem(STORAGE_KEY);         // → at_reset.md#factoryreset
      localStorage.removeItem('gg_best_prefs');
    } catch (_) {}
    try { GovernorProfiles.applyProfile('BALANCE', 'machine'); } catch (_) {}
    this._flushFutures();
    this.lastVerdict = 'factory 🔴';
    console.log(`[AutoTuner] 🔴 factory defaults — ${n} knobs to AUTO, both vaults wiped, Base applied`);
  },

  get debugInfo() {
    const keys = Benchmark.tunableKeys();
    let zeros = 0, tested = 0;
    for (const k of keys) {
      const n = this.ledger[k]?.n ?? 0;
      if (n === 0) zeros++; else tested++;
    }
    return {
      enabled: this.enabled,
      phase:   this._phase,
      knob:    this._weird ? `🎲${this._weird.i}` : (this._trialKnob?.key ?? '—'),
      baseline: +this._baseline.toFixed(1),
      verdict: this.lastVerdict,
      zeros, tested, pool: keys.length,
      weirdRounds: this.weirdHistory.length,
      weirdKept:   this.weirdHistory.filter(w => w.kept).length,
    };
  },
};
