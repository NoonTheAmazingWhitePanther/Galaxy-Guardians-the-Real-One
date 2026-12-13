// → pi_input.md#file
// @role: THE INPUT PIANO — the pointer clock, kept apart from the draw clock and the sim clock. Records what the browser delivered and what InputGov let through, so a throttle cannot hide inside a healthy-looking event rate

import { bucket, topShares, beatFit } from './pi_core.js';

const RING = 120;                  // → pi_input.md#ring

// THE THIRD CLOCK, AND THE ONLY ONE NOT DRIVEN BY US.
//
// rAF is the compositor's, the physics drain is the accumulator's, and both are
// ours to schedule. Pointer events arrive on the digitiser's cadence, which on
// this glass is neither 60 nor 90 and has never been read. The single reading
// this Piano exists for: pointer rate must be INDEPENDENT of draw rate. If the
// two move together, input is riding the frame clock and every gesture in the
// app inherits the panel's stutter.
//
// IT IS INTERVAL-SHAPED, UNLIKE THE PHYSICS PIANO. Pointer events each carry
// their own timestamp and arrive one at a time, so event-to-event gaps are real
// numbers and pi_core's beat fit applies directly. The physics drain could not
// do this — N steps share one rAF `t` — which is why the two Pianos share
// arithmetic and not a ring shape.
//
// TWO COUNTERS, BECAUSE InputGov THROTTLES AND SAYS NOTHING.
//
// `gv_input.js` runs Bresenham per event: at inputFrameSkip 20 of BASE 60 it
// drops one event in three, silently, before any handler sees it. A single
// counter placed after that guard would report a healthy 120Hz pointer while a
// third of the drag never reached the app. `delivered` is what the browser
// handed us; `processed` is what survived the governor. The ratio is the
// throttle, measured rather than read back off the knob that set it.
//
// e.timeStamp IS THE CLOCK, NOT performance.now(). It is already on the event,
// it is the time the event was CREATED rather than the time our handler ran, and
// it costs nothing. A fresh performance.now() here would cost 1.03µs on the POCO
// against an event budget that may be as short as 4ms, and would measure handler
// scheduling on top of the thing being measured.
//
// WHAT THIS DOES NOT MEASURE: the hardware sampling rate. Nothing in this repo
// calls getCoalescedEvents(), so every figure here is post-coalesce — the rate
// the browser chose to deliver at, not the rate the digitiser sampled at. That
// is a separate question with an allocation cost attached and it is NOT answered
// here. Do not quote a number from this Piano as a touch sampling rate.
export const InputPiano = {
  _gap:  new Float32Array(RING),
  _used: new Uint8Array(RING),
  _i: 0,
  _n: 0,
  _lastT: 0,
  _last: -1,

  _delivered: 0,
  _processed: 0,
  _downs: 0,

  // → pi_input.md#delivered
  // FIRST STATEMENT IN THE HANDLER, BEFORE EVERY GUARD. The pointermove handler
  // returns early on the governor, on the bulb state and on each leg of the
  // priority chain. An instrument placed after any of those measures only the
  // events that got that far — W.3, the reading taken from the runs that
  // produced a reading.
  delivered(t) {
    this._delivered++;
    if (this._lastT) {
      const i = this._i;
      this._gap[i]  = t - this._lastT;
      this._used[i] = 0;
      this._last = i;
      this._i = (i + 1) % RING;
      if (this._n < RING) this._n++;
    }
    this._lastT = t;
  },

  // → pi_input.md#used
  // MARKS THE SLOT delivered() JUST WROTE. Called synchronously from inside the
  // same handler invocation, after InputGov has passed, so "the last slot" is
  // never ambiguous — no event can interleave between the two calls on a single
  // thread. If the first event of a session is processed, there is no slot yet
  // (no interval exists before the first event) and the counter still rises.
  used() {
    this._processed++;
    if (this._last >= 0) this._used[this._last] = 1;
  },

  // → pi_input.md#down
  down() { this._downs++; },

  // → pi_input.md#rates
  // THE WINDOW IS THE SUM OF THE INTERVALS IN THE RING. Each slot holds a gap,
  // so the intervals and the samples are the same count and there is no
  // off-by-one to correct — unlike the Physics Piano, where n timestamps span
  // n-1 intervals and summing n step counts across them overstated the rate.
  rates() {
    const n = this._n;
    if (n < 4) return null;

    let sum = 0, used = 0;
    const gaps = [];
    for (let k = 0; k < n; k++) {
      const j = (this._i - n + k + RING * 2) % RING;
      const g = this._gap[j];
      if (!(g > 0)) continue;
      sum += g; gaps.push(g);
      if (this._used[j]) used++;
    }
    if (!(sum > 0) || gaps.length < 4) return null;

    const elapsed = sum / 1000;
    gaps.sort((a, b) => a - b);

    return {
      events:      gaps.length,
      elapsed,
      deliveredHz: gaps.length / elapsed,
      processedHz: used / elapsed,
      dropPct:     ((gaps.length - used) / gaps.length) * 100,
      meanGap:     sum / gaps.length,
      medianGap:   gaps[gaps.length >> 1],
      minGap:      gaps[0],
      maxGap:      gaps[gaps.length - 1],
      totalDelivered: this._delivered,
      totalProcessed: this._processed,
      downs:       this._downs,
    };
  },

  // → pi_input.md#held
  // BUCKETED ON THE MILLISECOND, NOT ON A BEAT. There is no panel here to be a
  // multiple of — that is the point of the reading. One bucket means a steady
  // digitiser; a spread means the browser is folding events into frames, which
  // is what a pointer rate locked to the draw clock looks like.
  held() {
    const n = this._n;
    if (n < 4) return '';
    const out = [];
    for (let k = 0; k < n; k++) {
      const g = this._gap[(this._i - n + k + RING * 2) % RING];
      if (g > 0) out.push(g);
    }
    if (out.length < 4) return '';
    return topShares(bucket(out, g => Math.max(1, Math.round(g))), out.length);
  },

  // → pi_input.md#beat
  // ASKS pi_core WHETHER THE POINTER IS RIDING A PANEL. If the gaps quantise
  // onto the same beat the draw clock reports, input is not independent and the
  // trio has found its coupling. The caller passes the inferred Hz; this file
  // does not reach into ScreenGov, for the same reason pi_core does not.
  beat(inferredHz = 0) {
    const n = this._n;
    const out = [];
    for (let k = 0; k < n; k++) {
      const g = this._gap[(this._i - n + k + RING * 2) % RING];
      if (g > 0) out.push(g);
    }
    return beatFit(out, inferredHz);
  },

  // → pi_input.md#reset
  reset() {
    this._gap.fill(0); this._used.fill(0);
    this._i = 0; this._n = 0; this._last = -1;
    this._delivered = 0; this._processed = 0; this._downs = 0;
    // _lastT is NOT cleared, for the reason de_vsync-probe gives about
    // _lastDraw: clearing it drops the first interval after every reset, and on
    // a short window that is a real fraction of the sample.
  },
};

if (typeof window !== 'undefined') window._InputPiano = InputPiano;

export default InputPiano;
