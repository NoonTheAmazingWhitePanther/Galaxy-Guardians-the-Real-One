// → vs_model.md#file
// @role: VIRTUAL SCREEN GEOMETRY — how the last render is shown at a size it was
// not drawn for. Pure arithmetic, no canvas, no DOM, no imports. Every claim it
// makes is checkable in Node, which is the only reason a gate can hold it.
//
// THE RULING IT IMPLEMENTS (R.14, SYANIN 1.000): ONE LAYOUT, SCALED. A layout
// key gains no size dimension. That matters far more than it sounds — adding a
// size to a key IS a rename, and a rename orphans every arrangement saved today
// with no error and every gate green (ru_11). One layout, many views of it.


// → vs_model.md#constants
// IMPORTED, NOT DECLARED. These moved to ./vs_constants.js — ru_08, one
// producer. Imported so this file's own reads still bind, re-exported so
// every existing import of this file keeps working.
import { PRESETS, ASPECT_EPS, SEAM_PX_VISIBLE } from './vs_constants.js';
export { PRESETS, ASPECT_EPS, SEAM_PX_VISIBLE };

export const presetById = (id) => PRESETS.find(p => p.id === id) || null;

export const sameAspect = (aw, ah, bw, bh) =>
  Math.abs((aw / ah) - (bw / bh)) <= ASPECT_EPS;

// → vs_model.md#plan
// THREE OUTCOMES, AND WHICH ONE YOU GET IS DECIDED BY THE ASPECT, NOT CHOSEN.
//
//   scale   ratios match  -> pure uniform scale. Identical layout, no loss of
//                            proportion. This is the case the ruling is about.
//   crop    ratios differ -> fill the frame, overflow the long axis, and TREAT
//                            THE CROP EDGES AS THE SCREEN EDGES. Noon's wording,
//                            and it is the right call: a letterbox would show
//                            the user bars that will not exist on the device,
//                            which teaches the wrong thing about their own
//                            layout.
//   stripe  fit requested -> see #stripe.
export function plan(srcW, srcH, dstW, dstH, mode = 'auto') {
  if (!(srcW > 0 && srcH > 0 && dstW > 0 && dstH > 0)) {
    return { kind: 'none', why: 'a zero dimension has no plan' };
  }
  const same = sameAspect(srcW, srcH, dstW, dstH);

  if (mode === 'stripe') return stripePlan(srcW, srcH, dstW, dstH);

  if (same || mode === 'scale') {
    const k = Math.min(dstW / srcW, dstH / srcH);
    return {
      kind: 'scale', same, scale: k,
      // Centred. dx/dy are zero when the ratios truly match; they are non-zero
      // only when 'scale' was FORCED on mismatched ratios, and then they are the
      // letterbox bars — reported so the caller can see it is looking at bars.
      dx: (dstW - srcW * k) / 2,
      dy: (dstH - srcH * k) / 2,
      sx: 0, sy: 0, sw: srcW, sh: srcH,
      letterboxed: !same,
    };
  }

  // CROP — cover the destination, then take the middle of the source.
  const k = Math.max(dstW / srcW, dstH / srcH);
  const sw = Math.min(srcW, dstW / k);
  const sh = Math.min(srcH, dstH / k);
  return {
    kind: 'crop', same: false, scale: k,
    sx: (srcW - sw) / 2, sy: (srcH - sh) / 2, sw, sh,
    dx: 0, dy: 0,
    // How much of the source never reaches the glass. The number a person needs
    // to know before believing a preview.
    lostW: srcW - sw, lostH: srcH - sh,
    lostPct: +(100 * (1 - (sw * sh) / (srcW * srcH))).toFixed(1),
  };
}

