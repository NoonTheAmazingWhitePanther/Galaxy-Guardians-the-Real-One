// → co_render-pulse.md#file
// @role: THE FIXED BEAT and its blame ledger; ADAPT, M1 and RED live in render-pulse/. The beat is a DEADLINE — work inside the window may be skipped, the beat never

import { ManualOverrides, ScreenGov } from './co_governor.js';

// → co_render-pulse.md#hz-multipliers
const HZ_MULTIPLIERS = [1, 2, 4, 6, 8];

export const RenderPulse = {
  _t0: 0,                  // → co_render-pulse.md#renderpulse
  _gridHz: 0,
  _lastBeatRendered: -1,
  _frameStart: 0,
  _lastMark: 0,
  _phases: {},
  beatDue: false,

  ledger: { overruns: 0, slotOvers: 0, frames: 0, paints: 0, blame: {}, worstMs: 0, lastBlame: '—' },

  get baseHz() {
    const h = ScreenGov.hz;
    return (h >= 24 && h <= 480) ? h : 60;
  },

  get ladder() {
    const b = this.baseHz;
    return HZ_MULTIPLIERS.map(m => Math.round(b * m));
  },

  get isAuto() { return !ManualOverrides.isManual('pulseHz'); },

  // THE LADDER, DEMOTED. It no longer sets the beat. Its lowest rung was the
  // panel rate, so there was never a rung below 60 and `beatDue` was true on
  // essentially every callback — which is why selecting a 30Hz virtual refresh
  // still presented 60. Kept readable, and kept off the beat.
  get ladderHz() {
    const L = this.ladder;
    // → co_render-pulse.md#hz
    const v = ManualOverrides.get('pulseHz', L[0]);
    return L.reduce((b, h) => Math.abs(h - v) < Math.abs(b - v) ? h : b, L[0]);
  },

  // THE PRESENT RATE, and the only thing that spaces the beat. One key is one
  // beat and one second is exactly `slots` beats, so the pattern's length and
  // the beat's spacing can no longer disagree with each other.
  get presentHz() {
    const n = this._slots;
    return (n >= 1 && n <= this.SLOT_CAP) ? n : 60;
  },
  get hz() { return this.presentHz; },
  get interval() { return 1000 / this.presentHz; },

  // A rate that does not divide the panel cannot be evenly served: the paint
  // lands on the first vsync at or after each beat, so 45 on a 60Hz panel is
  // delivered 33/17/33/17 and not 22/22/22/22. Stated, never silently snapped.
  get isEvenRate() { return this.baseHz % this.presentHz === 0; },
  get presentDivisors() {
    const b = this.baseHz, out = [];
    for (let h = b; h >= 1; h--) if (b % h === 0) out.push(h);
    return out;
  },

  USE_LEGACY_SKIP: false,

  // → co_render-pulse.md#slot-cap
  SLOT_CAP: 240,
  _slots: 60,
  get slots() { return this._slots; },

  _mask: new Uint8Array(240).fill(1),

  _maskRev: 0,
  get maskRev() { return this._maskRev; },
  drawAllowed: true,
  _slot: 0,

  _beatsMissed: 1,
  _beatIdx: 0,
  _starvedAt: new Int32Array(240).fill(-2e9),
  _paintedAt: new Int32Array(240).fill(-2e9),

  get beatsMissed() { return this._beatsMissed; },
  get beatIndex()   { return this._beatIdx; },
  get lastPaintedBeat() { return this._lastBeatRendered; },

  starvedAge(slot)  { return this._beatIdx - this._starvedAt[slot]; },
  paintedAge(slot)  { return this._beatIdx - this._paintedAt[slot]; },

  slotOf(beatIdx) { const n = this._slots; return ((beatIdx % n) + n) % n; },

  // THE HALF-VSYNC TOLERANCE. A paint can only land on a vsync, so a beat that
  // falls one microsecond after the callback is not a later beat — it is this
  // one. Without the tolerance, floor() on an exact grid drops ~2% of beats,
  // and under 0.4ms of real callback jitter it drops 26%: a 60Hz target
  // delivering 44fps for no reason but rounding. beginFrame and markRendered
  // MUST read the same clock, which is why this is one function and not two.
  _beatAt(t) {
    const tol = Math.min(this.interval * 0.5, 500 / this.baseHz);
    return Math.floor((t - this._t0 + tol) / this.interval);
  },

  // → co_render-pulse.md#setslots
  // Density, not position. Point-sampling a 1-in-2 pattern down aliases to
  // all-off; a majority vote on an exact half ties. The count is the meaning.
  setSlots(n) {
    const next = Math.max(1, Math.min(this.SLOT_CAP, Math.round(n) || 60));
    const prev = this._slots;
    if (next === prev) return false;
    let on = 0;
    for (let i = 0; i < prev; i++) on += this._mask[i];
    let keep = Math.round((on * next) / prev);
    // A CLEAN 0 IS THE GOOD ANSWER. A resampled count that no 1/k can express
    // drifts a little further every rate change and never comes back. Snapping
    // to the nearest count that divides cleanly costs one step and is then
    // stable: 1/k at any rate round-trips to exactly 1/k.
    if (keep > 0 && keep < next && next % keep !== 0) {
      let best = keep, bestD = Infinity;
      for (let k = 1; k <= next; k++) {
        if (next % k !== 0) continue;
        const cand = next / k;
        const d = Math.abs(cand - keep);
        if (d < bestD) { bestD = d; best = cand; }
      }
      keep = best;
    }
    for (let i = 0; i < next; i++) this._mask[i] = 0;
    for (let k = 0; k < keep; k++) this._mask[Math.round((k * next) / keep) % next] = 1;
    this._slots = next;
    this._starvedAt.fill(-2e9);
    this._paintedAt.fill(-2e9);
    this._maskRev++;
    return true;
  },

  toggleKey(i) {
    const k = this.slotOf(i);
    this._mask[k] = this._mask[k] ? 0 : 1;
    this._maskRev++;
    return this._mask[k];
  },
  setKey(i, on) {
    const k = this.slotOf(i), v = on ? 1 : 0;
    if (this._mask[k] !== v) { this._mask[k] = v; this._maskRev++; }
  },
  isKeyOn(i)    { return !!this._mask[this.slotOf(i)]; },
  allKeysOn()   { this._mask.fill(1); this._maskRev++; },

  everyNth(n) {
    const step = Math.max(1, Math.round(n));
    for (let i = 0; i < this._slots; i++) this._mask[i] = (i % step === 0) ? 1 : 0;
    this._maskRev++;
  },

  get keysOn()     { let c = 0; for (let i = 0; i < this._slots; i++) c += this._mask[i]; return c; },
  get currentKey() { return this._slot; },
  get pianoLabel() { return `${this.keysOn}/${this._slots} drawn`; },
  get mask()       { return Array.from(this._mask.subarray(0, this._slots)); },

  shouldDraw() { return this.beatDue && this.drawAllowed; },

  beginFrame(t) {
    if (!this._t0) this._t0 = t;
    // → co_render-pulse.md#beginframe
    // ORDER MATTERS NOW. The beat is derived from the slot count, so the rate
    // has to be read AFTER setSlots or the regrid test compares the old value
    // against itself and the phase is never reset.
    if (this.setSlots(ScreenGov.effectiveHz)) this._lastBeatRendered = -1;
    const hzNow = this.presentHz;
    if (hzNow !== this._gridHz) {
      this._gridHz           = hzNow;
      this._t0               = t;
      this._lastBeatRendered = -1;
      this._beatsMissed      = 1;
      this._starvedAt.fill(-2e9);
      this._paintedAt.fill(-2e9);
    }
    this._frameStart = t;
    this._lastMark = performance.now();
    this._phases = {};
    const beatIdx = this._beatAt(t);
    this.beatDue = beatIdx > this._lastBeatRendered;
    this._beatIdx = beatIdx;
    this._slot = this.slotOf(beatIdx);
    this.drawAllowed = !!this._mask[this._slot];
    return this.beatDue;
  },

  markRendered(t) {
    const idx  = this._beatAt(t);
    const prev = this._lastBeatRendered;
    const gap  = idx - prev;
    this._beatsMissed = gap;
    // → co_render-pulse.md#markrendered
    if (gap > 1 && gap <= 240) {
      for (let b = prev + 1; b < idx; b++) {
        const sl = this.slotOf(b);
        if (this._mask[sl]) this._starvedAt[sl] = b;
      }
    }
    this._paintedAt[this.slotOf(idx)] = idx;
    this._lastBeatRendered = idx;
  },

  QUEOPS_SHARE: 0.6,
  PHYSICS_RESERVE: 2.0,
  _renderCost: 4.0,
  _RENDER_EMA: 0.15,

  QUEOPS_MS_CEILING: 12,

  renderReserve() {
    return Math.max(1.5, Math.min(this.interval * 0.75, this._renderCost));
  },

  queOpsCeiling() {
    const spare = this.budgetLeft() - this.renderReserve() - this.PHYSICS_RESERVE;
    return Math.max(0.5, Math.min(this.QUEOPS_MS_CEILING, spare * this.QUEOPS_SHARE));
  },

  _spareCost: 0,
  _SPARE_EMA: 0.10,

  spareMs() {
    return Math.max(0, this.budgetLeft()
      - this.renderReserve()
      - this.PHYSICS_RESERVE
      - this.queOpsCeiling());
  },

  get spareAvg() { return this._spareCost; },

  get headroomPct() {
    return this.interval > 0 ? Math.max(0, Math.min(1, this._spareCost / this.interval)) : 0;
  },

  budgetLeft() {
    const now = performance.now();
    const into = (now - this._t0) % this.interval;
    return Math.max(0.5, this.interval - into);
  },

  mark(phase) {
    const now = performance.now();
    this._phases[phase] = (this._phases[phase] || 0) + (now - this._lastMark);
    this._lastMark = now;
  },

  _phaseAvg: {},
  _PHASE_EMA: 0.1,
  get phaseAvg() {
    const out = {};
    for (const [k, v] of Object.entries(this._phaseAvg)) out[k] = +v.toFixed(3);
    return out;
  },

  endFrame() {
    const now = performance.now();
    this._phases.other = (this._phases.other || 0) + (now - this._lastMark);
    for (const [k, v] of Object.entries(this._phases)) {
      const prev = this._phaseAvg[k] ?? v;
      this._phaseAvg[k] = prev + (v - prev) * this._PHASE_EMA;
    }
    // → co_render-pulse.md#endframe
    const drew = (this._phases.render || 0) + (this._phases.debug || 0);
    const dur  = now - this._frameStart;
    const L    = this.ledger;
    L.frames++;

    // HEADROOM IS A PROPERTY OF A PAINTED FRAME. A skipped callback finishes in
    // microseconds and would report the whole window as spare; below 60 that is
    // most callbacks, so the EMA would read ~100% idle at the exact moment the
    // paint was struggling. Only a frame that actually drew may teach it.
    if (drew > 0) {
      this._renderCost += (drew - this._renderCost) * this._RENDER_EMA;
      const left = Math.max(0, this.interval - dur);
      this._spareCost += (left - this._spareCost) * this._SPARE_EMA;
      L.paints++;
    }

    // TWO OVERRUNS, TWO QUESTIONS. `overruns` asks whether the paint blew its
    // own window — that window is 1000/H and grows as H falls. `slotOvers` asks
    // whether the callback blew its vsync slot — a lost CALLBACK, not a lost
    // paint: at H=15 it costs input and physics a turn, not a frame. It
    // and is invisible to the first test: at H=15 a 40ms frame is well inside
    // a 66.7ms window and has still cost two callbacks.
    const vsyncMs = 1000 / this.baseHz;
    if (dur > vsyncMs + 0.5) {
      L.slotOvers++;
      if (dur > L.worstMs) L.worstMs = +dur.toFixed(1);
    }
    if (dur > this.interval + 0.5) {
      L.overruns++;
      let blame = 'other', worst = 0;
      for (const [k, v] of Object.entries(this._phases)) {
        if (v > worst) { worst = v; blame = k; }
      }
      L.blame[blame] = (L.blame[blame] || 0) + 1;
      L.lastBlame = `${blame} ${worst.toFixed(1)}ms of ${this.interval.toFixed(1)}`;
    }
  },

  resetLedger() {
    this.ledger = { overruns: 0, slotOvers: 0, frames: 0, paints: 0, blame: {}, worstMs: 0, lastBlame: '—' };
  },

  get debugInfo() {
    const L = this.ledger;
    return {
      hz: this.hz,
      intervalMs: +this.interval.toFixed(2),
      displayHz: ScreenGov.hz,
      // → co_render-pulse.md#debuginfo
      hzMode: (() => {
        const b = this.baseHz, h = this.hz;
        const tag = this.isAuto ? 'AUTO' : 'MANUAL';
        if (h === b)  return `${tag} · MATCHED ${b}Hz`;
        if (h > b)    return `${tag} · OVER ×${+(h / b).toFixed(2)} of ${b}Hz`;
        return `${tag} · UNDER ${h} of ${b}Hz`;
      })(),
      ladder: this.ladder.join('/'),
      frames: L.frames,
      paints: L.paints,
      // DENOMINATORS FOLLOW THEIR NUMERATORS. An overrun is a property of a
      // painted frame, so it is a share of paints; a dropped callback is a
      // property of the vsync, so it is a share of frames. Dividing overruns
      // by every callback made the rate look four times better at H=15.
      overruns: L.overruns,
      overrunPct: L.paints ? +(L.overruns * 100 / L.paints).toFixed(1) : 0,
      slotOvers: L.slotOvers,
      slotOverPct: L.frames ? +(L.slotOvers * 100 / L.frames).toFixed(1) : 0,
      worstMs: L.worstMs,
      lastBlame: L.lastBlame,
      blame: { ...L.blame },
      renderReserveMs: +this.renderReserve().toFixed(2),
      queOpsCeilingMs: +this.queOpsCeiling().toFixed(2),
      ceilingLawMs: this.QUEOPS_MS_CEILING,
      spareMs: +this._spareCost.toFixed(2),
      headroomPct: +(this.headroomPct * 100).toFixed(1),
    };
  },
};

if (typeof window !== 'undefined') window.RenderPulse = RenderPulse;

export default RenderPulse;
