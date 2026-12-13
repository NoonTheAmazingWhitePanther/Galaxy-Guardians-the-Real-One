// → re_noise-mask.md#file
// @role: THE BAKED MASK — sixty screen-space frames of white-draws/black-rests, served through Partial's exact rects(w,h) contract so the four readers never learn which producer answered
import { Partial } from './re_partial.js';

// ═══ AO.1 WAS ALREADY BUILT ══════════════════════════════════════════════
//
// The plan called for an offscreen surface as the first step and named it the
// gamble: what does one extra full-frame blit cost. It costs nothing new. The
// Accumulator IS that surface and has been — `re_renderer` draws every pass into
// `Accumulator.stageCtx` and presents with `Accumulator.flip(ctx, rects, alpha,
// headTurn)`. Scene drawing has never gone straight to the screen.
//
// So the entry price of the whole design is already inside the 3.87 ms measured
// at idle on the POCO. There is nothing to gamble on and nothing to build: the
// mask needs a seam, and `Partial.rects(w, h)` is already that seam, already
// called exactly once per frame, already read by four consumers.
//
// ═══ THIS FILE IS A SECOND PRODUCER FOR ONE SIGNATURE, ON PURPOSE ════════
//
// ru_08 says a signature has one producer. `_regions` has two now — Partial and
// this. That is legal only because they are EXCLUSIVE: exactly one answers on
// any frame, chosen by `noiseMaskN`, and neither can see the other's state.
// `check-noise-mask.mjs` holds that exclusivity. If both could ever answer, the
// frame would clip one picture and blit another, which is the precise fault
// Partial's own one-producer comment was written about.
//
// ═══ THE COST MODEL CHANGED WHEN THE SEAM WAS READ ═══════════════════════
//
// The arithmetic that ranked the bakes assumed one drawImage per run — 895 runs
// meant 895 calls. That is the cost of a cell-addressed AnimOps design, and it
// is NOT what this seam does. `re_renderer` builds ONE path from every rect and
// clips once:
//
//     sCtx.beginPath();
//     for (const r of _regions) sCtx.rect(r.x, r.y, r.w, r.h);
//     sCtx.clip();
//
// Subpaths union under the nonzero rule. 895 rects cost one clip and 895 cheap
// `rect()` calls, not 895 draws. The real cost moves into the rasterizer's
// coverage computation, which is where it can least be predicted from Node.
//
// **So every figure in the bake table is an upper bound on a different design.**
// The number this file needs is a device number and there is no substitute.
//
// ═══ WHAT IS DELIBERATELY NOT DONE ═══════════════════════════════════════
//
// No compaction, no delay buffer, no AnimOps present path. Those are AO.2
// onward and each rests on a ruling this file does not need. One seam, one
// knob, one measurement.

// ═══ THE GRIDS ARE 8/16/24/32 AND 64 IS ALREADY TOO FINE ════════════════
//
// POCO, 2026-08-21, zero bodies, measured through this seam:
//
//   nm_64_f95   252 rects   drawAll 9.20 and 10.78 across two runs
//   nm_128_f95  895 rects   drawAll 26.95
//
// ~30 us PER RECT and NOTHING per pixel — fill 10 paints a tenth of the screen
// with 46% more rects and costs 13% MORE than fill 95. Area is not in the
// equation. The clip's cost is the subpath count, full stop.
//
// So the first three grids were chosen by the wrong question. 256/128/64 came
// from what a cell SIZE should look like, priced per pixel. The question the
// device answers is how many RECTS fit in the budget, and that is a few dozen:
//
//   grid  8  fill 95    10 rects   0.31 ms
//   grid 16  fill 95    27 rects   0.80 ms
//   grid 24  fill 95    49 rects   1.47 ms
//   grid 32  fill 95    78 rects   2.33 ms
//   grid 64  fill 95   252 rects   7.57 ms   <- half the frame, empty stage
//
// AND THE COMPLEX CLIP TAXES EVERY LATER STEP. At grid 128, satellites +26%,
// workWheel +26%, charge +37%, on the same empty scene. The mask does not only
// cost its own rects; it makes everything drawn after it slower.
const FRAMES = 60;
const GRIDS  = [8, 16, 24, 32];

