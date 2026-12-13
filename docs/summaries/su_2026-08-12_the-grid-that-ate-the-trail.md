# su_2026-08-12 — the grid that ate the trail

**1.013 → 1.014.** Partial refresh became a real mechanism: the accumulate pass
came inside the clip, the region ceiling went to 256, the body loop learned to
skip, the trail learned how old it was, and a fill rate arrived to buy the
staleness back.

**Every figure below is Node or arithmetic. The POCO has not voted on any of
it.** Six changes are stacked unmeasured.

---

## What was asked, and in what order

The session opened with a question, not a task: does dividing the Piano's frame
boxes actually divide the blit, and does it blit partial segments. The answer
was yes on both, with three limits — and naming the limits set the whole agenda.

1. **The accumulate was outside the clip.** `beginFrame` ran before the region
   clip was established, so every presented frame still paid a full-screen
   background fill plus a full-screen trail composite at device density. No
   region count could pay for itself. Fixed first, because until it was, none
   of the rest could matter.
2. **Regions were capped at 16 by the Piano, not the renderer.** `setSubDiv`
   wrote `partialRegions`, so the spatial cut and the temporal division were
   one number. Split.
3. **The clip stopped the rasterizer, not the loop.** Every body was still
   visited and hull-built for pixels the canvas then discarded.
4. **The trail had to follow the grid.**
5. **The order the grid is walked became a choice.**
6. **Fill rate: how many regions a beat repaints.**

## The mistake worth recording

Step 1 was correct and it deleted trails.

Once `beginFrame` is clipped, a buffer only ever holds fresh pixels in the
regions it was the stage for. FEEDBACK alternates two buffers every beat, so
region *i* on the stage read region *i* on the other buffer — which had never
been the stage for region *i*, and was still background. The feedback chain
read black.

The note written at the end of step 1 said trails would "read longer." That was
wrong in direction, and it would have shipped to the device.

**The fix is two rules.** The head holds for a whole picture, so a region's
previous frame is its own last presentation. And the decay is raised to the
region's AGE in beats, which is exact: `pow(d,1)` applied N times and
`pow(d,N)` applied once are the same number. Trail length in wall time is now
invariant to how finely the screen is cut.

## The law that fell out of it

Correcting the decay for age exposed a boundary nobody chose:

> A trail whose declared life is `effDepth` beats is ALREADY DEAD when its
> region returns after `beatsPerPicture` beats, if that exceeds `effDepth`.

`effDepth = trailDepth x (1 - fadeAlpha) x 2`. At the defaults (8, 0.55) that
is 7.2, so a 4-region grid carries a trail at alpha 0.114 and an 8-region grid
does not at 0.013. And **the knob does not reach**: `setTrailDepth` clamps to
16, so `effDepth` cannot exceed 30.72 even with fade at its floor.

**No legal `trailDepth` carries a trail across a 64-region grid.** That is a
ceiling, not a tuning problem. RULING OWED.

Fill rate softens it — `beatsPerPicture` is `ceil(N / fill)`, not `N` — so a
64-region grid at fill 8 needs only 8 beats and keeps its trail. The two
controls are coupled and the coupling is arithmetic, not policy.

## What each step actually did

**Accumulate clipped** (`re_accumulator`, `re_renderer`). One rect decided once
before any pass, in device pixels, under identity — the composite loop rewrites
the transform per layer, and a clip set in CSS space would be dragged with it
and stop matching the rect the blit uses.

**Regions decoupled** (`fp_temporal`, `re_partial`, `gv_knobs`). `MAX_REGIONS`
16 → 256. The Piano stopped writing `partialRegions` and started reading it.
The identity "the box is the frame and the frame is the screen" was good and it
capped the engine at 8: the pattern array is `slots x div`, so 60 keys at div
64 is 3,840 sub-slots and the board draws every painted one. The instrument
would have cost more than the saving (`ru_01`).

**The cull** (`re_cull`, new). Screen box per body, tested against the beat's
rects. `RADIUS_SPAN` 2 derived from the billboard bake span; `SCREEN_MARGIN_PX`
40 for the output-space effects world units cannot describe. One-sided by
design: over-inclusion is free, under-inclusion is a hole on screen for a
second.

