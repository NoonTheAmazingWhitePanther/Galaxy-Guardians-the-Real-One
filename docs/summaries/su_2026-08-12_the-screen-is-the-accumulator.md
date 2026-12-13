# 2026-08-12 · The screen is the accumulator

**1.011 → 1.012.** The Piano stopped being a readout and became a set of
controls that reach the renderer. Three of them, and all three are new
surface rather than new measurement: nothing here has touched the POCO.

---

## What changed

### The piano, cleaned

UNFIXED presets are gone entirely — table, buttons, verb, INFO line. The
constant-beat branch in `applyPreset` stays; that is the model, not the
buttons, and deleting a working function to remove a button is a rewrite.

Section borders are transparent. Key-box strokes are NOT — those encode
state (red deferred, blue drawn, black unused) and are the reading itself.

The checkup control was a hitbox with no picture. `setCheckupFromTap` had
always mapped the full row width to 1..slots and nothing drew the track it
mapped across, so the only way to find the control was to tap the label.

One accent everywhere, except where green now means something.

### Subdivision is a division, not a rate

`SIM_FPS = [60, 90, 120, …]` is retired. `SUB_DIVS = [1,2,3,4,6,8]` replaces
it and `simFps = slots × div`.

The reason is arithmetic and it is the whole point: 60 sub-slots against 8
keys is 7.5 per key, and no box divides into 7.5. As a multiplier, every key
gets exactly `div` sub-slots at every rate — verified across 8/15/24/30/60/120
against all six divisions.

`subGrid()` picks a factor pair, so a box fills exactly: 3 is three stripes,
6 is 3×2, 8 is 4×2. The old rule gave 3 → 2×2 with a hole, which read as a
region nobody draws. That geometry was ALSO written twice, in `fp_board` and
`fp_rects` — the exact duplication `fp_rects` exists to prevent. Now
`subCells()`, one copy.

**The vote changed.** `applyPatternToPulse` used majority, so painting one
sub-slot of three left the key dark. Under the region model a beat that
repaints a third of the screen IS a beat that drew, so it is `on > 0`.
Without it the whole subdivision would have been decorative.

### The rate strip, banded

Twenty-two rates: 5 8 10 12 15 18 20 22 25 27 28 30 34 38 42 45 48 60 90 120
144 240. `SCREEN_MIN` 5.

Two bands, and **60 always starts the second**. The break is declared, not
left to wherever the wrap arithmetic runs out — a band that begins where the
row ended is not a band, it is an accident.

Green marks 5..30 only. 34..48 sit on the first line because they are under
60 and are NOT tinted, because nobody has measured them saving anything.
Green is a claim.

`TITLE_H` is gone. Twenty-two rates cannot sit on one line at 360 CSS px
without 15px chips, so the header wraps and grows: `titleH(width)`, and the
five readers ask for it rather than importing a number. 86 → 141 at 360.
`WIN_MIN_H` 280 → 340.

### Partial refresh — two canvases, N regions

`re_partial.js`. The screen cut into N regions, one repainted per presented
beat, the rest held.

**Two canvases is the whole answer and the second one already exists** — the
destination canvas retains its pixels unless something clears it, and nothing
does. A third full-screen buffer buys nothing a sub-rect already gives.

**N regions are free; N canvases are not.** At 360×682 dpr 2 one buffer is
3.9MB; eight canvases is 31MB against a 96MB declared ceiling, for a picture
that fits in one. `MAX_REGIONS` is 16 and the ceiling is staleness, not bytes.

The seam: 682 into 3 is 227.33. Floor both edges and one device-pixel column
belongs to no region and is never repainted — a permanent scar that reads as
a rendering artefact. `rect()` floors the near edge and ceils the far one, so
neighbours overlap by a pixel. A pixel painted twice is invisible; a pixel
painted never is not.

The region is decided ONCE, before any pass, and the same rect clips the stage
and bounds the blit. Two rects would be two chances to disagree, and a seam is
what disagreement looks like.

`Partial.advance()` fires inside the flip probe — presented frames, not
callbacks. A beat that did not paint must not consume a region.

**The honest limit, in `debugInfo`:** clipping stops the rasterizer, not the
loop. Every body is still visited, still transformed, still asked to draw.
The saving is fill. A body count that hurts will still hurt.

### Alpha Play

`re_alpha-play.js`. The final blit lands at partial alpha, so the screen
becomes the accumulator.

**Compositing is exponential, not linear, and that is the design.** `dst' =
src·a + dst·(1-a)`, so the destination approaches the source and never
arrives. "Painted until it reaches 255" is a convergence, not a countdown, and
**255/alpha is not the frame count**: at alpha 24 that says 10 and the truth
is 57. At alpha 1 it says 255 and the truth is 1,412 frames — 23 seconds at
60Hz, three minutes at 8Hz. Not a jitter; a fade that outlives the thing
fading. The readout prints `framesToFull` and `% carried` rather than letting
the slider imply otherwise.

