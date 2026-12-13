// → de_vsync-probe.md#file
// @role: where the frame actually goes — splits the rAF callback into lag / js / gap and names the owner. Built because unmeasuredMs is one subtraction: a number that blind is a shrug, not a measurement

import { ScreenGov } from '../core/co_governor.js';

const RING = 120;                  // → de_vsync-probe.md#ring

export const VsyncProbe = {
  _lastT: 0,
  _lastExit: 0,
  _entry: 0,
  _t: 0,
  _frames: 0,

  // → de_vsync-probe.md#vsyncprobe
  _lag:    new Float32Array(RING),
  _js:     new Float32Array(RING),
  _gap:    new Float32Array(RING),
  _period: new Float32Array(RING),
  _i: 0,

  // → de_vsync-probe.md#drawring
  // THE CALLBACK CLOCK IS NOT THE DRAW CLOCK, AND THE RATE SWEEP READ THE WRONG
  // ONE. rAF in mn_loop is unconditional; screenTargetFps reaches
  // RenderPulse.setSlots and gates shouldDraw(). So the knob throttles DRAWING
  // and never the callback, and every period in the four rings above is
  // callback-to-callback — a clock the knob was never going to move.
  //
  // Measured at 1.022: a 5Hz request reported 86.4fps, which is not a failure to
  // throttle. It is the loop free-running at panel rate while drawing at 5.
  //
  // drew(t) is called from the draw branch UNCONDITIONALLY, not behind a probe
  // flag. A counter that only exists when an instrument is enabled is the
  // SunGravMap fault and ru_01's origin: it would change which code path runs.
  // One compare and two stores, using the rAF timestamp already in hand rather
  // than a fresh performance.now().
  _drawRing: new Float32Array(RING),
  _drawI: 0,
  _draws: 0,
  _lastDraw: 0,

  drew(t) {
    if (this._lastDraw) {
      this._drawRing[this._drawI] = t - this._lastDraw;
      this._drawI = (this._drawI + 1) % RING;
    }
    this._lastDraw = t;
    this._draws++;
  },

  // Oldest-first, unfilled slots dropped. A zero interval is never real.
  drawIntervals() {
    const out = [];
    for (let k = 0; k < RING; k++) {
      const v = this._drawRing[(this._drawI + k) % RING];
      if (v > 0) out.push(v);
    }
    return out;
  },

  lagMs: 0, jsMs: 0, gapMs: 0, periodMs: 0,
  lagMax: 0, jsMax: 0, gapMax: 0, periodMax: 0,
  _EMA: 0.1,

  beginFrame(t) {
    const entry = performance.now();
    this._entry = entry;
    this._t     = t;

    // → de_vsync-probe.md#beginframe
    const lag = entry - t;

    const gap = this._lastExit ? (t - this._lastExit) : 0;

    const period = this._lastT ? (t - this._lastT) : 0;
    this._lastT = t;

    if (this._frames > 0) {
      const i = this._i;
      this._lag[i]    = lag;
      this._gap[i]    = gap;
      this._period[i] = period;
      this._i = (i + 1) % RING;

      this.lagMs    += (lag    - this.lagMs)    * this._EMA;
      this.gapMs    += (gap    - this.gapMs)    * this._EMA;
      this.periodMs += (period - this.periodMs) * this._EMA;
      if (lag    > this.lagMax)    this.lagMax    = lag;
      if (gap    > this.gapMax)    this.gapMax    = gap;
      if (period > this.periodMax) this.periodMax = period;
    }
    this._frames++;
  },

  endFrame() {
    const exit = performance.now();
    const js   = exit - this._entry;
    this._lastExit = exit;
    this._pingContention(exit);

    // → de_vsync-probe.md#endframe
    const i = (this._i - 1 + RING) % RING;
    this._js[i] = js;

    this.jsMs += (js - this.jsMs) * this._EMA;
    if (js > this.jsMax) this.jsMax = js;
  },

  _mc: null,
  _pingAt: 0,
  idleMs: 0, idleMax: 0,
  _idle: new Float32Array(RING),

  _pingContention(exit) {
    if (typeof MessageChannel === 'undefined') return;
    if (!this._mc) {
      this._mc = new MessageChannel();
      this._mc.port1.onmessage = () => {
        const d = performance.now() - this._pingAt;
        const i = (this._i - 1 + RING) % RING;
        this._idle[i] = d;
        this.idleMs += (d - this.idleMs) * this._EMA;
        if (d > this.idleMax) this.idleMax = d;
      };
    }
    // → de_vsync-probe.md#pingcontention
    this._pingAt = exit;
    try { this._mc.port2.postMessage(0); } catch (_) {}
  },

  bands() {
    const p = this.periodMs || 1;
    const pct = (v) => +((v / p) * 100).toFixed(1);
    const ours = Math.min(this.idleMs, this.lagMs);
    return {
      periodMs: +p.toFixed(2),
      lagMs: +this.lagMs.toFixed(2), lagPct: pct(this.lagMs),
      jsMs:  +this.jsMs.toFixed(2),  jsPct:  pct(this.jsMs),
      gapMs: +this.gapMs.toFixed(2), gapPct: pct(this.gapMs),
      contentionMs: +this.idleMs.toFixed(2),
      contentionMax: +this.idleMax.toFixed(2),
      lagOursMs: +ours.toFixed(2),
      lagTheirsMs: +(this.lagMs - ours).toFixed(2),
      verdict: this.idleMs < 1
        ? 'lag is THEIRS \u2014 thread idle, browser dispatched late (compositor/GPU)'
        : this.idleMs > this.lagMs * 0.6
          ? 'lag is OURS \u2014 main thread busy between frames'
          : 'lag is MIXED \u2014 part contention, part dispatch delay',
    };
  },

  // → de_vsync-probe.md#rings
  // THE EMA IS NOT THE EVIDENCE. bands() reports four separately-maintained
  // exponential means, and at 1.021 on the POCO their sum came out at 139% of
  // the period. Per frame the identity is exact and needs no clock assumption:
  //
  //     gap(N) + lag(N) + js(N)
  //       = [t(N) - exit(N-1)] + [entry(N) - t(N)] + [exit(N) - entry(N)]
  //       = exit(N) - exit(N-1)
  //
  // t cancels. EMA is linear, so the sum of the three means MUST equal the mean
  // frame interval, which is what periodMs is. When it does not, one of the four
  // is not measuring what its label says — and only a per-frame walk names which.
  //
  // READ-ONLY, AND ONE SYNCHRONOUS PASS. Nothing here writes probe state and no
  // frame can interleave with it, so the snapshot is atomic and ru_01 holds:
  // reading the rings cannot change the numbers in them.
  //
  // ALIGNMENT. beginFrame writes lag/gap/period at _i then advances; endFrame
  // writes js at _i-1, the slot just filled. Same index, same frame. _i is the
  // NEXT write slot, so walking from _i is oldest-first.
  //
  // UNFILLED SLOTS ARE MARKED, NOT DROPPED. The ring starts zeroed and the
  // `_frames > 0` guard skips the first beginFrame, so endFrame on frame 1
  // writes a js into a slot whose lag/gap/period are still zero. A row with all
  // three at exactly 0 has never been written by beginFrame. Counting it as a
  // 3ms residual would be inventing a fault.
  rings() {
    const rows = [];
    for (let k = 0; k < RING; k++) {
      const i = (this._i + k) % RING;
      const lag = this._lag[i], gap = this._gap[i];
      const js = this._js[i], period = this._period[i], idle = this._idle[i];
      const filled = !(lag === 0 && gap === 0 && period === 0);
      const sum = gap + lag + js;
      rows.push({ i, lag, gap, js, period, idle, filled, sum, resid: sum - period });
    }
    return { ring: RING, frames: this._frames, head: this._i, rows };
  },

  // → de_vsync-probe.md#ringmeans
  // THE UNWEIGHTED MEAN, WHICH IS THE ONE THAT TELESCOPES. bands() reports four
  // separate exponential means and they are free to disagree with themselves:
  // per frame `sum - period` is that frame's jitter delta, and those deltas
  // cancel over a flat window but NOT under exponential weighting, where a
  // stall near the read moment stays weighted while its partner has decayed.
  // Measured on the POCO at 1.021: the same code read 139.4% and then 102.9%
  // half an hour apart. The EMA is also biased LOW on a skewed distribution —
  // 23.93ms against a true 29.45ms in the second run, ~20%.
  //
  // The EMA fields are NOT removed. `verdict`, ai_stats and ec_report read them
  // and changing all of that while measuring is the fault ru_01 names. This is
  // the honest number sitting beside the old one, not in place of it.
  ringMeans() {
    const R = this.rings();
    const f = R.rows.filter(r => r.filled);
    if (!f.length) return null;
    const m = (k) => f.reduce((s, r) => s + r[k], 0) / f.length;
    return {
      n: f.length,
      lagMs: m('lag'), jsMs: m('js'), gapMs: m('gap'),
      periodMs: m('period'), idleMs: m('idle'),
      sumMs: m('sum'), residMs: m('resid'),
    };
  },

  reset() {
    this._lag.fill(0); this._js.fill(0); this._gap.fill(0); this._period.fill(0);
    this.lagMs = this.jsMs = this.gapMs = this.periodMs = 0;
    this.lagMax = this.jsMax = this.gapMax = this.periodMax = 0;
    this._idle.fill(0); this.idleMs = this.idleMax = 0;    // → de_vsync-probe.md#reset
    this._frames = 0; this._i = 0;
    // _lastDraw is NOT cleared. Clearing it would drop the first interval after
    // every reset, and at 5Hz that is a fifth of a short window.
    this._drawRing.fill(0); this._drawI = 0; this._draws = 0;
  },

  get verdict() {
    const p = this.periodMs;
    if (p < 1) return 'warming up';

    // → de_vsync-probe.md#verdict
    const refresh = 1000 / (ScreenGov.hz || 60);
    const vsyncs  = p / refresh;
    if (vsyncs < 1.5) return `HEALTHY — ${vsyncs.toFixed(2)} vsync per frame`;

    const lagShare = this.lagMs / p;
    const gapShare = this.gapMs / p;
    const jsShare  = this.jsMs  / p;
    if (jsShare > 0.7)  return `OUR JS (${(jsShare * 100) | 0}%) — optimise the code`;
    if (lagShare > 0.5) return `DELIVERED LATE (${(lagShare * 100) | 0}%) — main thread held upstream: GC, uploads, readback`;
    if (gapShare > 0.5) return `NOT CALLED (${(gapShare * 100) | 0}%) — compositor still presenting: raster wall`;
    return `MIXED — js ${(jsShare * 100) | 0}% lag ${(lagShare * 100) | 0}% gap ${(gapShare * 100) | 0}%`;
  },

  get debugInfo() {
    const p = this.periodMs || 1;
    return {
      periodMs: +this.periodMs.toFixed(2),
      vsyncs:   +(this.periodMs / (1000 / (ScreenGov.hz || 60))).toFixed(2),
      displayHz: ScreenGov.hz,
      // → de_vsync-probe.md#debuginfo
      lagMs:    +this.lagMs.toFixed(2),
      jsMs:     +this.jsMs.toFixed(2),
      gapMs:    +this.gapMs.toFixed(2),
      lagPct:   +((this.lagMs / p) * 100).toFixed(1),
      jsPct:    +((this.jsMs  / p) * 100).toFixed(1),
      gapPct:   +((this.gapMs / p) * 100).toFixed(1),
      worst:    `lag ${this.lagMax.toFixed(0)} / js ${this.jsMax.toFixed(0)} / gap ${this.gapMax.toFixed(0)}`,
      verdict:  this.verdict,
    };
  },

  series(n = 40) {
    const out = [];
    const count = Math.min(n, RING);
    for (let k = 0; k < count; k++) {
      const i = (this._i - count + k + RING) % RING;
      out.push({
        p: +this._period[i].toFixed(1),
        l: +this._lag[i].toFixed(1),
        j: +this._js[i].toFixed(1),
        g: +this._gap[i].toFixed(1),
      });
    }
    return out;
  },
};
