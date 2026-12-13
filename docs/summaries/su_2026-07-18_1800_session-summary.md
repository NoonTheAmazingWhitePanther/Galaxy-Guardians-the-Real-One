# SUMMARY — 2026-07-18 (evening session)
*For the next conversation. Read `rules.md` §16–§17 and `to_todo.md`
"THE RASTER WALL" alongside — those are where this session's findings became
law. 130 modules.*

---

## The headline

**The 15fps floor is rasterization, not JavaScript.** Measured, not argued.

```
phases: queops 0.25 · physics 0.64 · data 0.13 · render 10.21 · debug 0.04 · other 0.02
        → 11.3ms of JS per frame
wall clock between painted frames → 133ms
```

`other` is 0.022ms and the pulse's marks bracket the entire rAF callback, so
nothing was hiding between them. ~120ms/frame goes where no `performance.now()`
can reach: Canvas2D calls only RECORD, the pixels are filled afterward in the
compositor.

This explains the empty-field case that never made sense. The sun's glow, the
starfield, the accumulation buffer and the flip all draw **regardless of body
count**. Zero planets never helped because none of it depended on planets.

### Confirmed free — stop optimising these
Physics is ~0.2ms/frame corrected for call frequency. `physics.tick` 0.045ms,
`physics.snapshot` 0.005ms, `cache.topUp` 0.015ms, `queops.tick` 0.063ms. The
step ceiling isn't binding (7 ran against 28) and the accumulator drains clean.

---

## What shipped (all module-checked, JSON Python-validated, needs full restart)

### 1. Jitter — two real bugs, both fixed
- **Phantom cache hits.** `main.js` discarded `FutureCache.playNext()`'s return
  value. `hasNext` only proves the entry exists; `_materialize()` still refuses
  on a generation mismatch. The accumulator was drained and `stepsThisFrame`
  counted anyway → the tick was silently DROPPED. One frozen frame, one lost
  step of sim time, then a normal tick. Now falls through to live physics via
  `physicsTick(skipSnapshot)`. Counted as `_phantoms`, shown on the state-cache
  panel with a % of misses (high % = generation churn, low % = buffer dry).
- **`_shadowTick` had no `try/finally`.** A throw inside the ghost left
  `state.bodies` on the working set, `ghostMode` stuck true, and
  `_ghostCapture` OPEN — so every later live `QueOps.add()` went into a dead
  array and never ran. One throw, permanently degraded engine, no second error.

### 2. The FPS piano was telling the truth
`slotOf` is a clean sequential modulo. The playhead jumps because the slot comes
from wall-clock while the piano only paints on painted frames — at 16 beats per
paint it lands 16 keys apart. Classic aliasing. Added the **starvation ledger**
(`co_render-pulse.js`): Δ readout with derived fps, a 12-key fading wake, and a
red tint on keys that were ON and went unpainted — separating "I declined to
paint" from "I could not paint in time".

### 3. Step ceiling made real
`MAX_STEPS_PER_FRAME = 300` was never a ceiling — it was a number too large to
engage. Now measured: time the drain loop, divide by steps actually run, EMA.
It prices the REAL mix (a step is sometimes a cache hit, sometimes a live tick).
Exposed as `window.Sim.stepCostMs / .stepCeiling / .stepsRan`.

### 4. `de_map-overlays.js` — one home for every 2D map
The Singular Map Rule already forced every renter into the same shape, so this
is ONE generic renderer covering bodyFields, novaFields, collisionFields,
impactField, forceField, burnMap — and any renter declared later, via
`MapRule.names`. Viewport-culled (a 512² grid at low zoom is 250k fills),
per-frame relative normalisation (units are mass/heat/impulse/count — absolute
scale is meaningless across them), screen-space fills so no transform leaks.
Removed `InAims.debugDraw(ctx, true)` from `main.js` — a hardcoded `true` is not
a toggle. New **MAPS** page.

### 5. `de_export-config.js` — the diagnostic bridge
No devtools on the POCO, so the app reports on itself. Diff against
`OVERRIDE_DEFAULTS` (frozen at declaration time in `co_governor.js` — `set()`
mutates in place, so a runtime "default" is just the current value). Frame
arithmetic (`frameMs` / `probedMs` / `unmeasuredMs`), every registered probe via
`MsProbe.all()`, per-phase averages from the pulse, device block.
- **DOWNLOAD doesn't work in a WebView** (UA carries `wv`) — no download
  manager is attached, blob URLs are inert, nothing throws. Detected and
  degraded to a selectable **sheet** with SELECT ALL / SHARE / CLOSE, which is
  the one path nothing can take away.
- **RECORD then export** arms a capture that records FORWARD for up to 3000ms
  and opens the sheet on completion. Body count in every sample. For A/B runs:
  2 planets vs 30 vs 140, same experiment three times.

### 6. The sun
- **Baked** (`re_sun-bake.js`): 4 halos to `radius × 5.5` plus the ambient wash
  at `radius × 6` under `lighter` were `createRadialGradient` builds EVERY
  FRAME. Now two blits, keyed on colour + radius + knobs. Live-gradient
  fallback intact, so the toggle is a true A/B.
- **9 new knobs** — `sunBake`, `sunGlow`, `sunAmbient`, `sunHalos`, `sunFlares`,
  `sunGodRays`, `sunRays`, `sunTentacles`, `sunPulse`. All were hardcoded
  literals; the most expensive layer on screen had no controls at all. New
  **SUN** page.

### 7. Panel fixes
`expandAll()` and `_packMinimized()` nulled `_userW/_userMinW` but left
`contentScale` — and minimized layout sizes the rect FROM the content, so a
panel dragged to 2.4 never reached minimum. The pack was returning different
sizes depending on drag history, which would have poisoned any geometry
baseline. Fixed.

---

## Next session — in priority order

1. **A/B `accumMode` 1 → 0.** Full-canvas read-modify-write every frame
   (720×1364 ≈ 1M px) with `TRAIL_FADE 0.5`. Prime remaining raster suspect,
   and it's one knob.
2. **A/B the baked sun** (SUN page → Bake). Watch `beatsMissed`. Run it
   SEPARATELY from #1 or neither result means anything.
3. Three captures at 2 / 30 / 140 planets. Flat cost curve = raster-bound
   (expected); rising with N = simulation-bound. Different fixes.
4. If the sun A/B pays, bake the rest of the corona: 6 flares, 3 god rays,
   18 tentacles, the 8-ray fan.

## Open, needs Noon's call
- **Duplicate panel files**: `pa_physics-1.json` and `pa_queops-core-copy.json`
  share `id` with the real panels and declare no `page`, so they land in
  CONFIGURATIONS and one of each pair silently wins the id. Delete, or promote?
- Panel geometry baseline + signature-keyed lazy surface cache (designed, not
  built). Shrunk state is the best cache target — `lines: []`, `controls: []`,
  genuinely static. Key on the layout signature, not the state name: minimized
  alone has four variants (mixer × `_minVertical`).
- Per-body future lanes. Ring/recycle already exists as FutureCache; the open
  question is granularity, and gravity isn't separable — lanes are only valid
  where coupling is already broken (Arcade with collisions off, dormant bodies).

## Standing note
Deliver individual changed files, never repo zips (this session's Gg422.zip was
an explicit exception, requested). Full server restart after any module change.
Validate JS with `node --input-type=module --check < file.js`; JSON with Python
before staging.
