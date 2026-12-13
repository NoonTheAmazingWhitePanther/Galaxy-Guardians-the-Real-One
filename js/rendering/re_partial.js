// → re_partial.md#file
// @role: PARTIAL REFRESH — the screen cut into N regions, one repainted per beat and the rest held. TWO CANVASES, N REGIONS: regions are sub-rects of the one stage, so raising N costs no memory at all

import { ManualOverrides } from '../core/co_governor.js';

// → re_partial.md#regions
// TWO CANVASES IS THE WHOLE ANSWER, and the second one already exists — the
// destination canvas retains its pixels between frames unless something clears
// it. So the pair is the Accumulator's stage plus the screen, and a third
// full-screen buffer would buy nothing a sub-rect does not already give.
//
// N REGIONS ARE FREE, N CANVASES ARE NOT. At 360x682 dpr 2 one full-screen
// buffer is 3.9MB; eight of them is 31MB against a 96MB declared ceiling, for
// a picture that fits in one. Regions are sub-rects. Raise N as far as it is
// useful — the byte cost does not move.
//
// → re_partial.md#ceiling
// 256, AND THE CEILING IS NOT COST. Under the round-robin one region is drawn
// per presented beat, so N never multiplies the clip or the blit: the per-frame
// call count is one and one at N=1 and at N=256 alike. What N buys is a smaller
// rect; what N costs is STALENESS. A full picture takes N beats — at 60Hz N=64
// is 1.07s and N=256 is 4.3s, and every un-presented region is that old.
//
// So 256 is the point past which a region is smaller than the seam rounding
// cares about, not a point where something gets expensive. Choosing a useful N
// is a judgement about how much of the screen is allowed to be stale, and that
// judgement belongs to whoever is watching it move.
export const MAX_REGIONS = 256;

// → re_partial.md#grid
// EXACT FILL, the same law the Piano's key boxes obey. cols x rows must equal
// the count or a strip of screen belongs to no region and is never repainted.
// A prime count becomes stripes, which always fills.
export function regionGrid(count) {
  const n = Math.max(1, Math.min(MAX_REGIONS, count | 0));
  if (n === 1) return { cols: 1, rows: 1 };
  let best = { cols: n, rows: 1 }, bd = Infinity;
  for (let c = 1; c <= n; c++) {
    if (n % c !== 0) continue;
    const r = n / c, d = Math.abs(c - r * 2);
    if (d < bd) { bd = d; best = { cols: c, rows: r }; }
  }
  return best;
}

// → re_partial.md#orders
// THREE ORDERS WERE ASKED FOR AND TWO ARE REAL. +1 walks the grid; NOISE picks
// at random and checks nothing, which is the cheapest possible choice and the
// only one with no guarantee attached. ON DEMAND — a region presenting because
// something in it moved — is NOT here, because a knob that names a mode the
// engine cannot enter is a lie the Manual would then document.
export const ORDERS = { SEQ: 0, NOISE: 1 };
export const ORDER_NAMES = ['+1', 'NOISE'];

// → re_partial.md#fill
// HOW MANY REGIONS ARE REPAINTED PER BEAT, and the first control that makes
// the per-frame call count scale. Everything before this drew exactly one
// region per beat however finely the screen was cut, so N bought a smaller
// rect and cost only staleness. Fill buys the staleness back: a full picture
// takes ceil(N / fill) beats instead of N.
//
// CAPPED AT HALF, and half is not a taste. At fill = N the whole screen is
// repainted every beat and partial refresh has been turned off by a slider
// that still says it is on. Half leaves at least half the screen held, which
// is the least this mechanism can do and still be the mechanism.
export const MAX_FILL = 128;