**One blit per frame, never N.** Compositing the same source N times at alpha
a is identical to compositing once at 1-(1-a)^N. The pixels cannot tell, and
the repeat costs N× the fill for a result one blit already gives. The buildup
that makes this interesting happens ACROSS frames, where each frame carries a
different picture — and that is the trail.

**It saves nothing.** It costs slightly more than an opaque blit, because
alpha compositing reads the destination where a copy does not. It is a
fidelity control, and `debugInfo` says so, so no future reading attributes a
saving to it.

The track is squared: half the travel reaches 64. A linear track would spend
most of its width on differences the eye cannot separate.

---

## Two bugs, both mine, both from this session

**`subDiv()` derived the division as `simFps / slots`.** At 60Hz ×2 that is
120 sub-slots; switch to 8Hz and 120/8 = 15, which clamps to 8. Every division
silently promoted to ×8 on a rate change — the exact drift the comment above
it claimed to prevent. `PS.subDiv` is now stored and `simFps` derived from it.
`PS.simFps` also defaulted to a hardcoded 60, which at 8Hz opened the Piano at
×8; now 0, so it derives.

**A gate caught a claim I wrote backwards.** `check-alpha-play` asserted that
compositing never reaches the source exactly. In float that is false — it
rounds to 1.0. The true statement is the one that matters: 8-bit quantisation
IS why the threshold is one step and not zero, and it lands exactly in under
20 blits. The gate failed, the claim was wrong, and the claim was fixed rather
than the gate loosened.

---

## THE GENERATOR THAT ATE THE DOCUMENTATION

`node scripts/gen-knob-info.mjs` rebuilt `de_knob-info.js` from **2** knob
comments. The shipped file had **165**.

The generator reads inline comments in `gv_knobs.js`. `gv_knobs.js` carries
two. The other 163 descriptions live ONLY in the generated file. **The source
of truth and the generator's source are not the same thing**, and the file's
own header says never edit by hand — so the only surviving copy is the one it
tells you not to touch and offers to overwrite.

Restored from the upload; the two new entries added by hand, alphabetically.

This is the `gen-comment-split.mjs --write` incident again, different
generator, same shape: **run a generator across a whole surface and it
replaces accumulated prose with a fraction of itself.**

`ru_09` says run the sibling generator for one module, never the tree. That
rule is about generators generally, not about siblings. It has been widened.

**Owed ruling:** `gen-knob-info.mjs` must not be run until `gv_knobs.js`
actually carries the 163 missing comments, or it will do this to whoever runs
it next. The alternative — deleting the generator — is also on the table, and
`ru_03` says archive, never delete.

---

## Gates

`check-partial` (169) and `check-alpha-play` (27) are new. Both carry
CAN-FAIL sections and both end by naming what they do NOT prove.

`check-partial` reconstructs coverage by unioning the rects against the screen
and counting orphaned pixels — a different question in a different unit from
`regionGrid`, so it does not share the bug it checks (`ru_06`).
`check-alpha-play` verifies `framesToFull` by SIMULATING the blit and
counting, never by re-deriving the same logarithm the module uses.

| gate | result |
|---|---|
| `check-free-names-ast` | 453 files · 0 free · 0 parse |
| `check-boot-graph` | 6/6 |
| `check-bake` | 19 PASS · 0 FAIL |
| `check-partial` | 169 PASS · 0 FAIL |
| `check-alpha-play` | 27 PASS · 0 FAIL |

**3 consecutive clean runs each.**

---

## What this session did NOT do

Nothing here ran on the POCO. Every figure is Node or arithmetic: the region
tiling, the convergence table, the wrap widths, the chip sizes. **1.010
remains the only device artifact of era 2. 1.012 is not a second one.**

Low-Hz power saving is still an unverified hypothesis. Say "plausible."

---

## The dirty map — scoped, not started

The real feature in the request, and deliberately left for its own session.

**The source of truth already exists.** `co_dormancy.js` classifies bodies
cold and publishes `wakeTick`. A region whose bodies are all cold will not
change. Inventing a second movement tracker when a correct one exists is the
fault `in_hotkey-map.js` was written to kill.

**The starfield answers itself.** Static in world space, moving only with the
camera. It marks dirty on camera change and never per-frame — still camera,
costs nothing; moving camera, everything is dirty anyway. The right instinct,
but the reason is the camera, not the stars.

**The honest ceiling.** In a gravity sim with live bodies almost nothing is
ever clean. The dirty map pays where Dormancy already pays — a mostly-asleep
field — and pays nothing at 160 live planets. Worth having; not the
160-planet answer.

"One draw call for a segment that is animation-only" is the Bake Law applied
per region rather than per widget. That is the interesting part.
