// → pi_core.md#file
// @role: THE PIANO ARITHMETIC — beat fit, even divisors and bucket shares, owned once for every Piano. No imports, no clocks, no state: a Piano brings its own numbers and this says what they are multiples of

// THREE PIANOS, ONE PRODUCER. The FPS Piano reads a draw clock, the Physics
// Piano reads a step count and the Input Piano reads a pointer clock. They are
// three different measurements and they share exactly this much: what beat the
// numbers are multiples of, which rates divide a panel evenly, and how the
// answer is bucketed for reading. ru_08 — a signature has one producer, never
// two copies. This file exists so the second and third Piano cannot grow their
// own `_beatFit`.
//
// NOTHING IS IMPORTED HERE ON PURPOSE. The extracted `_beatFit` read
// `ScreenGov.hz` directly. An instrument that reaches into the governor can be
// moved by the governor, and the governor infers Hz from the frame deltas this
// arithmetic is being handed — the 1.021 oscillation loop in a smaller place.
// `inferredHz` is now an argument. The caller reads the governor; this does not.
// It also means every function below runs under Node with no DOM and no app,
// which is what lets a gate mutation-test it at all.

// → pi_core.md#beat-tol
export const BEAT_TOL = 2.0;

// → pi_core.md#beatfit
// WHAT BEAT ARE THESE PERIODS MULTIPLES OF? ScreenGov infers Hz from frame
// deltas and the 1.021 ZIPSTAMP records that it can be wrong in exactly the
// situation a benchmark creates. This asks the periods directly instead.
//
// THE DEGENERACY IS THE WHOLE DIFFICULTY. Any beat divides everything a larger
// beat divides — 8.33ms fits every multiple of 16.67ms and more — so "best fit"
// alone always elects the fastest candidate and is worthless. The rule here is
// THE LARGEST BEAT THAT STILL FITS: among candidates whose outliers stay under
// the allowance, take the lowest Hz. 90Hz and 60Hz both fit 33.3ms; only 60Hz
// fits 16.6ms and 50.0ms, and the largest-beat rule is what lets that decide.
//
// NOT A RULING ON THE PANEL. It reports what the deltas are consistent with,
// returns every candidate's fit so a near-tie is visible, and returns win=null
// rather than guessing when nothing fits.
//
// EMPTY IN, NULL OUT. The extracted version divided by `periods.length` with no
// guard, so an empty ring returned a full fits table of NaN means and elected a
// winner from it. A Piano that has not run yet is the normal state at boot and
// must not be able to name a panel.
/* → pi_core.md#beatsin
 * THE ONE PLACE A PERIOD BECOMES A BEAT COUNT.
 *
 * `beat = 1000 / hz` followed by `Math.round(period / beat)` is the whole beat
 * arithmetic, and it had been written out twice: here inside beatFit, and
 * again inside gr_search._growLeg to count dropped frames. Two copies of a
 * signature agree on the day they are made and disagree three artifacts later,
 * both green (ru_08) — and check-piano-core.mjs found this one by SHAPE, not
 * by name, because the second copy had no name at all.
 *
 * The floor of 1 is part of the value, not a caller's guard: a period shorter
 * than a beat still occupies one beat, and a caller that clamps separately is
 * a caller that can forget to.
 */
export const beatMs  = (hz) => 1000 / Math.max(1, Number(hz) || 1);
export const beatsIn = (ms, hz) => Math.max(1, Math.round((Number(ms) || 0) / beatMs(hz)));

export function beatFit(periods, inferredHz = 0) {
  const list = Array.isArray(periods) ? periods.filter(p => Number.isFinite(p) && p > 0) : [];
  const hz = Math.round(Number(inferredHz) || 0);
  if (!list.length) return { fits: [], win: null, inferred: hz, n: 0 };

  const CAND = [24, 30, 48, 50, 60, 72, 90, 120, 144];
  if (hz > 0 && !CAND.includes(hz)) CAND.push(hz);

  const fits = CAND.map((h) => {
    const beat = beatMs(h);
    let err = 0, off = 0;
    for (const p of list) {
      const k = beatsIn(p, h);
      const e = Math.abs(p - k * beat);
      err += e;
      if (e > BEAT_TOL) off++;
    }
    return { hz: h, beat, mean: err / list.length, off, offPct: (off / list.length) * 100 };
  }).sort((x, y) => x.beat - y.beat);

  const passing = fits.filter(x => x.offPct <= 5);
  const win = passing.length ? passing[passing.length - 1] : null;   // largest beat that fits
  return { fits: fits.slice().sort((x, y) => x.hz - y.hz), win, inferred: hz, n: list.length };
}

// → pi_core.md#evenrates
// A rate divides a panel evenly iff panel/rate is a whole number. Everything
// else has to alternate. This is arithmetic, not a measurement, and it is the
// reason 60fps on 90Hz glass was never a target: 90/60 is 1.5.
export function evenRates(hz) {
  const out = [];
  const h = Math.round(Number(hz) || 0);
  for (let r = 5; r <= h; r++) if (h % r === 0) out.push(r);
  return out;
}

// → pi_core.md#bucket
// GENERIC ON PURPOSE — the key function is the caller's. The FPS Piano buckets
// draw intervals by beat multiple; the Physics Piano buckets steps-per-frame,
// which is already an integer and has no beat to divide by. One bucketer, two
// key functions, no second copy.
export function bucket(values, keyFn) {
  const m = new Map();
  for (const v of (values || [])) {
    const k = keyFn(v);
    m.set(k, (m.get(k) || 0) + 1);
  }
  return m;
}

// → pi_core.md#topshares
// ONE BUCKET IS A RATE ACTUALLY HELD. TWO IS ALTERNATION, which averages right
// and stutters on the thumb. That distinction is the entire reason the shares
// are printed instead of the mean, so the count is never collapsed to a figure.
export function topShares(buckets, n, top = 3) {
  const total = Number(n) || 0;
  if (!buckets || !buckets.size || total <= 0) return '';
  return [...buckets.entries()]
    .sort((x, y) => y[1] - x[1])
    .slice(0, top)
    .map(([k, c]) => `x${k}:${Math.round((c / total) * 100)}%`)
    .join(' ');
}

export default { BEAT_TOL, beatFit, evenRates, bucket, topShares };
