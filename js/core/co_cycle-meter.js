// → co_cycle-meter.md#file
// @role: THE 1000 LAW's ground truth — physics cycles counted at the accumulator drain, never derived. Three clocks, plus the banked remainder: time owed to physics and not yet spent
import { ManualOverrides } from './co_governor.js';

export const CycleMeter = {
  _steps: 0,
  _renders: 0,
  _winStart: 0,

  stats: {
    target: 1000,      // → co_cycle-meter.md#cyclemeter
    physSec: 0,
    virtual: 0,
    renderSec: 0,
    lawPct: 0,
    bankMs: 0,
    stepsFrame: 0,
  },

  frame(stepsThisFrame, accumulatorRemainder, stepSize) {
    this._steps   += stepsThisFrame;
    this.stats.stepsFrame = stepsThisFrame;
    this.stats.bankMs = +(accumulatorRemainder * 1000).toFixed(1);
    this.stats.target = Math.max(50, ManualOverrides.get('cycleTarget', 1000) | 0);

    const now = performance.now();
    if (!this._winStart) this._winStart = now;
    const span = now - this._winStart;
    if (span >= 500) {                       // → co_cycle-meter.md#frame
      const sec = span / 1000;
      this.stats.physSec   = Math.round(this._steps / sec);
      this.stats.renderSec = Math.round(this._renders / sec);
      this.stats.lawPct    = Math.round((this.stats.physSec / this.stats.target) * 100);
      this._steps = 0; this._renders = 0; this._winStart = now;
      try { this.stats.virtual = Math.round(window._FpsCounter?.avgVirtual ?? 0); } catch (_) {}
    }
  },

  paint() { this._renders++; },
};

export default CycleMeter;
