// → at_step.md#file
// @role: _step — the state machine. Cooldown, settle, measure, then keep or revert; plus the rescue that fires when it has dug a hole

import { ManualOverrides, ScreenGov } from '../../core/co_governor.js';
import { Benchmark } from '../de_benchmark.js';
import { state } from '../../core/co_state.js';
import { RESCUE_GAP_MS, RESCUE_MAX, COOLDOWN_MS, SETTLE_MS, MEASURE_MS, KEEP_MARGIN, RESCUE_RATIO, WEIRD_EVERY } from './at_consts.js';
export const STEP = {
  _bump(key, kept, candidate, delta) {
    const e = this.ledger[key] || { n: 0, best: null, delta: 0 };
    e.n += 1;                                    // → at_step.md#bump
    if (kept && delta > (e.delta || 0)) { e.best = candidate; e.delta = +delta.toFixed(1); }
    this.ledger[key] = e;
    this.save();
  },

  // → at_step.md#step
  _rescue(now) {
    if (now - this._lastRescue < RESCUE_GAP_MS) return false;
    const wins = Object.entries(this.ledger)
      .filter(([, e]) => e.best !== null && e.delta > 0)
      .sort((a, b) => b[1].delta - a[1].delta)
      .slice(0, RESCUE_MAX);
    if (!wins.length) return false;
    for (const [key, e] of wins) {
      try { ManualOverrides.setMachine(key, e.best); } catch (_) {}    // → at_step.md#rescue
    }
    this._lastRescue = now;
    this._flushFutures();
    this.lastVerdict = `rescue ×${wins.length}`;
    console.log('[AutoTuner] quick fix — applied', wins.map(([k, e]) => `${k}=${e.best}`).join(' '));
    return true;
  },

  _enterPhase(phase) {
    this._phase = phase;
    this._t0 = performance.now();
    this._frames = 0;
  },

  _loop: null,

  _step(now) {
    if (!this.enabled) return;
    this._rafId = requestAnimationFrame(this._loop);

    // → at_step.md#step
    if (Benchmark.running || state.paused) {
      this._revertTrial();
      if (this._weirdOneShot) {
        this._weirdOneShot = false;
        this._weirdQueued = 0;
        this.enabled = false;
        cancelAnimationFrame(this._rafId);
        return;
      }
      this._enterPhase('cooldown');
      return;
    }

    this._frames++;
    const elapsed = now - this._t0;

    switch (this._phase) {
      case 'cooldown':
        if (elapsed >= COOLDOWN_MS) this._enterPhase('baseline');
        break;

      case 'baseline':
        if (elapsed < MEASURE_MS) break;
        this._baseline = this._frames * 1000 / elapsed;
        if (this._baseline < ScreenGov.hz * RESCUE_RATIO && this._rescue(now)) {
          this._enterPhase('cooldown');
          break;
        }
        if (!this._weirdQueued && !this._weirdOneShot &&
            this._roundCount > 0 && this._roundCount % WEIRD_EVERY === 0) {
          this._weirdQueued = 1 + ((Math.random() * 3) | 0);
        }
        if (this._weirdQueued) {
          const die = this._weirdQueued;
          this._weirdQueued = 0;
          if (this._beginWeird(die)) { this._enterPhase('settle'); break; }
        }
        {
          const key = this._pickKey();
          const candidate = key ? this._candidateFor(key) : null;
          if (!key || candidate === null) {
            if (key) this._bump(key, false, null, 0);
            this._enterPhase('cooldown');
            break;
          }
          this._trialKnob = {
            key, candidate,
            prior: { wasManual: ManualOverrides.isManual(key), value: ManualOverrides[key].value },
          };
          ManualOverrides.setMachine(key, candidate);
          this._flushFutures();
          this._enterPhase('settle');
        }
        break;

      case 'settle':
        if (elapsed >= SETTLE_MS) this._enterPhase('trial');
        break;

      case 'trial': {
        if (elapsed < MEASURE_MS) break;
        const fps = this._frames * 1000 / elapsed;
        const delta = fps - this._baseline;
        const kept = delta >= KEEP_MARGIN;

        if (this._weird) {
          const w = this._weird;
          if (!kept) this._revertWeird();
          else this._weird = null;
          this.lastVerdict = `🎲${w.i} ${w.muts.map(m => `${m.key}${m.op}`).join(' ')} ` +
                             `${kept ? 'KEPT' : 'reverted'} Δ${delta.toFixed(1)}`;
          this.weirdHistory.push({
            i: w.i, kept, delta: +delta.toFixed(1),
            muts: w.muts.map(m => [m.key, m.op, m.val]),
          });
          this.weirdHistory = this.weirdHistory.slice(-30);
          this.save();
          this._roundCount++;
          if (this._weirdOneShot) {
            this._weirdOneShot = false;
            this.enabled = false;
            cancelAnimationFrame(this._rafId);
            console.log('[AutoTuner] weird one-shot verdict:', this.lastVerdict);
            return;
          }
          this._enterPhase('cooldown');
          break;
        }

        const t = this._trialKnob;
        if (!kept) this._revertTrial();
        else this._trialKnob = null;
        this.lastVerdict = `${t.key}=${t.candidate} ${kept ? 'KEPT' : 'reverted'} Δ${delta.toFixed(1)}`;
        this._bump(t.key, kept, t.candidate, delta);
        this._roundCount++;
        this._enterPhase('cooldown');
        break;
      }
    }
  },
};
