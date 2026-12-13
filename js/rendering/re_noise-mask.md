# re_noise-mask.js — the baked screen mask

*Sibling under ru_09. The code says what; this says why.*

## #file — what it is

Sixty baked screen-space frames of one-bit cells. **White draws, black rests.**
A black cell is not touched and keeps the pixels it already holds. The mask
answers `rects(w, h)` — the exact contract `Partial` already answers — so the
four consumers in `re_renderer` cannot tell which producer replied.

## AO.1 was already built and nobody had noticed

The plan called for an offscreen surface as step one and named it the gamble:
*what does one extra full-frame blit cost.* It costs nothing new. The Accumulator
**is** that surface and always has been — `re_renderer` draws every pass into
`Accumulator.stageCtx` and presents through `Accumulator.flip()`. Scene drawing
has never gone straight to the screen.

The entry price of the whole design is already inside the **3.87 ms measured at
idle on the POCO, 2026-08-21**. There was nothing to gamble on.

## #source — two producers, and the exclusivity is spelled once

`_regions` now has two possible producers. ru_08 permits that only while exactly
one can answer on a frame.

`RegionSource.pick()` is called **once** and held in `_source`. Put the branch in
`re_renderer` instead and it appears three times — at `rects`, at `headTurn`, at
`advance` — and the three can disagree. A frame that clips the mask's rects,
turns Partial's head and advances Partial's beat is **green in every gate** and
paints a picture nobody designed.

## #tick — the knob cannot be a getter

Partial reads `partialRegions` in a getter and is right the instant the knob
moves, because a region grid is arithmetic. This mask is a **file**.

A getter cannot fetch, and anything reachable from `DrawAll` would put network IO
inside the frame it masks. That is ru_01 in its least visible form: the cost
would land in `render.drawAll` and read as *the mask is expensive* rather than
*the loader is in the wrong place*.

So `noiseMaskTick()` runs in `frame.governors`, compares three numbers, and at
most starts a load. It never waits. **Until the bytes arrive the mask stays off
and Partial keeps answering** — which is exactly what the engine did before this
file existed. A knob at 128 mid-load is not an error; it is the previous frame,
correctly.

One load in flight, last request wins. Dragging a slider across four values
starts four fetches whose completion order is not the order they were asked in,
and without the token the mask settles on whichever landed last.

## #runs — built at load, never in a frame

The bits ship; the run list does not. It is ~12× the bits and rebuilds in one
linear pass, on a screen already covered by the veil.

## #rects — the cost model, and how it was wrong

The bake table ranked the sets by **one drawImage per run**: 895 runs meant 895
calls. That is the cost of a cell-addressed AnimOps design. It is **not** what
this seam does. `re_renderer` builds one path from every rect and clips once —
subpaths union under the nonzero rule.

**895 rects cost one clip and 895 cheap `rect()` calls, not 895 draws.** The real
cost moves into the rasterizer's coverage computation, which is precisely where
Node can predict nothing. Every figure in the bake table is an upper bound on a
different design.

### RULING OWED — ceil or floor

Far edges are rounded outward, after Partial's convention. But **floor tiles a
row exactly** (at grid 256, sum 720 = nominal), so `ceil` is not preventing a gap
— it is creating a **33% overlap**. The 114.4% coverage in the harness figures is
the rounding, not the mask.

`ceil` is kept because Partial's seam was real and dpr scaling is not modelled in
Node. This is a device question and it is owed, not settled.

## #ageofrun — why age is per rect

The Accumulator fades each rect by its age. Under a random mask the ages inside
one frame are wildly unequal — a cell repainted last frame beside one starved for
five. One age for the whole set fades them identically and the starved cell shows
as a bright square. Nothing throws; every rect still paints.

## #headturn — the buffer turns on the bake's own gap

The head may only rotate once the screen has been covered, or a region reads a
buffer it was never drawn on and the feedback chain returns background.

**A random mask never completes a cycle** — at fill 95 the worst cell waits five
frames, at fill 10 it waits fifty-nine — so completion cannot be the trigger. The
bake's measured `worstGapFrames` is, read from the sidecar.

`_worstGap` unset does not throw. It fell back to 60 in the first draft, so the
buffer would rotate once a second instead of once a cycle, every gate green.
Caught by the Node harness, not by reading the code.

## #load — the sidecar is not optional

`.json` carries `worstGapFrames` and is checked against the requested grid and
fill. A `.bin` whose length disagrees with the grid throws by name rather than
producing a mask that is silently the wrong shape.

## The fill curve, which is the surprising part

Runs per row at fill p are `p + (N-1)·p(1-p)`, and **p(1-p) peaks at exactly
0.5**. So 50% fill is the *worst* choice, not the neutral one. Every fill above
it costs fewer rects, covers more screen and holds staleness shorter — three axes
moving together.

    nm_64   fill 50%  1,042 rects · 50% cover · 283 ms worst gap
    nm_64   fill 95%    252 rects · 95% cover ·  83 ms worst gap

Focus is not a gradient of detail, it is a gradient of **presence**: full fill in
the middle, the outer ring skipped entirely. A sparse edge is not a cheap edge —
scattered cells each start a run, so a gradient passing through 50% puts part of
the screen on the peak of the cost curve. The first focus bake was worse than
uniform on both axes for exactly that reason.

## What is deliberately not here

No compaction, no delay buffer, no AnimOps present path. Compaction costs one
call per run to pack and one to scatter — double — to save memory that already
fits: 56.8 MB of sim-resolution buffer under a 96 MB ceiling. It spends the
scarce resource to buy the abundant one, and only pays in the sparse regime,
which is why fill 10 is baked.

## Standing

**Every figure above is Node or arithmetic. Nothing here has run on the POCO.**
`noiseMaskN` defaults to 0 and the gate fails if that ever moves.
