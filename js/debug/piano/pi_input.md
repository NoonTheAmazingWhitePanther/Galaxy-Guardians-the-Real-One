# pi_input.js — the Input Piano

The pointer clock. The only clock in this app we do not schedule.

## file
Interval-shaped, unlike the Physics Piano — pointer events each carry their own
timestamp and arrive one at a time, so `beatFit` applies directly.

**Two counters, because `InputGov` throttles silently.** `gv_input.js` runs
Bresenham per event: at `inputFrameSkip 20` of `BASE 60` it drops one event in
three before any handler sees it. A counter after that guard reports a healthy
pointer rate while a third of the drag never reached the app.

`e.timeStamp`, not `performance.now()` — already on the event, it is creation
time rather than handler time, and it costs nothing against a budget that may
be 4ms.

**What this does not measure:** the hardware sampling rate. Nothing in this repo
calls `getCoalescedEvents()`, so every figure is post-coalesce. Do not quote a
number from this Piano as a touch sampling rate.

## ring
120 intervals.

## delivered
`delivered(t)` — first statement in the `pointermove` handler, before every
guard and every early return.

## used
`used()` — marks the slot `delivered()` just wrote, after `InputGov` passes.
Synchronous within one handler invocation, so "the last slot" is never
ambiguous.

## down
`down()` — segments drags, from `pointerdown`.

## rates
`rates()` → delivered/processed Hz, `dropPct`, gap min/median/max. Each slot
holds a gap, so intervals and samples are the same count — no off-by-one to
correct, unlike the Physics Piano.

## held
Buckets on the millisecond. There is no panel here to be a multiple of; that is
the point of the reading.

## beat
`beat(inferredHz)` → `beatFit` over the gaps. **If the pointer quantises onto
the panel beat, input is riding the frame clock.** That is the coupling
detector.

## reset
`_lastT` is not cleared — clearing it drops the first interval after every
reset.