export const NoiseMask = {
  n: 0,               // 0 = off. 8 / 16 / 24 / 32 select a baked grid.
  fill: 95,           // 10 / 50 / 75 / 90 / 95
  focus: false,
  _bits: null,        // Uint8Array, FRAMES * (n*n>>3)
  _runs: null,        // Int32Array per frame, flat [x, y, len, …]
  _frame: 0,
  _beat: 0,
  _worstGap: 0,      // from the bake's sidecar. headTurn is wrong without it.
  _lastAge: null,

  get isOn() { return this.n > 0 && this._bits !== null; },

  // → re_noise-mask.md#load
  // BITS SHIP, RUNS DO NOT. The run list is ~12x the bits and is one linear pass
  // to rebuild. Shipping it would put 40 MB of derivable JSON in the artifact to
  // save a few milliseconds once, at boot, on a screen that is already covered
  // by the veil.
  async load(n, fill, focus = false) {
    if (!GRIDS.includes(n)) throw new Error(`noise mask grid ${n} is not baked — have ${GRIDS.join('/')}`);
    const tag = `nm_${n}_f${fill}${focus ? '_focus' : ''}`;
    const res = await fetch(`assets/noise/${tag}.bin`);
    if (!res.ok) throw new Error(`${tag}.bin missing — run scripts/gen-noise-mask.mjs`);
    const buf = new Uint8Array(await res.arrayBuffer());
    const stride = (n * n) >> 3;
    if (buf.length !== FRAMES * stride) {
      throw new Error(`${tag}.bin is ${buf.length}B, expected ${FRAMES * stride}B — the bake and the loader disagree about the grid`);
    }
    // THE SIDECAR IS NOT OPTIONAL. `_worstGap` feeds headTurn, and an unset
    // field there does not throw — it falls back to 60 and the buffer rotates
    // once a second instead of once a cycle. Every gate stays green and the
    // feedback chain quietly returns background. Caught in the Node harness
    // before this shipped, by reading the field rather than the code.
    const meta = await (await fetch(`assets/noise/${tag}.json`)).json();
    if (meta.n !== n || meta.fill !== fill) throw new Error(`${tag}.json describes ${meta.n}/${meta.fill}, loader asked for ${n}/${fill}`);
    this._worstGap = meta.worstGapFrames;
    this.n = n; this.fill = fill; this.focus = focus; this._bits = buf;
    this._buildRuns();
    this._lastAge = new Int32Array(n * n);
    this._frame = 0; this._beat = 0;
    return this;
  },

  off() { this.n = 0; this._bits = null; this._runs = null; this._lastAge = null; },

  // → re_noise-mask.md#runs
  // ONE PASS AT LOAD, NEVER IN A FRAME. A mask computed inside the frame it
  // masks is measuring itself (ru_01), and this is the shape of that fault that
  // would be hardest to see: the cost would land in render.drawAll and read as
  // the mask being expensive rather than as the builder being in the wrong place.
  _buildRuns() {
    const n = this.n, stride = (n * n) >> 3, bits = this._bits;
    this._runs = [];
    for (let f = 0; f < FRAMES; f++) {
      const base = f * stride, out = [];
      for (let y = 0; y < n; y++) {
        let start = -1;
        for (let x = 0; x < n; x++) {
          const i = y * n + x;
          const on = (bits[base + (i >> 3)] & (1 << (i & 7))) !== 0;
          if (on && start < 0) start = x;
          else if (!on && start >= 0) { out.push(start, y, x - start); start = -1; }
        }
        if (start >= 0) out.push(start, y, n - start);
      }
      this._runs.push(Int32Array.from(out));
    }
  },

  // → re_noise-mask.md#rects
  // PARTIAL'S CONTRACT, EXACTLY. Same shape, same age field, same index field,
  // same null-when-off. The four readers in re_renderer must not be able to tell
  // which producer answered — a consumer that special-cases the mask is a fifth
  // place the region set can disagree with itself.
  //
  // CSS PIXELS, ROUNDED OUTWARD, for Partial's reason and it is a stronger
  // reason here: at grid 256 a cell is 2.8 x 5.3 device pixels, so a boundary on
  // a half pixel leaves a seam nothing ever repaints. A pixel painted twice is
  // invisible; a pixel painted never is a scar, and at 65,536 cells there are a
  // great many boundaries to get wrong.
  rects(w, h) {
    if (!this.isOn) return null;
    const n = this.n, runs = this._runs[this._frame], out = [];
    const cw = w / n, ch = h / n;
    for (let k = 0; k < runs.length; k += 3) {
      const x = runs[k], y = runs[k + 1], len = runs[k + 2];
      const x0 = Math.floor(x * cw), x1 = Math.ceil((x + len) * cw);
      const y0 = Math.floor(y * ch), y1 = Math.ceil((y + 1) * ch);
      out.push({ x: x0, y: y0, w: x1 - x0, h: y1 - y0, age: this._ageOfRun(x, y, len), index: y * n + x });
    }
    return out;
  },

  // Age is per rect because the Accumulator fades by age, and under a random
  // mask the ages inside one frame are wildly unequal — a cell repainted last
  // frame beside one starved for twenty. One age for the whole set would fade
  // them identically and the starved cell would show it.
  _ageOfRun(x, y, len) {
    const n = this.n;
    let oldest = 1;
    for (let i = 0; i < len; i++) {
      const a = this._beat - this._lastAge[y * n + x + i];
      if (a > oldest) oldest = a;
    }
    return Math.min(1e6, Math.max(1, oldest));
  },

  // → re_noise-mask.md#headturn
  // The buffer may only rotate once the whole screen has been covered, or a
  // region reads a buffer it was never drawn on. A random mask NEVER completes a
  // cycle — at fill 95 the worst cell waits five frames, at fill 10 it waits
  // fifty-nine — so completion cannot be the trigger. The bake's measured worst
  // gap is, and it is read from the set rather than assumed.
  get headTurn() {
    const worst = this._worstGap;
    if (!worst) throw new Error('noise mask headTurn asked before load — no worst gap');
    return (this._beat % worst) === worst - 1;
  },

  // → re_noise-mask.md#advance
  // ONCE PER PRESENTED FRAME, never per callback. Partial's rule and its reason
  // carry over unchanged: a beat that did not paint must not consume a frame of
  // the mask, or the loop would claim coverage it never delivered.
  advance() {
    const n = this.n, runs = this._runs[this._frame];
    for (let k = 0; k < runs.length; k += 3) {
      const x = runs[k], y = runs[k + 1], len = runs[k + 2];
      for (let i = 0; i < len; i++) this._lastAge[y * n + x + i] = this._beat;
    }
    this._beat++;
    this._frame = (this._frame + 1) % FRAMES;
  },
};

