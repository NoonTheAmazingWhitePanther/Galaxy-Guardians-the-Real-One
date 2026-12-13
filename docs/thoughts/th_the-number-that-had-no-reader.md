# The number that had no reader

*2026-08-11 · 1.011 · T.15*

Six defects fell over this session. Every one of them was already in the code,
some for months. None of them was found by reading the code. They were found by
adding one counter and then following what stopped making sense.

That is worth stating precisely, because the obvious reading is wrong. The
counter did not fix anything. `FpsCounter.paint()` is two lines and it changes
no behaviour at all. What it changed is that a quantity which had never had a
reader acquired one — and the moment it did, four other quantities in the same
file became visibly false.

## The shape of the fault

`realFps` incremented once per `requestAnimationFrame` callback. That is a
correct measurement of something. It is a correct measurement of **vsync
availability** — how often the browser offered the engine a turn. It was named
as though it measured how often the engine took one.

Nothing downstream could tell. `virtualFps` extrapolated from it. The Piano
printed `Presented` as arithmetic off the mask. The panel showed `real`. Four
readouts, one source, and the source was answering a question nobody had asked.

The engine was not lying about the frame rate. It had never computed the frame
rate. There is a difference, and the difference is invisible from inside.

## Why it survived

Because it was *true enough for the configuration that existed*. While the
present rate could not actually fall below the panel rate — and it could not,
because the `pulseHz` ladder had no rung below 60 — callbacks and paints were
the same event. Two names for one thing. The name that was wrong was wrong
about a case that could not occur.

Then stage 2 made the case occur, and the wrongness arrived in the same commit
as the capability. Not caused by it. *Uncovered* by it.

This is the pattern worth keeping: **a latent fault is a fault whose
precondition has not shipped yet.** It is not dormant, it is not harmless, it
is not "working". It is waiting. And it will surface attached to whatever
feature happens to supply its precondition, which is why it will look like that
feature broke it.

## The half-vsync tolerance is the cleanest case

`floor((t − t0) / interval)` had been in `beginFrame` since the pulse was
written. With the beat grid and the vsync grid at the same frequency, a beat
landing a microsecond late reads as the next beat and gets skipped. Under
realistic callback jitter that is **26% of beats** — a 60Hz target delivering
44fps.

That was true yesterday. It was true last month. Every "60fps" reading this
project has ever taken at the top rung was arithmetic over a counter that could
not see the loss, and the loss was a quarter of the frames.

Nobody was careless. The number simply had no second opinion.

## What I got wrong, twice, in the same hour

Measuring the reallocation storm, I modelled the old code as *"reallocate when
the sprite size changes"* and reported that hysteresis saved 17% of allocations
for 2.6× the memory — a bad trade, nearly shipped as a reason not to bother.

The old code assigned `.width` in the else branch, with the same value. Setting
`.width` resets and reallocates the backing store whether or not it changed.
The real figure was **14,080 allocations and 3,260MB in one pinch**, not 2,336.
I was off by 9×, in the direction that would have killed the fix.

And earlier the same session I quoted DotAtlas at 160MB for 160 planets. That
was the clamp ceiling multiplied out. The real figure at the default camera is
**1.0MB**. I said it before computing it.

Both errors have the same shape as the one the session was about: a number
produced by reasoning, stated with the confidence of a number produced by
measurement. The engine had `realFps`. I had arithmetic. Neither had a reader
that could disagree.

## The rule I would take from this

**A quantity with exactly one reader is unverified, whatever it says.** Two
readers that must agree is the cheapest audit there is, and it is why
`Presented` and `Expected` now print side by side in the Piano rather than one
replacing the other. The prediction was not deleted when the measurement
arrived. It was put next to it, where it can be seen to be wrong.

The gate written this session works the same way, and had to: `AtlasLedger`
sums what it is told, and `check-atlas-census` asks who is not telling it. A
ledger cannot audit its own silence. It reported eight surfaces and looked
healthy; there are twenty-six, and the total looked *best* while the largest
claim was missing.

That is not a coincidence of this one system. **An incomplete measurement
does not read as uncertain. It reads as good news.**
