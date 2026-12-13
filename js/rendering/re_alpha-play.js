// → re_alpha-play.md#file
// @role: ALPHA PLAY — the final blit lands at partial alpha, so the SCREEN becomes the accumulator. 255 is one opaque blit and the path the engine has always taken; below that the picture builds across frames and the residue is the trail

import { ManualOverrides } from '../core/co_governor.js';

// → re_alpha-play.md#thelaw
// COMPOSITING IS EXPONENTIAL, NOT LINEAR, and the difference is the whole
// design. Blitting a source over a destination at alpha a leaves
//
//     dst' = src·a + dst·(1-a)
//
// so after N blits the destination is src·(1 - (1-a)^N) + dst₀·(1-a)^N. It
// APPROACHES the source and never arrives. "Painted until it reaches 255" is
// therefore a convergence, not a countdown, and the honest figure to print is
// how many frames it takes to get within one 8-bit step — not 255/alpha.
//
// At alpha 1/255 that is 1,412 frames: 23 seconds at 60Hz, three minutes at
// 8Hz. That is not a jitter, it is a fade that outlives the thing fading. The
// readout says so rather than letting the slider imply otherwise.
const STEP = 1 / 255;

// → re_alpha-play.md#onceperframe
// ONE BLIT PER FRAME, NEVER N. Compositing the same source N times at alpha a
// is arithmetically identical to compositing it ONCE at 1-(1-a)^N — the pixels
// cannot tell the difference, and the repeat costs N times the fill for a
// result a single blit already gives. The buildup that makes this interesting
// happens ACROSS frames, where each frame carries a different picture, and
// that is the trail.
export const AlphaPlay = {
  get raw() {
    const n = Math.round(ManualOverrides.get('alphaPlay', 255)) || 255;
    return Math.max(1, Math.min(255, n));
  },

  get alpha() { return this.raw / 255; },

  // 255 means the engine takes the path it always took: no globalAlpha write,
  // no read-modify-write on the destination, nothing to explain in a profile.
  get isOn() { return this.raw < 255; },

  // → re_alpha-play.md#framestofull
  // FRAMES UNTIL THE RESIDUE IS INVISIBLE — the last 8-bit step, not 100%.
  // Infinity is a real answer and is returned as such rather than as a large
  // number that looks like a measurement.
  get framesToFull() {
    const a = this.alpha;
    if (a >= 1) return 1;
    return Math.ceil(Math.log(STEP) / Math.log(1 - a));
  },

  // → re_alpha-play.md#carried
  // What fraction of the OLD screen survives one blit. This is the number the
  // eye actually reads as "trail", and it is 1-alpha, not alpha.
  get carried() { return 1 - this.alpha; },

  set(v) {
    ManualOverrides.set('alphaPlay', Math.max(1, Math.min(255, Math.round(Number(v)) || 255)));
  },

  get debugInfo() {
    const n = this.framesToFull;
    return {
      alpha8:       this.raw,
      alpha:        this.alpha.toFixed(4),
      mode:         this.isOn ? 'PLAY' : 'OPAQUE (normal)',
      framesToFull: n,
      carried:      `${(this.carried * 100).toFixed(1)}% of the last screen survives each blit`,
      // THE HONEST LIMIT. This costs the same fill as an opaque blit and very
      // slightly more, because alpha compositing reads the destination where a
      // copy does not. It is a fidelity control. Nothing here is an
      // optimisation, and no saving should ever be attributed to it.
      cost:         'no saving — alpha compositing reads the destination, a copy does not',
    };
  }
};

// → re_alpha-play.md#handle
if (typeof window !== 'undefined') window._AlphaPlay = AlphaPlay;
