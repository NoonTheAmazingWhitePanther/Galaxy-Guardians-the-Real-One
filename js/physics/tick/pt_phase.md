# pt_phase

## File

Every physics bracket opens and closes here, so the number of
`performance.now()` calls per frame is a property of this file rather than
something you have to count by reading the tick.

## Why that matters here specifically

On the POCO, `performance.now()` costs about 1.03µs against roughly 0.75µs of
actual segment work. A sampler placed per body or per particle costs more than
the thing it measures and reports brackets summing past 100% of their parent.

So the rule this file exists to enforce: **brackets are per phase per substep,
never per body and never per particle.** `lap()` is called from the conductor
between phases and from nowhere else.

## Cost

Eleven laps per tick. At `SUBSTEPS = 4` the substep-interior laps run four
times each, giving roughly 28 clock reads per frame, about 29µs, near 0.09% of
a 33ms budget.

That figure is arithmetic on an existing POCO measurement, not a new
measurement. It has not been checked on hardware.

## Accumulate, then record

`lap()` adds into a plain accumulator keyed by phase name. `phaseClose()`
writes all of them to `MsProbe` once at the end. This means a phase that runs
four times appears as one summed figure per frame rather than four partial
records, which is what the old inline `_msGrav += ...` pattern did by hand.

## Off is genuinely off

`phaseOpen()` returns false and every subsequent `lap()` returns on a single
boolean read when the probe is disabled or the tick is a ghost run. No clock is
touched, no object is allocated.
