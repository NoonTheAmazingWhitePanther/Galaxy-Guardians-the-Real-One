# pi_physics.js — the Physics Piano

The sim clock, kept apart from the draw clock.

## file
**It does not measure intervals.** The physics drain is a `while` loop: N steps
run inside one rAF callback and share one timestamp. Step-to-step intervals
would be zeros, and zeros are dropped as never-real. The unit is steps per
frame; the rate is derived over the window.

**Two counters, because a step is not a computation.** The drain has three
branches — `runPreCalc()`, `FutureCache.playNext()` and `physicsTick()`. Only
the last computes anything now. One counter would report a sim holding 60Hz
while the cache replayed and the solver sat idle.

**Every frame is recorded, including the ones that did not step.** The counters
in `mn_loop` were hoisted to frame scope for this. An instrument fed from inside
`if (PhysicsGov.shouldTick())` sees only frames that stepped and reports a
perfect rate across a paused sim — W.3.

## ring
120 frames.

## frame
`frame(t, steps, live, cache)` — called once per callback from `mn_loop.js`,
unconditional, outside every physics guard. One modulo, four stores, two adds.
No `performance.now()`; the rAF `t` is already in hand.

## rates
`rates()` → `{ frames, elapsed, steps, live, cache, coastPct, stepHz, liveHz, perFrame }`
or `null` under four frames.

**N samples span N−1 intervals.** Summing all n step counts over the elapsed
time between first and last timestamp divides by one interval too few — 0.8%
overstatement at 120, **33% at the 4-frame floor**, which is exactly where a
reading is taken after something changes. The oldest sample's timestamp opens
the window; its step count belongs to the interval before it and is dropped.
Caught in the offline harness, never on glass.

## held
Buckets steps-per-frame directly. One bucket is a step count held; two is the
accumulator alternating.

## reset
Clears rings and totals.
