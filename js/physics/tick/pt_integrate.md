# pt_integrate

## File

The motion pass. One call per body per substep, walking that body's particle
list once and doing four things per particle: gravity, force field, integration,
sun burn.

## Why one call per body and not one per particle

The natural extraction is `integrateParticle(p, dt, damping)`. That would put a
function call in the innermost loop of the engine — executed particle × body ×
substep times per frame.

The body-level boundary gives the same decomposition at roughly 160 calls per
substep instead of tens of thousands, and the per-particle work stays inline
inside the loop where it always was.

## The world record

`integrateBody` takes a `w` object built once per tick and destructures it into
locals at the top, before the loop. Reading `w.gravConst` inside the loop would
be a property load per particle; reading a local is not.

## The dead twin

The archived `ph_tick.js` exported an `integrateParticle` that nothing called.
It had drifted from the live path in two ways: it took `dt` where the live code
takes the dormancy-scaled `bodyDt`, and it had no sun burn or heat decay at all.

Two copies of the integrator, one of them wrong, one of them unreachable. It is
preserved in `archive/2026/2026-08-10_tick-and-input-preSplit/` and is not
re-exported.

## Four outcomes at the sun

Inside the surface radius the particle dies immediately and the body is flagged
`_burnDied`. Inside the burn radius it heats by a proximity-weighted amount and
dies past 1.75. Outside both, heat decays. The `_burnDied` flag is what
`pt_split` reads to decide whether the body needs splitting this frame or can be
deferred.
