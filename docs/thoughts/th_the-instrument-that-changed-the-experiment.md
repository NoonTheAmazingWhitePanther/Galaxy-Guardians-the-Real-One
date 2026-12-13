# The Instrument That Changed the Experiment

*2026-08-10. The fifth time a green gate described a build that does not ship.*

---

## One line

    if (_probe) SunGravMap.update();

That was the only call to `SunGravMap.update()` in the entire repository.

`_probe` is `MsProbe.enabled && !GravityField.ghostMode`. So the sun gravity map
— the thing every particle samples on every substep — was built only while the
measurement layer was switched on.

With MsProbe off, which is normal play, `SunGravMap.ready` stayed false,
`sampleInto` declined every call, and every particle fell to the exact-maths
branch. Turn the probe on and the map builds, `sampleInto` starts succeeding, and
the same particles take an entirely different path through `applyGravity`.

The instrument did not observe the experiment. It **was** part of it.

---

## Why nothing caught it

Every existing rule was satisfied.

The knob was declared. The gate did not share the bug. The code parsed, the
graph loaded, the free-name checker was clean, the boot tokens were in budget.
`applyGravity` counted its own paths honestly, and the counters were reported.

The counters were even *correct*. `gravSunMap` and `gravSunExact` were being
tallied faithfully the whole time. Anyone reading them while the probe was on
would have seen the map path dominating and concluded the optimisation was
working. It was working — in the only configuration where anyone ever looked.

There is no assertion you can write inside the measured build that catches this,
because inside the measured build nothing is wrong.

---

## How it was actually found

Not by a gate. By reading the file in order to split it, and noticing that a
line sat above the first timestamp.

The design question was mundane: which phases deserve their own bracket. To
answer it I had to trace where `_t0` moved, which meant reading the prologue,
which is where the probe guard was sitting on a line that had nothing to do with
probing.

That is worth naming. **The split was not the point; the split was the pretext.**
Six hundred and seventy-two lines had been read many times before without this
surfacing, because reading for comprehension and reading for decomposition are
different activities. Decomposition forces you to ask what each line *belongs
to*, and a line that belongs to nothing answers loudly.

---

## The proof

The claim "I fixed it" is worth nothing on its own. What was needed was a
statement that could be false.

Run the archived tick and the split tick against identical worlds. Digest every
particle position, velocity, heat and death flag, every spring break, every body
centre and plane. Then compare across the probe setting.

    probe ON,  old vs new                 identical at 1, 40, 120 ticks
    old probe ON  vs  new probe OFF       identical at 1, 40 ticks

The first row says the split changed nothing. The second row says what the fix
*is*, in one sentence that could have come out false: **the new code with the
probe off is bit-identical to the old code with the probe on.**

Normal play now does what the measured build always did.

A first attempt at this produced a divergence at ten ticks and I nearly reported
it as a real difference. It was the harness: both modules shared `SunGravMap`,
`Dormancy` and `QueOps` as live singletons, so whichever ran second inherited a
partly-built map and stale dormancy state from the first. Moving each run into
its own process removed it.

The lesson there is smaller but not nothing. **A comparison harness that shares
state with what it compares is measuring itself.** It is the same failure as the
probe guard, one level up.

---

## What the rule has to say

`ru_01` already carried *the check must not share the bug*. That covers a gate
that asserts the thing it is testing.

This is the mirror of it, and it needed its own line:

> **The instrument must not change the experiment.** If a path only runs while
> the probe is on, every figure ever taken from it describes a build that does
> not ship. Grep each probe guard for work that is not itself measurement.

The operational half of that is the last sentence. `if (_probe)` is a correct and
common pattern — the mistake is not the guard, it is what got swept inside it.
`SunGravMap.update()` was almost certainly placed there during a session about
measurement, when the map was the thing being looked at, and it simply never
came back out.

Probe guards should contain timestamps, records and counters. Anything else
inside one is a question.

---

## The wider shape

Four previous entries in this rule: a knob that swallowed writes, controllers
with no reader, exports nobody could retrieve, a version reset that inverted
time. Now a map that only existed under observation.

The common structure is not carelessness. Every one of these was written by
someone who understood the system. The common structure is that **the failure
mode of a well-built system is silence.** Nothing throws when a door is locked.
Nothing throws when a map is never built. The code does something reasonable
instead — falls back to exact maths, returns a default, writes to nowhere — and
reasonable is indistinguishable from correct until you ask a question that only
has a different answer in one of the two cases.

Which is the whole argument for gates that can fail, and for reading code in a
mode that forces every line to justify where it lives.

---

## What is still unproven

All of it, in the sense that matters.

Era 2 has not touched hardware across nine artifacts. Every number in this
session came from Node or from arithmetic on an earlier POCO reading. The map
path is now live in normal play; whether it is *faster* in normal play on the
POCO is unmeasured and unclaimed.

One run is not a result. The equivalence above ran once per tick count.
