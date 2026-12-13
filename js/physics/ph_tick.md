# ph_tick — conductor

## File

`js/physics/ph_tick.js` is substep order, the world constants each phase reads,
and one named bracket per phase. The work lives in `js/physics/tick/`.

The fence — *"named P1 and deliberately unsplit"* — was lifted by ruling on
2026-08-10. The pre-split original is archived at
`archive/2026/2026-08-10_tick-and-input-preSplit/`.

## Surface

`tickBodies` and `tickLoose` are the only two names anything imports —
`main.js`, `mn_step.js`, `fc_shadow.js` and `fc_util.js`. `applyGravity`,
`updateCOM`, `solveSprings`, `mergePlanes`, `resetGravityPathMix` and
`gravityPathMix` are re-exported for compatibility and have no external callers.

`integrateParticle` is **not** re-exported. See `tick/pt_integrate.md#file`.

## tickBodies

    heat        burning physics, per-body heat and burn start
    ── per substep ──
      prologue  alive counts, prepGhostFar, SunGravMap
      motion    gravity + force field + integrate + sun burn, one walk
      springs   solveSprings per body
      emit      burning particle emission
      collisions inter-body, last substep only
    ── once ──
      com       updateCOM, BodyFields, ForceField cool, Nova life
      coast     rewind tunnelled dormant bodies
      split     split changed bodies, compact the dead
      merge     plane rejoin
      planets   loose against planets

## SunGravMap

The map builds eight rows a tick and is read by every particle through
`applyGravity`. It now runs whenever there is at least one body to read it, in
real ticks only.

Previously the single call site in the entire repository was guarded by the
probe: `if (_probe) SunGravMap.update()`. With MsProbe disabled — which is
normal play — the map was never built, `sampleInto` always declined, and every
particle took the exact-maths branch.

Turning the instrument on changed which code path the physics ran. Measured
against the archived tick over 120 ticks, the new code with the probe **off** is
bit-identical to the old code with the probe **on**. That is the fix stated
exactly: normal play now behaves the way the old code only behaved while being
measured.

Ghost ticks still skip it, so the shadow simulation cannot advance shared build
progress.

## The brackets were renamed, and the record breaks here

The old bracket named `gravity` contained `applyGravity`, the force field, the
whole integrator and the sun burn. It was never a gravity figure.

Splitting gravity from integration would need either two passes over the
particle list, which costs cache locality, or a per-particle clock read, which
on the POCO costs more than the work. Neither is worth it. So the bracket keeps
its contents and loses its wrong name: it is now **`motion`**.

`springs` no longer includes burning-particle emission — that is `emit`.
`cleanup` is gone, replaced by four named brackets: `com`, `coast`, `split` and
`merge`. Two O(N²) sweeps that were hidden inside it, the coast resolve and the
plane merge, are now separately visible.

**`physics.tick.gravity` and `physics.tick.cleanup` no longer exist.** Any
historical reading under those names is not comparable to anything recorded
after this change. `ms_maps.js` went from five keys to twelve.

## What was unattributed

Two regions sat inside no bracket in the old tick and are now covered: the burn
prologue, which is `BurningParticles.updateBurningPhysics` plus a per-body heat
loop, now `heat`; and the substep prologue containing the O(N²) `prepGhostFar`,
now `prologue`.

## Laws

- Brackets are per phase per substep. Never per body, never per particle.
- The world record `w` is destructured into locals before any loop.
- Anything that reads the sun map must be able to assume the map is built.
- `tickLoose` is not part of the substep structure and keeps its own bracket.
