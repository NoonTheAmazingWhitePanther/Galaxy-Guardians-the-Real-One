# ai_world

## File

Console verbs that read the simulation and the frame: `bands`, `rates`,
`residue`, and the world-state reports.

## cmd-bands

`bands` takes an optional `raw` argument routing to the ring walk. Without it,
the headline is the **ring mean**, not the EMA.

## bands-source

The headline is the ring mean. The EMA line stays underneath so that every figure
quoted from this verb before 1.022 remains locatable — deleting it would make the
old readings incomparable with nothing on the page to say why.

## bandsraw

The discriminator.

Per frame the band identity is exact and `t` cancels out of it, so this run
separates two faults that look identical in the EMA report:

- **identity HOLDS** — the timestamps are sound and the fault is in the four
  separately-maintained means. Fix the bookkeeping.
- **identity FAILS** — a timestamp is wrong. `gap = t - _lastExit` is the only
  line mixing the rAF stamp with `performance.now()`, and `W.VSYNC-NEGATIVE`
  records it going negative.

It does not rule which. It names which half to open.

**The test is the mean, not the row.** A first draft judged this on median
|resid| per row. A synthetic *clean* stream reads median 0.39ms with 13 rows over
1ms while the mean sits at zero — that verdict would have called a healthy probe
broken. Caught by the gate before it shipped.

Measured on the POCO: mean resid **0.09ms** against ±1.00. The timestamps were
sound; the EMA was the fault.

## beatfit

What beat are these periods multiples of?

`ScreenGov` infers Hz from frame deltas and 1.021 records that it can be wrong in
exactly the situation a benchmark creates. This asks the periods directly.

**The degeneracy is the whole difficulty.** Any beat divides everything a larger
beat divides — 8.33ms fits every multiple of 16.67ms and more — so best-fit alone
always elects the fastest candidate and is worthless. The rule is **the largest
beat that still fits**: among candidates whose outliers stay under the allowance,
take the lowest Hz. 90Hz and 60Hz both fit 33.3ms; only 60Hz fits 16.6ms and
50.0ms, and largest-beat is what lets that decide.

It is not a ruling on the panel. It reports what the deltas are consistent with,
prints every candidate's fit so a near-tie is visible, and says `UNQUANTISED`
rather than guessing when nothing fits.

Gated against known-truth streams: true 60Hz elects 60, true 90Hz elects 90, true
120Hz elects 120, pure noise elects nothing. A stream containing **only** 33.3ms
elects 30Hz — correct, and the point: it cannot distinguish 90-tripled from
30-single, and does not pretend to.

## cmd-rates

The rate sweep. Drives `screenTargetFps` across every rate we care about and
asks, for each one, what the glass actually delivered.

**What it cannot see, stated first.** Every period comes from the rAF timestamp,
so it can only see what the compositor handed us. If the OS or the vendor caps
the panel below its rated speed, that cap is upstream of every clock we own and
this sweep can neither detect, prove nor rule it out. It measures **reach**, not
capability.

**Silent until the end.** Measured at 1.022: rendering one console report costs
~160ms in the frame that draws it, 35% of all our JS in a 120-frame window. A
sweep that printed per rate would measure its own printing at every rung. ru_01.

**The panel is detected once, not per rung.** Driven at 5fps the periods are
~200ms, which is 6 × 33.33 as truly as it is 18 × 11.11, so a per-rung beat fit
would elect a different panel at every rung and no row would be comparable. Leg 0
runs unclamped, fixes the beat, and every later rung is expressed in multiples
of that.

It writes the knob through `setMachine` because a sweep is a machine write and
must not land in the undo stack. `ScreenGov` is frozen for the whole run: it
infers Hz from frame deltas and this drives frame deltas, which is the exact
feedback loop of the 1.021 oscillation bug.

## evenrates

A rate divides a panel evenly **iff** `panel / rate` is a whole number.

    60Hz    5 6 10 12 15 20 30 60
    90Hz    5 6 9 10 15 18 30 45 90
    120Hz   5 6 8 10 12 15 20 24 30 40 60 120

Everything else must alternate long and short frames — it averages to the right
number, graphs perfectly clean, and stutters on the thumb.

**Common to all three: 5, 6, 10, 15, 30.** Those are the rates that need no
ruling about which panel the person holding the phone happens to own. It is the
reason 60fps on 90Hz glass was never a target: 90/60 is 1.5.
