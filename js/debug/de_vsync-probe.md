# de_vsync-probe

## File

The frame-band probe. Samples four intervals per frame from the rAF timestamp
and `performance.now()`, keeps each in a 120-entry ring and an exponential mean,
and reports the split through `bands()`.

At 1.022 it grew two read-only doors, `rings()` and `ringMeans()`, because the
exponential means were found to disagree with themselves on the POCO.

## rings

The EMA is not the evidence.

Per frame the band identity is exact, and it needs no assumption about clocks:

    gap(N) + lag(N) + js(N)
      = [t(N) - exit(N-1)] + [entry(N) - t(N)] + [exit(N) - entry(N)]
      = exit(N) - exit(N-1)

`t` cancels. EMA is linear, so the sum of the three means **must** equal the mean
frame interval, which is what `periodMs` is. On the POCO at 1.021 those three
summed to **139.4%** of the period, and half an hour later to **102.9%** — same
code, same device, same empty stage.

Only a per-frame walk names which of the four is wrong, so `rings()` returns the
raw aligned rows and lets the caller decide.

**Read-only, and one synchronous pass.** Nothing here writes probe state and no
frame can interleave with a synchronous loop, so the snapshot is atomic and ru_01
holds: reading the rings cannot change the numbers in them.

**Alignment.** `beginFrame` writes lag/gap/period at `_i` then advances;
`endFrame` writes js at `_i-1`, the slot just filled. Same index, same frame.
`_i` is the next write slot, so walking from `_i` is oldest-first.

**Unfilled slots are marked, not dropped.** The ring starts zeroed and the
`_frames > 0` guard skips the first `beginFrame`, so `endFrame` on frame 1 writes
a js into a slot whose lag/gap/period are still zero. A row with all three at
exactly 0 has never been written. Counting it as a residual would invent a fault.

## ringmeans

The unweighted mean, which is the one that telescopes.

Per frame `sum - period` is that frame's jitter delta — `period` is measured
t-to-t while the sum tiles exit-to-exit, so **a per-row residual of zero is not
expected**. Across a flat window those deltas cancel to
`(exit_last - exit_first) - (t_last - t_first)` over N, which is ~0 for any
bounded jitter.

Under exponential weighting they do **not** cancel: a stall near the read moment
stays weighted while its partner has already decayed. That is the whole fault.

The EMA is also biased **low** on a skewed distribution — 23.93ms against a true
29.45ms on the POCO, about 20%. Every frame figure ever quoted from `bands`
before 1.022 carries that bias.

The EMA fields are **not removed**. `verdict`, `ai_stats` and `ec_report` read
them, and changing all of that while measuring is the fault ru_01 names. This is
the honest number sitting beside the old one, not in place of it.

## drawring

The callback clock is not the draw clock, and the rate sweep read the wrong one.

`requestAnimationFrame` in `mn_loop` is unconditional. `screenTargetFps` reaches
`RenderPulse.setSlots(ScreenGov.effectiveHz)` and gates `shouldDraw()` — so the
knob throttles **drawing** and never the callback. Every period in the four rings
above is callback-to-callback, a clock the knob was never going to move.

Measured at 1.022: a 5Hz request reported **86.4fps**. That is not a failure to
throttle. It is the loop free-running at panel rate while drawing at 5.

`drew(t)` is called from the draw branch **unconditionally**, not behind a probe
flag. A counter that only exists when an instrument is enabled is the
`SunGravMap` fault and ru_01's origin: it would change which code path runs. One
compare and two stores, using the rAF timestamp already in hand rather than a
fresh `performance.now()`.

`_lastDraw` is not cleared by `reset()`. Clearing it would drop the first
interval after every reset, and at 5Hz that is a fifth of a short window.
