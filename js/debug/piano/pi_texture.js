// → pi_texture.md#file
// @role: THE TEXTURE PIANO — the buffer clock. Records whether the state tween actually ran, whether the accumulator ring actually rotated, and what alpha was, because all three fail silently and none has ever been measured

import { bucket, topShares } from './pi_core.js';

const RING = 120;                  // → pi_texture.md#ring

// SLIDING IS BUILT. NOBODY HAS EVER CHECKED THAT IT RUNS.
//
// The engine already interpolates STATE rather than pixels: `mn_loop` computes
// `alpha = F._coastSteps`, `StateCache.getInterpolationData(alpha)` returns two
// snapshots and a blend factor, and `TweenRenderer.applyTween` moves the bodies
// between them before a single draw. That is a better design than blending two
// finished buffers — no ghosting, no second surface, no double exposure — and it
// has been shipping unmeasured.
//
// IT HAS TWO SILENT EXITS AND THEY LOOK IDENTICAL FROM OUTSIDE.
//
//   getInterpolationData() returns NULL when the state buffer holds fewer than
//   two snapshots. Nothing logs. applyTween is handed null and returns.
//
//   applyTween() returns immediately when `alpha <= 0.001`. If the accumulator
//   remainder is near zero on most frames — which is exactly what a sim that
//   drains fully every frame produces — the tween is interpolating nothing, and
//   the app pays a MsProbe.call and two map builds per frame for it.
//
// In both cases the picture is CORRECT. It is simply not slid. There is no
// artefact to notice, no error, no dropped frame: the thing that would be
// visible is smoothness that was never there to compare against. This Piano
// exists because that class of failure cannot be found by looking at the screen.
//
// THE THIRD READING IS THE RING. `Accumulator` is N offscreen canvases with a
// head that advances on flip — 2 buffers in FEEDBACK mode, `trailDepth` in RING
// mode. A head that never moves is a single buffer wearing a ring's costume, and
// the fade chain then reads its own last output forever. Distinct head values
// across the window is the whole test.
//
// COST. Four stores and a modulo per draw, on values already computed by the
// caller. No performance.now(), no allocation, no read of the canvas.
export const TexturePiano = {
  _alpha: new Float32Array(RING),
  _flags: new Uint8Array(RING),     // bit 0 interp present · bit 1 tween ran · bit 2 coasting
  _head:  new Int16Array(RING),
  _i: 0,
  _n: 0,

  _bufs: 0,
  _mode: '',
  _draws: 0,

  // → pi_texture.md#drew
  // CALLED FROM THE DRAW PATH WITH WHAT THE DRAW PATH ALREADY KNOWS. It is not
  // handed the Accumulator or the StateCache — an instrument that reaches into
  // the systems it measures can be moved by them, which is ru_01 and the reason
  // pi_core takes its inferred Hz as an argument rather than reading ScreenGov.
  drew(alpha, hasInterp, head, bufs, mode) {
    const i = this._i;
    const a = Number.isFinite(alpha) ? alpha : 0;
    this._alpha[i] = a;
    this._flags[i] = (hasInterp ? 1 : 0) | (hasInterp && a > 0.001 ? 2 : 0) | (a > 1 ? 4 : 0);
    this._head[i]  = head | 0;
    this._i = (i + 1) % RING;
    if (this._n < RING) this._n++;
    this._bufs = bufs | 0;
    this._mode = mode || '';
    this._draws++;
  },

  // → pi_texture.md#state
  // THE FLOOR IS FOUR, LIKE EVERY OTHER PIANO. A percentage over three samples
  // is a shape, not a rate.
  state() {
    const n = this._n;
    if (n < 4) return null;

    let interp = 0, tween = 0, coast = 0, sum = 0, min = Infinity, max = 0;
    const heads = new Set();
    for (let k = 0; k < n; k++) {
      const j = (this._i - n + k + RING * 2) % RING;
      const f = this._flags[j];
      if (f & 1) interp++;
      if (f & 2) tween++;
      if (f & 4) coast++;
      const a = this._alpha[j];
      sum += a; if (a < min) min = a; if (a > max) max = a;
      heads.add(this._head[j]);
    }

    return {
      draws:     n,
      interpPct: (interp / n) * 100,
      tweenPct:  (tween / n) * 100,
      coastPct:  (coast / n) * 100,
      meanAlpha: sum / n,
      minAlpha:  min === Infinity ? 0 : min,
      maxAlpha:  max,
      heads:     heads.size,
      bufs:      this._bufs,
      mode:      this._mode,
      totalDraws: this._draws,
    };
  },

  // → pi_texture.md#held
  // ALPHA IN QUARTER BUCKETS. A distribution pinned at 0.00 is the finding: the
  // tween is being called and returning on every frame. A spread across 0.25 to
  // 1.00 is a sim genuinely landing between steps, which is what sliding needs.
  held() {
    const n = this._n;
    if (n < 4) return '';
    const out = [];
    for (let k = 0; k < n; k++) out.push(this._alpha[(this._i - n + k + RING * 2) % RING]);
    return topShares(bucket(out, a => (Math.round(a * 4) / 4).toFixed(2)), out.length);
  },

  // → pi_texture.md#reset
  reset() {
    this._alpha.fill(0); this._flags.fill(0); this._head.fill(0);
    this._i = 0; this._n = 0; this._draws = 0;
  },
};

if (typeof window !== 'undefined') window._TexturePiano = TexturePiano;

export default TexturePiano;
