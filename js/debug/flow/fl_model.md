# fl_model — THE GRAPH, AS DATA

## file
The frame expressed as boxes and routes. Boxes come from `MsProbe.ANCHOR`, routes
from `ORDER` and `NEST`, numbers from `MsProbe.stats`. **Nothing here records
anything.** That is the entire licence for this module's existence: `ru_01` says
the instrument must not change the experiment, and a graph needing its own
recording would have been a second instrument measuring the first.

One import — `MsProbe`, read-only. Never `enabled`, never `reset`, never
`record`. If this file ever needs the probe's write side, it has stopped being a
reading and must be argued from `ru_01` again before it ships.

## order
Thirty-five steps, hand-read out of `mn_loop.js` and `mn_step.js`, held by
`scripts/check-flow-graph.mjs`.

Hand table rather than a runtime parse because **THE ANCHOR is already a hand
table gated by `check-anchors.mjs`** and that precedent is the argument: a table
a gate watches is a claim that can fail loudly. A derived table cannot drift —
and cannot be caught being wrong, because it would agree with the loop even when
the loop is wrong. **R.7 is open on this.**

### gated
The gate told this table what belongs in it. It was written marking only
`Gate.pass` steps conditional. `check-flow-graph` read the loop's brace structure
and reported eleven more: the whole draw block sits behind
`if (_drawNow && GuiGovernor.shouldRenderCanvas())`, so **every render step is
conditional.** On a skipped frame the frame does not go there at all.

That is not a detail. It means the render lane's per-frame cost is its average
times its frequency, and a graph assuming one draw per frame would have
overstated render on exactly the low-rate runs this project cares about most.

## catchup
`physics.snapshot`, `physics.tick` and `physics.noonTitan` are probed in
`mn_step.js`, which `mn_loop` calls. They are in the loop's frame without being
in the loop's file. **A soft-body engine's frame graph without physics in it is a
graph of the wrong program**, so the gate follows `physicsTick(` across the file
boundary rather than reading one file and calling it the frame.

## perframe
`REF_STEP` is `frame.resScale` — first probed call in the loop, unconditional, so
its `calls` counter *is* the frame counter.

**This is the one piece of arithmetic here that could have lied quietly.**
`MsProbe.stats().avg` is per **call**. `physics.tick` runs several times in one
frame during catch-up. Summing `avg` across steps would have reported a frame far
cheaper than it is and drawn physics as a small box while it was the largest cost
on the device. Confidently, plausibly wrong — worse than no graph, because a
wrong number gets acted on.

`rate = calls / frames`. Above 1 for the catch-up run. **Below 1 for a gated step
that ran on some frames and not others** — which is right, not a rounding error:
a step running a third of the time costs a third of its average per frame.

## children
Containment, not sequence. `render.accumulate` nests inside `render.drawAll` and
its milliseconds are **already counted inside its parent's**. The one arithmetic
trap in the whole graph: sum every label and the total exceeds the frame, then
chase a bottleneck counted twice.

Children draw *inside* the parent box and never enter the lane total. `snapshot`
sums `ORDER` only — top-level steps, each measured once by the loop.

## present
Three states, and the distinction is the honesty of the page:

| | meaning | drawn as |
|---|---|---|
| `present` | a sample exists this window | solid, filled by share |
| `absent` | gated, no sample — the route bypassed it | hollow, dashed route through |
| `silent` | **un**gated, no sample — a fault | hollow, marked `?` |

**Free and absent are the two facts a bottleneck hunt must never confuse.** A
gated step drawn as a `0.00 ms` box says *free* when the truth is *skipped*.
`check-flow-graph` asserts the painter branches on this in stroke, fill and
label — three sites, because a claim any one of three can satisfy is a claim
about none of them.

## stall
Deliberately narrow. It does not say "the panels are slow". It says: measured
work is *N* ms against a budget of *B*, and the largest box is *L* at *M* ms.
Three facts and an arithmetic, each falsifiable against the Piano.

**It refuses to name a stall while the frame fits.** A worst box inside budget is
not a bottleneck; it is the biggest thing in a frame that finished on time.
Naming it anyway teaches the user to optimise noise.

`need` is what must come off the box for the frame to **fit** — not to be fast. A
target that can be hit.

## thin
A snapshot where most boxes are thin is not a result; the window has not filled.
Stated on the face rather than drawn as confident numbers over an empty ring. One
run is not a result, and neither is one twentieth of a window.

## budget
Never computed here. `ResolutionGov.budgetMs` is the sole producer (`ru_08`) and
already learned the hard part — the budget is `effectiveHz`, not the panel, so a
declared 15 Hz run is not read as forty milliseconds over. A second copy here
would have been the naive one.