// → re_noise-mask.md#source
// ═══ THE EXCLUSIVITY LIVES HERE, IN ONE PLACE, ON PURPOSE ════════════════
//
// `_regions` now has two possible producers. ru_08 permits that only because
// exactly one can answer on any frame, and the cheapest way to guarantee it is
// to make the choice impossible to spell twice: re_renderer asks RegionSource,
// never Partial and never NoiseMask directly.
//
// Put the branch in re_renderer instead and it appears three times — at rects,
// at headTurn and at advance — and the three can disagree. A frame that clips
// the mask's rects, turns Partial's head and advances Partial's beat is green in
// every gate and paints a picture nobody designed.
export const RegionSource = {
  // Which producer owns the frame. Read ONCE per frame by re_renderer and held,
  // because a knob written mid-frame must not move the answer between the clip
  // and the blit.
  pick() { return NoiseMask.isOn ? NoiseMask : Partial; },

  // → re_noise-mask.md#sync
  // The knob is the intent; the loaded bake is the fact. They separate whenever
  // the knob moves, and reconciling them inside a frame would put a fetch in the
  // render path. So sync runs OUTSIDE the frame and the frame only ever reads
  // what is already loaded.
  async sync(n, fill, focus) {
    if (!n) { NoiseMask.off(); return 'off'; }
    if (NoiseMask.n === n && NoiseMask.fill === fill && NoiseMask.focus === !!focus) return 'held';
    await NoiseMask.load(n, fill, !!focus);
    return 'loaded';
  },
};

// → re_noise-mask.md#tick
// ═══ THE KNOB CANNOT BE A GETTER, AND THAT IS THE WHOLE DIFFICULTY ═══════
//
// Partial reads `partialRegions` inside a getter and is correct the instant the
// knob moves, because a region grid is arithmetic. This mask is a FILE. A getter
// cannot fetch, and putting the fetch anywhere reachable from DrawAll would put
// network IO inside the frame it masks — ru_01, in the form that is hardest to
// see, because the cost would land in render.drawAll and read as the mask being
// expensive rather than as the loader being in the wrong place.
//
// So `tick()` runs in frame.governors, OUTSIDE the render path, and does exactly
// two things: compare, and if they differ, start a load. It never waits.
//
// THE FRAME IS NEVER BLOCKED AND NEVER HALF-SWITCHED. Until the bytes arrive the
// mask stays off and Partial keeps answering, which is the behaviour the engine
// had before this file existed. A knob set to 128 that has not finished loading
// is not an error state — it is the previous frame, correctly.
let _pending = null;
export function noiseMaskTick(get) {
  const n     = Math.round(get('noiseMaskN', 0)) || 0;
  const fill  = Math.round(get('noiseMaskFill', 95));
  const focus = !!Math.round(get('noiseMaskFocus', 0));

  if (!n) { if (NoiseMask.isOn || _pending) { _pending = null; NoiseMask.off(); } return; }
  if (NoiseMask.n === n && NoiseMask.fill === fill && NoiseMask.focus === focus) return;

  // ONE LOAD IN FLIGHT, AND THE LAST REQUEST WINS. Dragging a slider across four
  // values would otherwise start four fetches whose completion order is not the
  // order they were asked in, and the mask would settle on whichever landed last
  // rather than on what the knob says. The token is compared on arrival.
  const token = `${n}/${fill}/${focus}`;
  if (_pending === token) return;
  _pending = token;
  NoiseMask.load(n, fill, focus)
    .then(() => { if (_pending !== token) { /* superseded mid-flight */ } })
    .catch((e) => { _pending = null; NoiseMask.off(); console.warn('[noise-mask]', e.message); });
}