export const Partial = {
  _index: 0,
  _cycles: 0,
  _beat: 0,
  _last: null,
  _cur: null,
  _curBeat: -1,

  // → re_partial.md#ledger
  // WHEN EACH REGION WAS LAST DRAWN, in beats. Under +1 this is derivable —
  // every region is N beats old, always. Under NOISE it is not derivable at
  // all, and the trail decay needs it: a region repainted twice in a row has
  // a one-beat-old picture, and one starved for 200 beats has nothing left.
  // Deriving what is only true for one policy is how the sub-division knob
  // silently promoted a x2 to a x8 in 1.013.
  _ensure(n) {
    if (!this._last || this._last.length !== n) {
      this._last = new Int32Array(n);
      this._index = 0;
    }
    return this._last;
  },

  // → re_partial.md#regionsknob
  // 1 IS OFF, and off is the default. One region is the whole screen and every
  // path below collapses to what the engine did before this file existed.
  get regions() {
    const n = Math.round(ManualOverrides.get('partialRegions', 1)) || 1;
    return Math.max(1, Math.min(MAX_REGIONS, n));
  },

  get isOn() { return this.regions > 1; },
  get index() { return this._index % this.regions; },
  get cycles() { return this._cycles; },
  get beat()   { return this._beat; },

  get fillMax() {
    const n = this.regions;
    return n === 1 ? 1 : Math.max(1, Math.min(MAX_FILL, Math.floor(n / 2)));
  },

  get fill() {
    const v = Math.round(ManualOverrides.get('partialFill', 1)) || 1;
    return Math.max(1, Math.min(this.fillMax, v));
  },

  // → re_partial.md#beatsperpicture
  // THE NUMBER THAT MATTERS TO AN EYE. Regions alone never said how long the
  // screen takes to be whole; this does, and it is what both the buffer turn
  // and the trail's age are counted in.
  get beatsPerPicture() {
    const n = this.regions;
    return n === 1 ? 1 : Math.ceil(n / this.fill);
  },

  get order() {
    const v = Math.round(ManualOverrides.get('partialOrder', ORDERS.SEQ)) || 0;
    return v === ORDERS.NOISE ? ORDERS.NOISE : ORDERS.SEQ;
  },

  // → re_partial.md#age
  // HOW OLD THIS REGION'S PICTURE IS, in beats, and never less than one. The
  // trail raises its decay to this, so a streak lasts the same wall time
  // however the screen is cut and however the order jumps around.
  // → re_partial.md#indices
  // THE SET IS FIXED FOR THE BEAT. Under NOISE this is random, and a random
  // answer recomputed by each caller is a different answer for each caller —
  // the painter would clip one set, the blit would copy another, and the
  // ledger would record a third. Computed once per beat and held.
  indices() {
    const n = this.regions, K = this.fill;
    if (this._curBeat === this._beat && this._cur && this._cur.length === Math.min(K, n)) return this._cur;
    const out = [];
    if (this.order === ORDERS.NOISE) {
      const seen = new Set();
      let guard = 0;
      while (out.length < Math.min(K, n) && guard++ < n * 8) {
        const r = (Math.random() * n) | 0;
        if (!seen.has(r)) { seen.add(r); out.push(r); }
      }
      for (let i = 0; out.length < Math.min(K, n); i++) if (!seen.has(i)) { seen.add(i); out.push(i); }
    } else {
      for (let j = 0; j < Math.min(K, n); j++) out.push((this._index + j) % n);
    }
    this._cur = out;
    this._curBeat = this._beat;
    return out;
  },

  // → re_partial.md#rects
  // EVERY RECT CARRIES ITS OWN AGE. Under +1 the ages in one beat are equal;
  // under NOISE they are not, and one alpha for the whole set would fade a
  // region repainted last beat as hard as one starved for two hundred.
  rects(w, h) {
    if (!this.isOn) return null;
    return this.indices().map(i => {
      const r = this.rect(w, h, i);
      r.age = this.ageOf(i);
      r.index = i;
      return r;
    });
  },

  ageOf(i = this.index) {
    const n = this.regions;
    if (n === 1) return 1;
    const last = this._ensure(n)[i % n];
    return Math.min(1e6, Math.max(1, this._beat - last));
  },

  // → re_partial.md#headturn
  // THE ACCUMULATOR'S BUFFER MAY ONLY ROTATE ONCE PER N BEATS, or a region
  // reads a buffer it has never been drawn on and the feedback chain returns
  // background. Counted in BEATS and not in cycle completion, because NOISE
  // never completes a cycle and the buffer would never turn at all.
  get headTurn() {
    const n = this.regions;
    if (n === 1) return true;
    const b = this.beatsPerPicture;
    return (this._beat % b) === b - 1;
  },

  // → re_partial.md#rect
  // CSS PIXELS, and rounded outward. A region boundary landing on a half pixel
  // leaves a seam the width of one device pixel that nothing ever repaints,
  // because neither neighbour claims it. Overlap by a pixel instead: a pixel
  // painted twice is invisible, a pixel painted never is a scar.
  rect(w, h, i = this.index) {
    const n = this.regions;
    if (n === 1) return { x: 0, y: 0, w, h };
    const { cols, rows } = regionGrid(n);
    const c = i % cols, r = Math.floor(i / cols) % rows;
    const x0 = Math.floor((c * w) / cols), x1 = Math.ceil(((c + 1) * w) / cols);
    const y0 = Math.floor((r * h) / rows), y1 = Math.ceil(((r + 1) * h) / rows);
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  },

  // → re_partial.md#advance
  // Called once per PRESENTED frame, never per callback. A beat that did not
  // paint must not consume a region, or the cycle would claim to have covered
  // the screen while a region was skipped.
  advance() {
    const n = this.regions;
    const K = this.fill;
    const seen = this._ensure(n);
    for (const i of this.indices()) seen[i] = this._beat;
    this._beat++;
    this._curBeat = -1;
    if (this.order === ORDERS.NOISE) {
      // → re_partial.md#noise
      // NO CHECK, ON PURPOSE. It cannot starve a region on average and it can
      // starve one arbitrarily long in a single run — coverage is expected in
      // n x H(n) beats, not guaranteed in n. That is the trade the mode IS.
      this._index = (Math.random() * n) | 0;
    } else {
      this._index = (this._index + K) % n;
    }
    if (this._beat % this.beatsPerPicture === 0) this._cycles++;
  },

  reset() { this._index = 0; this._cycles = 0; this._beat = 0; this._last = null; this._cur = null; this._curBeat = -1; },

  get debugInfo() {
    const n = this.regions;
    const g = regionGrid(n);
    return {
      regions:   n,
      grid:      `${g.cols}×${g.rows}`,
      index:     this.index,
      cycles:    this._cycles,
      order:     ORDER_NAMES[this.order],
      fill:      `${this.fill} of max ${this.fillMax}`,
      whole:     `${this.beatsPerPicture} beats to a full picture`,
      age:       this.ageOf(),
      coverage:  this.order === ORDERS.NOISE ? 'EXPECTED, not guaranteed' : `every ${n} beats`,
      // THE HONEST LIMIT. Clipping stops the rasterizer, not the loop: every
      // body is still visited, still transformed, still asked to draw. The
      // saving is fill, which is the POCO's known floor — but a body count
      // that hurts will still hurt.
      saves:     'fill only — the per-body loop is unchanged',
      fullFrame: n === 1 ? 'OFF' : `1 full picture per ${this.beatsPerPicture} beats`,
    };
  }
};

// → re_partial.md#handle
if (typeof window !== 'undefined') window._Partial = Partial;
