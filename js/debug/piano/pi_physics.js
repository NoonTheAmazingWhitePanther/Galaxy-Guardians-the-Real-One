// → pi_physics.md#file
// @role: THE PHYSICS PIANO — the sim clock, kept apart from the draw clock. Records steps per frame and how many of them were actually computed, so a cache replay cannot read as a sim that is keeping up

import { bucket, topShares } from './pi_core.js';

const RING = 120;                  // → pi_physics.md#ring

// IT DOES NOT MEASURE INTERVALS, AND THAT IS THE WHOLE DESIGN.
//
// The FPS Piano records draw-to-draw gaps because a draw happens at most once
// per rAF callback, so every draw has its own timestamp. The physics drain is a
// `while` loop: N steps can run inside ONE callback and they all share the same
// rAF `t`. Step-to-step intervals would be a run of zeros, and pi_core drops
// zeros as never-real — the ring would fill with nothing and report nothing.
//
// So the unit here is STEPS PER FRAME, and the rate is derived over the window:
// total steps divided by elapsed wall time. That is the number the standing
// live-test needs — does the sim hold full speed while the screen paints 30.
//
// THE TWO COUNTERS EXIST BECAUSE A STEP IS NOT A COMPUTATION.
//
// The drain has three branches. `runPreCalc()` advances the precalculator.
// `FutureCache.playNext()` replays a snapshot that was computed earlier. Only
// `physicsTick()` computes anything now. A single counter would report a sim
// holding 60Hz while FutureCache played back a buffer and the solver sat idle —
// a perfect reading of a sim that is not running. `live` is the honest rate;
// `steps` is the presented rate; the gap between them is the cache doing work
// that already happened.
//
// EVERY FRAME IS RECORDED, INCLUDING THE ONES THAT DID NOT STEP.
//
// The counters in mn_loop live inside `if (PhysicsGov.shouldTick())`, which is
// inside `if (!state.paused && ...)`. An instrument called from in there would
// only ever see frames that stepped, and would report a flawless step rate
// across a paused sim. That is W.3 — a reading taken only from the runs that
// produced a reading. `frame()` is called once per callback from frame scope,
// unconditionally, and a frame with zero steps is a recorded zero.
//
// COST. One modulo, four stores, two adds. No `performance.now()` — the rAF `t`
// already in hand is the clock. At 1.03µs a call on the POCO, sampling a fresh
// clock here would cost more than the thing it measures on a coasting frame.
export const PhysicsPiano = {
  _steps: new Int32Array(RING),
  _live:  new Int32Array(RING),
  _cache: new Int32Array(RING),
  _t:     new Float64Array(RING),
  _i: 0,
  _n: 0,

  _firstT: 0,
  _lastT: 0,
  _sumSteps: 0,
  _sumLive: 0,
  _sumCache: 0,

  // → pi_physics.md#frame
  frame(t, steps, live, cache) {
    const i = this._i;
    this._steps[i] = steps | 0;
    this._live[i]  = live  | 0;
    this._cache[i] = cache | 0;
    this._t[i]     = t;
    this._i = (i + 1) % RING;
    if (this._n < RING) this._n++;

    if (!this._firstT) this._firstT = t;
    this._lastT = t;
    this._sumSteps += steps | 0;
    this._sumLive  += live  | 0;
    this._sumCache += cache | 0;
  },

  // → pi_physics.md#rates
  // THE WINDOW IS THE RING, NOT THE RUN. Sums since reset would drift with a
  // long session and could not answer "what is it doing now". Elapsed comes
  // from the oldest and newest timestamps IN the ring, so the divisor is the
  // window that actually holds the samples.
  //
  // ONE FRAME IS NOT A WINDOW. Elapsed across a single sample is zero and the
  // division is infinite; below four frames this returns null rather than a
  // figure, the same floor the draw clock uses.
  //
  // N SAMPLES SPAN N-1 INTERVALS, AND THE OLDEST SAMPLE'S STEPS ARE NOT IN ANY
  // OF THEM. Summing all n step counts over the elapsed time between the first
  // and last timestamp divides by one interval too few. At the ring's 120 that
  // overstates the rate by 0.8% — small enough to ship and never notice. At the
  // 4-frame floor it overstates by 33%, and the floor is exactly where a reading
  // is taken when something has just changed. The oldest sample's TIMESTAMP
  // opens the window; its step count belongs to the interval before it and is
  // dropped. Caught in the offline harness, never on glass.
  rates() {
    const n = this._n;
    if (n < 4) return null;

    const oldestJ = (this._i - n + RING * 2) % RING;
    const newestJ = (this._i - 1 + RING * 2) % RING;
    const elapsed = (this._t[newestJ] - this._t[oldestJ]) / 1000;
    if (!(elapsed > 0)) return null;

    let steps = 0, live = 0, cache = 0, zero = 0;
    for (let k = 1; k < n; k++) {
      const j = (this._i - n + k + RING * 2) % RING;
      const s = this._steps[j];
      steps += s; live += this._live[j]; cache += this._cache[j];
      if (s === 0) zero++;
    }
    const counted = n - 1;

    return {
      frames:   counted,
      elapsed,
      steps,
      live,
      cache,
      coastPct: (zero / counted) * 100,
      stepHz:   steps / elapsed,
      liveHz:   live  / elapsed,
      perFrame: steps / counted,
    };
  },

  // → pi_physics.md#held
  // ONE BUCKET IS A STEP COUNT ACTUALLY HELD; TWO IS THE ACCUMULATOR
  // ALTERNATING. Bucketed on the integer directly — there is no beat to divide
  // by, which is why pi_core's bucketer takes the key function from the caller.
  held() {
    const n = this._n;
    if (n < 4) return '';
    const out = [];
    for (let k = 0; k < n; k++) out.push(this._steps[(this._i - n + k + RING * 2) % RING]);
    return topShares(bucket(out, s => s), out.length);
  },

  // → pi_physics.md#reset
  reset() {
    this._steps.fill(0); this._live.fill(0); this._cache.fill(0); this._t.fill(0);
    this._i = 0; this._n = 0;
    this._firstT = 0; this._lastT = 0;
    this._sumSteps = 0; this._sumLive = 0; this._sumCache = 0;
  },
};

// THE SAME DOOR THE DRAW CLOCK USES. ai_world reaches the VsyncProbe through
// `window._VsyncProbe` rather than an import, because the console is assembled
// by a barrel and must not pull the debug graph into the boot path. Guarded:
// under Node there is no window and this file still imports clean, which is
// what lets a gate run it.
if (typeof window !== 'undefined') window._PhysicsPiano = PhysicsPiano;

export default PhysicsPiano;