**Orders** (`re_partial`, `fp_actions`, `fp_board`). `+1` and `NOISE` as chips
on the division strip. `+1` covers in exactly `beatsPerPicture` beats. NOISE
covers in *expected* N x H(N) — at 64 regions ~276 against 64 — and is
unbounded in any single run. Both statements are in the knob comment.

ON DEMAND was asked for and is **not built**. No chip, because a chip that
lights for a mode the renderer cannot enter is worse than no chip: the finger
reports it works, and then the Manual documents it.

**The age ledger.** NOISE broke the assumption `+1` allowed. `_last[]` plus
`ageOf(i)`, read and never derived. This is also most of what ON DEMAND needs.

**Fill rate** (`re_partial`, `re_accumulator`, `fp_*`). A slider, 1 to half the
region count. `Partial.rect()` became `Partial.rects()` — a list, each rect
carrying its own age and index, one producer feeding four readers.

## Two things that changed shape

**The accumulator paints per region.** `_paintRegion` split out of
`beginFrame`, because the trail alpha is per region: under NOISE a rect
repainted last beat sits beside one starved for 200, and one shared alpha would
fade them identically.

**The blit is now K draw calls.** This is the first place the region count
reaches the per-frame call count. At fill 1 it is the single `drawImage` it
always was; at fill 32 it is 32. The overhead worry raised early in the session
and then withdrawn as wrong under round-robin is real again, and real exactly
here.

## Gates

**14 gates, five consecutive clean runs at close.**

| gate | result |
|---|---|
| `check-partial` | 2389 PASS / 0 FAIL |
| `check-the-check` | 543 PASS / 0 FAIL |
| `check-trail-region` (new) | 28 PASS / 0 FAIL |
| `check-cull` (new) | 16 PASS / 0 FAIL |
| `check-accum-clip` (new) | 15 PASS / 0 FAIL |
| `check-bake` | 19 PASS / 0 FAIL |
| `check-free-names-ast` | 0 free names |
| `check-boot-graph` | 6/6 |

Every new mechanism was mutation-tested, not merely run:

- clip removed → 7 FAIL
- cull span 1 / margin 0 → 2 FAIL, 372 escapes
- head alternating per beat → 10 FAIL
- age forced to 1 → 2 FAIL
- fill cap N instead of N/2 → 4 FAIL
- unstable region set → 1 FAIL
- head turned by regions instead of pictures → 8 FAIL

**Three gate bugs of my own, caught before delivery.** An age claim that
asserted the wrong property while the code was right. A CAN-FAIL that counted
totals under NOISE and got exactly the expected number — right by expectation,
which is precisely how that bug would survive a gate. And a head-turn claim
that could not fail at fill 1, because `_beat % beatsPerPicture` and
`_beat % regions` are the same expression there.

The first version of `check-trail-region` **passed while proving nothing** — it
asserted over zero composites at N=8, because the trail was already dead. The
gate now refuses that explicitly: *"there ARE composites to judge (6) — not an
empty-set pass."*

## Findings

- **`gen-knob-info.mjs` destroys its own output.** On the pristine upload,
  untouched: 184 lines in, *"wrote 4 knob descriptions"*, 24 lines out. 163
  descriptions gone. It matches comments in one position and almost no knob in
  `gv_knobs.js` has one. **The file marked "never edit by hand" is currently
  only safe to edit by hand.** Not fixed — RULING OWED.
- **`check-auto-m1` is flaky**, roughly 1 run in 20, on the pristine upload
  too. Its clean-run count is a coin.
- `re_partial.md` and `re_cull.md` were absent and are **written this session**
  (`ru_09` discharged).

## What is UNKNOWN

Everything about cost.

- Does `render.accumulate` fall with regions > 1
- What a skipped body visit saves — a hull build and a particle walk, untimed
- Whether K small blits beat one large one on a WebView without GPU raster
- Whether any of this reaches the battery

`de_vsync-probe` splits the callback into lag / js / gap and names the owner.
If **js** dominates, the cull is the lever. If **gap** dominates, the frame is
fill- or compositor-bound and the cull is wasted silicon. That probe should run
before anything else is built on top of this.
