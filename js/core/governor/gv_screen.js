// → gv_screen.md#file
// @role: ScreenGov — detects the display's real refresh rate. THE target every other governor holds

import { ManualOverrides } from './gv_overrides.js';
// → gv_screen.md#screengov
export const ScreenGov = {
  COMMON: [60, 75, 90, 120, 144, 165, 240],

  // → gv_screen.md#min-panel
  // THE FLOOR. No shipping display refreshes below 60; the lowest thing that
  // even resembles one is a 60Hz panel reading a little slow. A number under
  // this floor is the APP struggling, never the glass changing, and adopting
  // it makes the display's properties a function of our own frame time — which
  // is the loop this constant exists to break. 55, not 50: a steady 50fps is a
  // struggling app and 50 would have swallowed it. Same bug, one notch quieter.
  MIN_PANEL: 55,

  // → gv_screen.md#confirm
  // A refresh rate does not flicker. Anything that flickers is not one. Three
  // agreeing evaluations at 2s each is ~6s of consistent evidence before the
  // panel is allowed to move at all.
  CONFIRM: 3,

  _deltas:   [],
  _hz:       60,
  _rawHz:    60,
  _lastT:    0,
  _lastEval: 0,

  // → gv_screen.md#hysteresis-state
  _cand:      null,   // the rate currently arguing for itself
  _candN:     0,      // how many evals in a row it has argued
  _frozen:    false,  // a measurement owns the panel
  _changes:   0,      // committed panel changes this session
  _rejected:  0,      // readings that matched no panel rate
  _lastReject: 0,     // the last such reading, for the report

  tick(now) {
    if (this._lastT > 0) {
      const d = now - this._lastT;
      // → gv_screen.md#tick
      if (d > 1 && d < 100) {
        this._deltas.push(d);
        if (this._deltas.length > 240) this._deltas.shift();
      }
    }
    this._lastT = now;
    if (now - this._lastEval > 2000 && this._deltas.length >= 60) {
      this._eval();
      this._lastEval = now;
    }
  },

  // → gv_screen.md#eval
  // WHAT THIS USED TO DO, AND WHY IT OSCILLATED (found at 1.021):
  //
  //     else if (raw >= 45) this._hz = Math.round(raw);
  //
  // When frames double up, p10 reads ~22ms on a 90Hz panel and raw computes to
  // 45. Nothing in COMMON matches 45, so that line adopted it AS THE PANEL.
  // bakeFrames follows effectiveHz, re_sun-atlas._keyOf() carries bakeFrames in
  // its cache key, and em_bake sizes the star budget from it — so every eval
  // that flipped 90 to 45 rebaked the sun and restated the star clamp. The
  // rebake cost dropped the next frames, which held raw at 45, until the bake
  // finished and raw read 90 again. A closed loop with a ~3s period, and the
  // visible symptom was the starmap re-clamping every few seconds.
  //
  // THE ENGINE WAS MEASURING ITS OWN STRUGGLE AND CONCLUDING THE HARDWARE HAD
  // SLOWED. Frame time is evidence about the app; it is never evidence about
  // the glass. A reading that matches no panel rate is now DISCARDED.
  //
  // ru_01, third appearance of the same root family: em_budget.js:11 and
  // re_sun-atlas.js:56 were the first two. The instrument must not change the
  // experiment, and here the instrument WAS the experiment's input.
  _eval() {
    const s = [...this._deltas].sort((a, b) => a - b);
    const p10 = s[Math.floor(s.length * 0.1)];
    if (!(p10 > 0)) return;
    const raw = 1000 / p10;
    this._rawHz = raw;

    let best = null, bd = Infinity;
    for (const c of this.COMMON) {
      const ok = raw >= c ? (raw - c) / c <= 0.12
                          : (c - raw) / c <= 0.03;
      if (!ok) continue;
      const d = Math.abs(c - raw);
      if (d < bd) { bd = d; best = c; }
    }

    // → gv_screen.md#unusual-panel
    // An unusual but plausible panel (85, 100) matches nothing in COMMON. It
    // still gets a path — but only above MIN_PANEL, and it still has to survive
    // CONFIRM evaluations like any other change.
    if (best === null && raw >= this.MIN_PANEL) best = Math.round(raw);

    if (best === null) {
      // → gv_screen.md#reject
      // The app is slow. That is a fact about the app. Hold the panel, count it,
      // and keep the number so the condition is VISIBLE rather than silent.
      this._rejected++;
      this._lastReject = raw;
      this._cand  = null;
      this._candN = 0;
      return;
    }

    // → gv_screen.md#frozen
    // A measurement in progress owns the panel. See freeze().
    if (this._frozen) return;

    if (best === this._cand) this._candN++;
    else { this._cand = best; this._candN = 1; }

    if (this._candN >= this.CONFIRM && best !== this._hz) {
      this._hz = best;
      this._changes++;
    }
  },

  // → gv_screen.md#freeze
  // THE PANEL MUST NOT MOVE UNDER A MEASUREMENT. prime samples across windows
  // longer than the 2s evaluation period, so without this the ceiling a rung is
  // judged against can change midway through that rung — and the result would be
  // about the detector, not the load. ru_01: the instrument must not change the
  // experiment. Detection keeps running and keeps reporting; only the COMMIT
  // stops, so a run can still say what the detector saw while it was pinned.
  freeze() { this._frozen = true;  return this._hz; },
  thaw()   { this._frozen = false; this._cand = null; this._candN = 0; },

  get hz() { return this._hz; },

  get targetFps() {
    return ManualOverrides.get('screenTargetFps', this._hz);
  },

  // → gv_screen.md#effectivehz
  get effectiveHz() {
    return Math.min(this._hz, this.targetFps);
  },

  // → gv_screen.md#bakeframes
  // THE BAKE LAW: a baked animation owns one frame per beat of the effective
  // rate, so every frame is presented exactly once and none is ever skipped.
  // bakeFrameDiv is the only way to own fewer, and it is declared, not adapted.
  get bakeFrames() {
    const div = Math.max(1, Math.min(8, Math.round(ManualOverrides.get('bakeFrameDiv', 1)) || 1));
    return Math.max(2, Math.round(this.effectiveHz / div));
  },

  get label() {
    return ManualOverrides.isManual('screenTargetFps')
      ? `${this.targetFps}fps MANUAL` : `${this._hz}Hz`;
  },

  get debugInfo() {
    return {
      hz:        this._hz,
      raw:       this._rawHz.toFixed(1),
      target:    this.targetFps,
      effective: this.effectiveHz,
      samples:   this._deltas.length,
      mode:      ManualOverrides.isManual('screenTargetFps') ? 'MANUAL' : 'AUTO',
      // → gv_screen.md#debuginfo
      // A rejection that nobody can see is the same silence this fix removed.
      frozen:     this._frozen,
      changes:    this._changes,
      rejected:   this._rejected,
      lastReject: this._rejected ? this._lastReject.toFixed(1) : null,
      candidate:  this._cand,
      candidateN: this._candN,
    };
  }
};

// → gv_screen.md#handle
if (typeof window !== 'undefined') window._ScreenGov = ScreenGov;
