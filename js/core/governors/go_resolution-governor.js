// → go_resolution-governor.md#file
// @role: dynamic resolution scaling — the largest single lever in the engine, quadratic in fill, with discrete rungs. Sustained over budget steps the WORLD's scale down one rung, never the UI's

import { ManualOverrides, ScreenGov } from '../co_governor.js';

// → go_resolution-governor.md#ladder
const LADDER = [0.25, 0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0];

const OVER_K       = 1.35;    // → go_resolution-governor.md#over-k
const UNDER_K      = 0.85;    // → go_resolution-governor.md#under-k
const DOWN_MS      = 700;     // → go_resolution-governor.md#down-ms
const UP_MS        = 3000;    // → go_resolution-governor.md#up-ms
const HOLD_MS      = 1500;    // → go_resolution-governor.md#hold-ms
const EMA_A        = 0.08;    // → go_resolution-governor.md#ema-a
const SPIKE_MS     = 500;     // → go_resolution-governor.md#spike-ms

const _rungIndex = (v) => {
  let bi = 0, bd = Infinity;
  for (let i = 0; i < LADDER.length; i++) {
    const d = Math.abs(LADDER[i] - v);
    if (d < bd) { bd = d; bi = i; }
  }
  return bi;
};

export const ResolutionGov = {
  // → go_resolution-governor.md#resolutiongov
  autoScale: 1.0,

  _ema:        16.7,
  _lastT:      0,
  _overSince:  0,
  _underSince: 0,
  _holdUntil:  0,
  _steps:      0,
  _lastMove:   '—',

  get enabled() { return ManualOverrides.get('resGovOn', 1) >= 0.5; },
  get floor()   { return ManualOverrides.get('resGovFloor', 0.5); },

  // THE BUDGET IS THE PAINT WINDOW, NOT THE PANEL. effectiveHz is the rate the
  // pulse actually beats at, so at a 15Hz present rate this governor stops
  // reading a 40ms frame as over budget and dropping the resolution to fix a
  // problem that does not exist. The 30 floor is gone with it: a declared low
  // rate is a legitimate budget, not a fault to be clamped away.
  get budgetMs() {
    const hz = Math.max(1, Math.min(240, ScreenGov.effectiveHz || ScreenGov.hz || 60));
    return 1000 / hz;
  },

  tick(t) {
    if (!this._lastT) { this._lastT = t; return; }
    const dt = t - this._lastT;
    this._lastT = t;
    // → go_resolution-governor.md#tick
    if (dt <= 0 || dt > SPIKE_MS) return;
    this._ema += (dt - this._ema) * EMA_A;

    if (!this.enabled) { this._overSince = this._underSince = 0; return; }

    if (ManualOverrides.isManual('renderScale')) {
      this.autoScale   = LADDER[_rungIndex(ManualOverrides.renderScale.value)];
      this._overSince  = this._underSince = 0;
      return;
    }

    if (t < this._holdUntil) return;

    const budget = this.budgetMs;
    if (this._ema > budget * OVER_K) {
      this._underSince = 0;
      if (!this._overSince) this._overSince = t;
      else if (t - this._overSince >= DOWN_MS) this._step(-1, t);
    } else if (this._ema < budget * UNDER_K) {
      this._overSince = 0;
      if (!this._underSince) this._underSince = t;
      else if (t - this._underSince >= UP_MS) this._step(+1, t);
    } else {
      this._overSince = this._underSince = 0;
    }
  },

  _step(dir, t) {
    const i    = _rungIndex(this.autoScale);
    const lo   = _rungIndex(Math.max(LADDER[0], this.floor));
    const hi   = _rungIndex(1.0);               // → go_resolution-governor.md#hi
    const j    = Math.max(lo, Math.min(hi, i + dir));
    this._overSince = this._underSince = 0;
    if (j === i) return;                        // → go_resolution-governor.md#step
    this.autoScale  = LADDER[j];
    this._holdUntil = t + HOLD_MS;
    this._steps++;
    this._lastMove  = `${dir > 0 ? '↑' : '↓'} ${LADDER[j]}×`;
    try {
      window.UpdateFeed?.push(
        `RES GOV ${dir > 0 ? '↑' : '↓'} → ${LADDER[j]}× · ema ${this._ema.toFixed(1)}ms / budget ${this.budgetMs.toFixed(1)}ms`
      );
    } catch (_) {}
  },

  get debugInfo() {
    const manual = ManualOverrides.isManual('renderScale');
    return {
      state:     !this.enabled ? 'OFF' : manual ? 'idle (manual)' : 'AUTO',
      autoScale: `${this.autoScale}×`,
      emaMs:     this._ema.toFixed(2),
      budgetMs:  this.budgetMs.toFixed(2),
      load:      `${Math.round((this._ema / this.budgetMs) * 100)}%`,
      floor:     `${this.floor}×`,
      ceiling:   '1.0×',
      steps:     this._steps,
      lastMove:  this._lastMove,
      holding:   this._holdUntil > (this._lastT || 0) ? 'settling' : 'no',
    };
  },
};

if (typeof window !== 'undefined') window._ResolutionGov = ResolutionGov;

export default ResolutionGov;
