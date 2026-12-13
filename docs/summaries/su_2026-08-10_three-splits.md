# 2026-08-10 — Three splits, one instrument bug

*SuperHorsePirate 1.007 → 1.008 · ordinal 21008 · era 2*

## What shipped

Three files past or near the 400-line gate became folders. No unfenced module
over 400 remains in `js/`.

| Was | Lines | Became | Largest part |
|---|---|---|---|
| `de_fps-piano.js` | 805 | `debug/fps-piano/` — 14 modules + barrel | 127 |
| `id_down.js` | 437 | `input/debug/down/` — 9 stages + dispatcher | 82 |
| `ph_tick.js` | 672 | `physics/tick/` — 10 modules + conductor | 135 |

Every part carries `// @role:` and a `.md` sibling. Originals archived at
`archive/2026/2026-08-10_tick-and-input-preSplit/` with roles intact, per `ru_03`.

## The finding that outranks the splits

`SunGravMap.update()` had one call site in the whole repository and it read
`if (_probe) SunGravMap.update()`. With MsProbe disabled — normal play — the sun
gravity map was never built, `sampleInto` always declined, and every particle
took the exact-maths branch.

**Turning the instrument on changed which code path the physics ran.**

Measured directly: three bodies at 2600 units, 25 ticks, probe off. Old reports
`sunMap=0, exact=2400`. New reports `sunMap=2400, exact=0`.

`ru_01` gained a rule for it: *the instrument must not change the experiment.*

## Equivalence, not assertion

The archived tick and the split tick were run against identical worlds in
**separate processes** — the first attempt shared module singletons between runs
and produced a false divergence, which was discarded rather than explained away.

Digest covers every particle position, velocity, heat and death flag, every
spring break, every body centre and plane.

| | 1 | 40 | 120 ticks |
|---|---|---|---|
| probe ON, old vs new | identical | identical | identical |
| old probe ON vs new probe OFF | identical | identical | — |

That second row is the fix stated exactly: normal play now behaves the way the
old code only behaved while being measured. One run each; not repeated.

## Measurement brackets rebuilt

The bracket named `gravity` contained `applyGravity`, the force field, the whole
integrator and the sun burn. It was never a gravity figure. Separating them
needs either two passes over the particle list or a per-particle clock read, and
at 1.03µs a read against 0.75µs of work neither is worth it — so it keeps its
contents and loses its wrong name. It is now `motion`.

`cleanup` held nine things including two O(N²) sweeps. It is replaced by `com`,
`coast`, `split` and `merge`. Two regions that sat inside no bracket at all —
the burn prologue and the substep prologue containing O(N²) `prepGhostFar` — are
now `heat` and `prologue`.

**`physics.tick.gravity` and `physics.tick.cleanup` no longer exist.** Historical
readings under those names are not comparable to anything after today.
`ms_maps.js` went 5 keys → 12.

## The virtual refresh knob did not exist

`ScreenGov.targetFps` reads `ManualOverrides.get('screenTargetFps', hz)` and
`ScreenGov.label` can print `MANUAL` — but `screenTargetFps` was never a key in
`gv_knobs.js`. `get` returns the fallback unless `isManual`, and `set` opens with
`if (this[key] !== undefined)`, so `set` was a silent no-op and the rate reported
AUTO forever.

Declared, and passing a set-then-get round-trip. The Piano now carries a
continuous 15–240 slider and eight stepped chips, both writing that one knob,
with the header naming its source: `60 Hz REAL` or `30 Hz VIRTUAL`.

## Baking removed

`check-bake` §7 asserted the Piano blits a baked layer and that its signature
excludes the per-frame fields. Those were the five standing FAILs, failing
because the gate described a design the code had abandoned. Section deleted
rather than repaired — repairing it meant putting the bake back.

`check-bake`: 13 PASS / 5 FAIL → **9 PASS · 0 FAIL**.

## Duplication removed

- `beginPanelDrag` — twenty lines, byte for byte, in two places in `id_down`.
- The capture idiom — twelve sites in four combinations that no comment
  distinguished. Now four named helpers, so the choice is visible at the return.
- `integrateParticle` — exported, called from nowhere, and diverged: it took
  `dt` where the live path takes dormancy-scaled `bodyDt`, and had no sun burn.
- `controlLayout` ran twice per Piano frame; `pattern.every(Boolean)` ran per
  button per frame; `getBoundingClientRect()` ran every frame for a value
  nothing read.

## Gates

Swept the full `check-*` suite against the pristine 1.007 upload.

**19 failing before · 18 after · zero new · `check-bake` newly passing.**

`check-free-names` 450 files 0 findings · `check-free-names-ast` 450 files 0 free
names · `check-anchors` 70/70 · `check-boot-graph` 6/6.

Two intermediate failures were mine and were fixed before delivery: the Piano
barrel's `export { default } from` put a literal `default` in the export table
and tripped 40 findings; `fp_const`'s `MIN_H` collided with locals in two debug
panels and became `WIN_MIN_H`.

## Open

- Prime performance goal still unrestated (`to_todo.md` line 6).
- Era 2 still has not touched hardware. Every figure here is Node or arithmetic.
- The 400-line law has **no gate**. It is enforced by reading, which is how
  `id_down` sat at 437 across artifacts announcing its own violation.
  A gate needs a canonical fence marker first — the two fences in the repo were
  phrased differently and prose cannot be matched.
- `scripts/split-file.mjs` (423) and `gen-todo-split.mjs` (402) are over, but
  `scripts/` carries no `@role` and no siblings, so it appears out of scope.
- `pn_build.js` role claims 407 lines against an actual 371 — record drift.
