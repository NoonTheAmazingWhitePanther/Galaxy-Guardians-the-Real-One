// → at_weird.md#file
// @role: THE WEIRD — random evolution, on purpose. Three variables at a time, which is the safety law, not a tuning choice

import { ManualOverrides } from '../../core/co_governor.js';
import { WEIRD_VARS, WEIRD_RANGES } from './at_consts.js';
export const WEIRD = {
  // → at_weird.md#weird
  _mutate(key, range) {
    const cur = ManualOverrides[key]?.value;
    if (typeof cur !== 'number' || !isFinite(cur)) return null;
    if (cur === 0 || cur === 1) {
      const val = cur === 0 ? 1 : 0;
      return { val, op: 'flip' };
    }
    const roll = Math.random();
    let val, op;
    if (roll < 0.6) {           // → at_weird.md#mutate
      const [lo, hi] = range;
      const k = Math.exp(Math.log(lo) + Math.random() * (Math.log(hi) - Math.log(lo)));
      val = cur * k; op = `×${k.toFixed(2)}`;
    } else if (roll < 0.8) {
      const k = Math.random() < 0.5 ? 1.618 : 0.618;
      val = cur * k; op = `×φ${k > 1 ? '' : '⁻¹'}`;
    } else {
      const step = Math.max(1, Math.abs(cur) * 0.25) * (Math.random() < 0.5 ? -1 : 1);
      val = cur + step; op = `${step > 0 ? '+' : ''}${step.toFixed(1)}`;
    }
    if (!isFinite(val) || val <= 0) return null;
    if (Number.isInteger(cur)) val = Math.max(1, Math.round(val));
    else val = +val.toFixed(3);
    if (val === cur) return null;
    return { val, op };
  },

  rollWeird(i = 1) {
    this._weirdQueued = Math.max(1, Math.min(3, Math.round(i)));
    if (!this.enabled) {
      this._weirdOneShot = true;
      this.enabled = true;
      this.load();
      this._enterPhase('baseline');             // → at_weird.md#rollweird
      this._rafId = requestAnimationFrame(this._loop);
      console.log(`[AutoTuner] weird 🎲${this._weirdQueued} — one-shot round`);
    } else {
      console.log(`[AutoTuner] weird 🎲${this._weirdQueued} — queued into the Automatic`);
    }
  },

  _beginWeird(i) {
    const keys = [...this._livePool()];
    const muts = [];
    while (keys.length && muts.length < WEIRD_VARS) {
      const key = keys.splice((Math.random() * keys.length) | 0, 1)[0];
      const m = this._mutate(key, WEIRD_RANGES[i - 1]);
      if (!m) continue;
      muts.push({
        key, op: m.op, val: m.val,
        prior: { wasManual: ManualOverrides.isManual(key), value: ManualOverrides[key].value },
      });
    }
    if (!muts.length) return false;
    for (const m of muts) ManualOverrides.setMachine(m.key, m.val);    // → at_weird.md#m
    this._flushFutures();
    this._weird = { i, muts };
    return true;
  },
};
