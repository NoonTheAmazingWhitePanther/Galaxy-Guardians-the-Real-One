# vs_model — VIRTUAL SCREEN GEOMETRY

## file
How the last render is shown at a size it was not drawn for. Pure arithmetic, no
canvas, no DOM, **no imports** — which is the only reason a gate can hold it.

## the ruling
**R.14, SYANIN 1.000: ONE LAYOUT, SCALED.** A layout key gains no size dimension.
That matters more than it sounds — adding a size to a key *is* a rename, and a
rename orphans every arrangement saved today with no error and every gate green
(`ru_11`). One layout, many views of it.

## same-aspect
Equal within `ASPECT_EPS = 0.005`, not equal exactly. 720×1600 and 1080×2400 are
both 9:20 and must be the same screen — that is the whole promise of *all phone
portrait enjoys this the same*. Floating point will never make them identical, so
the tolerance is declared rather than left to rounding.

## plan
Three outcomes, and which one you get is **decided by the aspect, not chosen**:

| | when | what |
|---|---|---|
| `scale` | ratios match | uniform scale. No bars, no crop, no loss of proportion. |
| `crop` | ratios differ | fill the frame, **crop edges act as screen edges**. |
| `stripe` | fit requested | see below. |

Crop rather than letterbox is Noon's ruling and it is right: bars would show the
user something the device will never show, which teaches the wrong thing about
their own layout. The crop reports `lostPct` — a preview that does not say it
discarded 40% lies by omission.

## stripe
**The Fit button.** It is a real technique with a real name: non-uniform scaling
by **gap insertion**, the same family as nine-slice.

A uniform stretch from 720 to 800 resamples every pixel — a one-pixel border
lands on 1.11 pixels and goes soft, and a box that was crisp is no longer a box.
Instead: keep every source column at 1:1 and distribute the extra 80 columns as
**gaps** between stripes. Nothing is resampled. Every pixel-aligned vertex stays
pixel-aligned.

**What fills the gap is the whole question, and blank is wrong.** Blank gaps are
black seams — visibly worse than the blur they avoided. The gap is filled by
**edge extension**: repeat the boundary column across it. On flat fills, panel
backgrounds and borders — which is what a GUI is — that is invisible.

## caveat
**Driven by the measured gap, not by a feeling.**

| stretch | worst gap | verdict |
|---|---|---|
| 720 → 800 | 1 px | invisible |
| 720 → 900 | 3 px | at the edge |
| 720 → 3000 | 26 px | **a comb — use a plain scale** |

So it is **not universally better.** Better for UI, worse for imagery, and the
caller is told which it is looking at. That honesty is the difference between a
technique and a trick. Shrinking is **refused**, not silently redefined — a Fit
button whose label stops being true under unstated conditions is the worst kind
of control.

## verify
The plan must account for every pixel. A stripe plan that loses one column shifts
everything to its right by one and **survives an eye test** — which is why this
exists and why the gate calls it on four different sizes.

It caught a real one on the first run: `sliceAxis` returned `sw`/`dx` on both
axes, so every *row* read `sh`/`dy` as `undefined` and a painter would have drawn
every row at `NaN`. The mapping now happens once, in `stripePlan` (`ru_08`).

## gate
`scripts/check-virtual-screen.mjs` — 27 PASS / 0 FAIL ×3, 12/12 mutations.

## unverified
Never on the POCO. The arithmetic is checked; **whether it looks right is not.**
