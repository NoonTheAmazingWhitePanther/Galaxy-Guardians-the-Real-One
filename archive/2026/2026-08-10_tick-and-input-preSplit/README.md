# 2026-08-10 — pre-split originals

Archived before the fps-piano, id_down and ph_tick splits. Every file keeps its
original `// @role:` line intact, per `ru_03`.

| File | Lines | Replaced by |
|---|---|---|
| `js/debug/de_fps-piano.js` | 805 | `js/debug/fps-piano/` + barrel |
| `js/input/debug/id_down.js` | 437 | `js/input/debug/down/` + dispatcher |
| `js/physics/ph_tick.js` | 672 | `js/physics/tick/` + conductor |

`ph_tick.js` carried the fence *"named P1 and deliberately unsplit."* The fence
was lifted by ruling on 2026-08-10.

`integrateParticle` lived only in the archived `ph_tick.js`. It was exported,
called from nowhere, and had diverged from the live inline integrator — it took
`dt` where the live path takes the dormancy-scaled `bodyDt`, and it carried no
sun burn. It is preserved here and is not re-exported by the conductor.