// → vs_model.md#stripe
// THE FIT BUTTON. Noon's idea, and it is a real technique with a real name:
// non-uniform scaling by GAP INSERTION, the same family as nine-slice.
//
// A uniform stretch from 720 to 800 resamples every pixel: a one-pixel border
// lands on 1.11 pixels and goes soft, and a box that was crisp is no longer a
// box. Instead: keep every source column at 1:1 and distribute the extra 80
// columns as GAPS between N stripes. Nothing is resampled. Every vertex that
// was pixel-aligned stays pixel-aligned.
//
// WHAT FILLS THE GAP IS THE WHOLE QUESTION, AND LEAVING IT BLANK IS WRONG.
// Blank gaps are black seams — visibly worse than the blur they avoided. The
// gap is filled by EDGE EXTENSION: repeat the boundary column across it. For
// flat fills, panel backgrounds and borders — which is what a GUI is — that is
// INVISIBLE. For a gradient or a photograph it is a visible band, and this
// function says so rather than pretending otherwise.
//
// SO IT IS NOT UNIVERSALLY BETTER. It is better for UI and worse for imagery,
// and the caller is told which it is looking at. That honesty is the difference
// between a technique and a trick.
export function stripePlan(srcW, srcH, dstW, dstH) {
  const gapW = dstW - srcW;
  const gapH = dstH - srcH;

  // Shrinking cannot be done by inserting gaps. Falls back and says so, because
  // a Fit button that silently did something else would be the worst kind of
  // control — one whose label stops being true under conditions nobody stated.
  if (gapW < 0 || gapH < 0) {
    return { ...plan(srcW, srcH, dstW, dstH, 'auto'), stripeRefused: 'stripe inserts gaps; it cannot remove columns' };
  }
  if (gapW === 0 && gapH === 0) {
    return { kind: 'stripe', cols: [{ sx: 0, sw: srcW, dx: 0 }], rows: [{ sy: 0, sh: srcH, dy: 0 }], gapW: 0, gapH: 0, exact: true, seams: 0, caveat: null };
  }

  // AXIS-AWARE NAMES. sliceAxis is axis-blind on purpose — one arithmetic, used
  // twice — so the mapping happens HERE and exactly once. The first version
  // returned {sx,sw,dx} for both axes and every row read `sh`/`dy` as undefined;
  // verify() caught it and a painter would have drawn every row at NaN. One
  // producer, one mapping (ru_08).
  const cols = sliceAxis(srcW, gapW).map(c => ({ sx: c.s, sw: c.len, dx: c.d }));
  const rows = sliceAxis(srcH, gapH).map(r => ({ sy: r.s, sh: r.len, dy: r.d }));
  return {
    kind: 'stripe', cols, rows,
    gapW, gapH,
    exact: true,             // no resampling happened, by construction
    seams: (cols.length - 1) + (rows.length - 1),
    // Widest single gap actually inserted — the number that decides whether this
    // is invisible or a comb.
    worstGap: Math.max(
      cols.length > 1 ? Math.max(...cols.slice(1).map((c, i) => c.dx - (cols[i].dx + cols[i].sw))) : 0,
      rows.length > 1 ? Math.max(...rows.slice(1).map((r, i) => r.dy - (rows[i].dy + rows[i].sh))) : 0,
    ),
    // → vs_model.md#seams
    // The honest caveat, carried in the data so a UI cannot forget to show it.
    // → vs_model.md#caveat
    // DRIVEN BY THE MEASURED GAP, NOT BY A FEELING. A one-pixel duplicated
    // column is invisible on a GUI. A twenty-six pixel smear is a comb, and at
    // that width a plain uniform scale genuinely looks better. The technique is
    // told to stand down rather than being defended.
    caveat: ((cols.length - 1) + (rows.length - 1)) === 0 ? null
      : (Math.max(
          cols.length > 1 ? Math.max(...cols.slice(1).map((c, i) => c.dx - (cols[i].dx + cols[i].sw))) : 0,
          rows.length > 1 ? Math.max(...rows.slice(1).map((r, i) => r.dy - (rows[i].dy + rows[i].sh))) : 0,
        ) > SEAM_PX_VISIBLE
        ? 'GAPS ARE TOO WIDE. At this stretch the inserted bands are visible and a uniform scale will look better. Stripe is the wrong tool here.'
        : 'Gaps are filled by extending the neighbouring pixel row/column. Invisible on flat fills and borders; a visible band across a gradient or a photograph.'),
  };
}

// → vs_model.md#sliceaxis
// SPREAD THE GAP EVENLY AND LOSE NOTHING TO ROUNDING. `gap` extra pixels across
// `gap` seams is one pixel each, which is the case that is invisible. The
// remainder is handed out one pixel at a time to the earliest seams rather than
// accumulated at the end — a single fat seam is exactly the artefact this avoids.
export function sliceAxis(src, gap) {
  if (gap <= 0) return [{ s: 0, len: src, d: 0 }];
  // One seam per inserted pixel, capped so stripes never get absurdly thin.
  const MIN_STRIPE = 8;
  const seams = Math.max(1, Math.min(gap, Math.floor(src / MIN_STRIPE) - 1));
  const pieces = seams + 1;
  const base = Math.floor(src / pieces);
  const extra = src - base * pieces;          // spread, never dumped at the end
  const gapBase = Math.floor(gap / seams);
  const gapExtra = gap - gapBase * seams;

  const out = [];
  let s = 0, d = 0;
  for (let i = 0; i < pieces; i++) {
    const len = base + (i < extra ? 1 : 0);
    out.push({ s, len, d });
    s += len;
    d += len;
    if (i < seams) d += gapBase + (i < gapExtra ? 1 : 0);
  }
  return out;
}


// → vs_model.md#verify
// THE PLAN MUST ACCOUNT FOR EVERY PIXEL. Called by the gate and by the port in
// debug. A stripe plan that loses a column is a plan that shifts everything to
// its right by one and looks almost right, which is the failure mode that
// survives an eye test.
export function verify(p, srcW, srcH, dstW, dstH) {
  const errs = [];
  if (p.kind !== 'stripe') return errs;
  const sumS = (a) => a.reduce((n, s) => n + (s.sw ?? s.sh), 0);
  if (sumS(p.cols) !== srcW) errs.push(`cols cover ${sumS(p.cols)} of ${srcW} source columns`);
  if (sumS(p.rows) !== srcH) errs.push(`rows cover ${sumS(p.rows)} of ${srcH} source rows`);
  const last = p.cols[p.cols.length - 1];
  if (last.dx + last.sw !== dstW) errs.push(`cols end at ${last.dx + last.sw}, destination is ${dstW}`);
  const lastR = p.rows[p.rows.length - 1];
  if (lastR.dy + lastR.sh !== dstH) errs.push(`rows end at ${lastR.dy + lastR.sh}, destination is ${dstH}`);
  for (let i = 1; i < p.cols.length; i++) {
    if (p.cols[i].dx < p.cols[i - 1].dx + p.cols[i - 1].sw) errs.push(`col ${i} overlaps col ${i - 1}`);
    if (p.cols[i].sx !== p.cols[i - 1].sx + p.cols[i - 1].sw) errs.push(`col ${i} skips source pixels`);
  }
  return errs;
}

export const VirtualScreen = {
  PRESETS, presetById, ASPECT_EPS, SEAM_PX_VISIBLE, sameAspect, plan, stripePlan, sliceAxis, verify,
  MAX_VIEWS: 3,
};

if (typeof window !== 'undefined') window._VirtualScreen = VirtualScreen;
export default VirtualScreen;
