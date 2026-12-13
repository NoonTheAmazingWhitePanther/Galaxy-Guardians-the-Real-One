# Session Summary — 2026-07-27b

**GG432 → GG433.** The Render Path made honest, the field lattice made uniform,
the School given a syllabus, and a measuring command written that refuses to
disturb what it measures.

---

## 1 · THE RENDER PATH — three named states, long-press only

**The complaint:** "triggering it keeps it at 1, it does not post an update."

**The truth:** it never stopped working. The value flipped 0↔1 correctly on
every tap. The only thing that ever *spoke* was `ManualOverrides.set()`, and
set() announces exactly once — on the AUTO→MANUAL transition. After the first
press the knob is manual forever, so every later press was silent and the
newest line on the stack stayed `MANUAL renderMode = 1` for the rest of the
session. **A button whose only witness fires once is indistinguishable from a
button that stopped working.**

Two more faults were hiding behind it:

- **No name.** Static glyph, numeric update line. "1" is not an answer to
  "which path am I on".
- **A probe that could not fail.** `get('renderMode', 0) !== undefined` passes
  even when the knob does not exist, because `get()` returns the *caller's*
  fallback for anything unregistered. Structurally incapable of returning ✗ —
  the exact failure §32 exists to catch.

**Shipped:**

- `RENDER_PATHS` table + `renderPath()` guard declared **beside the knob** in
  `co_governor.js`. The meaning used to be written in three places and the
  three had begun to disagree.
  - `0 HARDWARE FULL` — drawImage, the GPU blits
  - `1 SOFTWARE FULL` — the pixel verse, ONE union upload
  - `2 SOFTWARE DIVIDED` — the pixel verse, N disjoint uploads
- **TAP READS, LONG CHANGES.** Tap states the current path and writes nothing;
  long-press advances 0→1→2→0 and states where it landed. One `_rpSay()` writes
  both lines so the two gestures can never drift apart in wording. §24: reading
  is blue, changing is green.
- `face()` shows `HW` / `SW` / `SW÷`; the lamp means "software engaged".
- Out-of-range guard: a stale saved value reads as 0, never `undefined`.
- `pa_surface.json` → 0..2, relabelled, plus a row showing the name in words
  via a new `renderPathName` getter.
- The `pixels` shootout now names its winner from `RENDER_PATHS`. **Its A/B/C
  legs always WERE the three states** — drawImage, one union upload, N disjoint
  uploads. Race a leg, win a name you can then select.

**Stated plainly and repeatedly:** nothing in `js/rendering/` reads
`renderMode`. The knob, button, panel and console are now consistent with each
other; no renderer obeys any of them. This selects an intent, not a frame.

---

## 2 · THE TIME QUESTION — "do we still need to tick xSpeed to be accurate?"

**They are the same lever.** `main.js:1203` —
`physicsAccumulator += bankedDt * physSpeed * guiRate * PhysicsGov.timeScale`.
Time scale multiplies the *banking rate*; the drain is fixed-step. `dt` never
changes. 4× time scale = 4× as many identical 1/60 ticks, each internally 4
substeps of 1/240. Same trajectory, played faster. There is no separate "tick
faster" mechanism to choose instead.

Integrator is **semi-implicit Euler** (`ph_tick.js:611`), first order,
symplectic. Error is O(dt) and dt is exactly what time scale doesn't touch.

**Where sun and grid part ways:**

- **sunGravMap is free.** Geometry field, mass factored out, sun doesn't move —
  no time dependence at all. Error is purely spatial, backstopped by the
  `sunMapNearR` analytic ring. Speed costs it nothing.
- **The gravity grid is not.** `GravityField.update()` runs once per rAF — real
  time — and the far field builds in slices at `gravGridBudget` 512 cells/frame.
  Staleness is denominated in REAL frames while time scale multiplies SIM ticks
  per real frame. At 4× the far field is 4× staler in sim-time. An accuracy loss
  the integrator cannot see and no substep count fixes.

**And the shed bites at speed.** `maxStepsThisFrame()` is a measured-ms budget
(§19), not a count. Overrun and `main.js:1301` clamps the accumulator — excess
sim time is *thrown away*, per THE SHED STAYS. Past some speed you stop getting
faster and start getting shed.

**Two findings while reading:**

- **`physicsSubsteps` is dead on the live path.** `tickBodies` reads
  `config.SUBSTEPS` (4). Nothing writes it from the knob — the only writer is
  FutureCache's dirty-ghost path via `cacheDirtySubsteps`, which restores it.
  The PHYSICS panel shows a number that isn't steering.
- **`damping` is applied per SUBSTEP**, so it is `damping^SUBSTEPS` per tick
  rather than per unit time. Inert at 1.0, but substep count would silently
  change damping physics the moment it is turned down.

---

## 3 · PRIME 2 — the audit, and the premise

**Eleven renters.** At the old per-renter `cellSize`:

| renter | cell | n | cells | ch | channel-cells |
|---|---|---|---|---|---|
| sunGravMap | 46.875 | 256 | 65,536 | 2 | **131,072** |
| bodyFields | 96 | 125 | 15,625 | 7 | **109,375** |
| forceField | 128 | 94 | 8,836 | 2 | 17,672 |
| collisionFields | 128 | 94 | 8,836 | 1 | 8,836 |
| impactField | 128 | 94 | 8,836 | 1 | 8,836 |
| novaFields | 192 | 63 | 3,969 | 2 | 7,938 |
| looseFields | 192 | 63 | 3,969 | 1 | 3,969 |
| planeFields | 192 | 63 | 3,969 | 1 | 3,969 |
| gravityField | 250 | 48 | 2,304 | — | small |
| gravityCollision | 250 | 48 | 2,304 | — | small |
| burnMap | 400 | 30 | 900 | — | small |

**sunGravMap + bodyFields were 82% of every channel-cell in the system, and
they were the only two without a `resKnob`.** The FIELD LADDER had been built
and could not reach the only two renters worth climbing it.

**On the premise.** THE IDLE LAW sleeps a renter only when entirely empty, and
at zero planets bodyFields/collision/impact/nova/loose/plane are all empty while
`GravityField.update()` returns at `n === 0`. The maps are **cold** at zero
planets — so the ~25fps floor there is still the compositor, not field
resolution. The audit found real fat anyway, just not the fat the premise
predicted. **Zero-planet MsProbe reading still owed.**

---

## 4 · THE UNIFORM LATTICE — n = 96

Noon: *"Why won't we first declare the right amount of cells and declare the
same size to the width and the height... Make all of them the same resolution
on purpose. Yet divided into cells. And most cells are cold anyway."*

**`cellSize` and `n` swapped roles.** n is declared once via
`MapRule.latticeN` (`fieldLatticeN`, default 96, clamp 8–512, live-changeable);
`cellSize` is now **derived** (`span / n`). Anything reading `.cellSize` still
gets the true pitch — it is simply no longer the thing anyone sets.

```
before  297,175 channel-cells   3.40 MB
n=96    184,320 channel-cells   2.11 MB
                                38% smaller
```

All eleven renters are the same n×n over the same span, so cell (c,r) is the
identical patch of world in every map. `gravityCollision`'s "same lattice pitch
→ segment == weight-map segment" stops being a comment someone must keep true
by hand and becomes structural.

**A latent bug fell out.** The early-out tested `m` alone — so changing
`sunMapSpan` resized **nothing**. Every lattice kept the old world rectangle
until some unrelated resolution change knocked it loose. `n` and `span` are both
in the guard now.

**The honest half of the trade.** The win is almost entirely sunGravMap
(65,536 → 9,216). The small maps get *bigger*: burnMap 900 → 9,216, gravity
48² → 96² (four times the cells), nova/loose/plane roughly double. Net down 38%,
but a trade. `resBias` remains the per-renter escape hatch.

**Uniform geometry is the prerequisite for the tile pool** — cold cells can only
be pooled and evicted across renters if every tile is the same shape.

---

## 5 · SMOOTHING — what it is, and the line where two bugs meet

Box blur, N passes, raw → `smoothed`, ping-ponging through `_scratch`, every
`skip` ticks, over the bounding box plus a halo. Its job is de-aliasing:
deposited fields are sparse point sources and gather blocky without it.

Five renters at 1 pass, two at 2, **four at zero** — sunGravMap, planeFields and
the two gravity renters, whose product is exact geometry that blurring would
corrupt.

**And there the memory fix and a correctness bug turn out to be the same line.**
`FieldGrid.sample2` picks its buffer with `const d = data || this.data` — it
falls back to raw only when the buffer is **falsy**. The renter-level sample and
absorb helpers pass `this.smoothed` unconditionally. For a `smoothing: 0` renter
that buffer is allocated and *never written* — truthy, and full of zeros.

Not allocating `smoothed`/`_scratch` at `smoothing === 0` makes it `null`,
`sample2` falls through to the raw grid on its own, and the four exact-math
renters start reading what they were always supposed to read. **Four edits, one
file** — the allocation guard plus null guards at `wipe()` and the idle-law
`fill(0)`. `_smooth()` never runs at zero. *Not yet applied — awaiting the
`smooth` reading.*

---

## 6 · THE `smooth` COMMAND

`smooth` — the AI console's answer to "do we really need these?"

Three columns because they disagree: **ms/run** is what one blur costs when it
fires, **ms/tick** is that amortised over `skip`, **%frame** against 16.7ms is
the number that decides it. Plus a KB block for the four renters holding buffers
they can never write.

**It does not reset the window.** `ledger()` zeroes every renter's `win` on the
way out ("since last read"). Had `smooth` consumed the window too, running one
would blank the other and both would quietly report a fraction of the truth.
`smooth` only looks. → **§42**

---

## 7 · THE POCO WALK

Three legs issued. **Leg 2 (render path) marked good.** Leg 1 came back as a
decision rather than a report: kill the base HTML buttons entirely. **Leg 3 —
the zero-planet MsProbe screen — still owed.**

---

## 8 · THE BASE-BUTTON CUT — scoped, unblocked, not cut

Noon: *"we don't need the fail safe... Only the top bar and the bottom bar
remains. All other old classic origin buttons should not be there anymore."*

**Bars confirmed:** `zoom-bar` + `speed-bar` + `fpsCounter` top, `#ui` bottom,
`debug-btn` out.

**The failsafe does not get removed — it inverts.** `failsafe()` calls
`setLive(false)` and wipes the grid; its entire job is reviving base buttons.
Take the buttons away and it becomes a function that turns the GUI off and
leaves two bars and no way back. It cannot be kept and cannot be quietly
deleted. The law flips: **the grid must never stand down, because there is
nothing to stand down to.** Three strikes becomes a loud log and a red update
line, and LIVE keeps rendering.

**The six buttons are load-bearing geometry.** Anchor sites read:

- `ui_canvas-satellites.js` — already null-safe (`if (!el) continue`, zero-rect
  drop). Delete and the obstacle list just gets shorter. **No breakage.**
- `de_console-view.js` — already falls back to `GAP + 44`. Re-anchor to
  `zoom-bar` to stay live-measured.
- `de_work-wheel.js` — returns null and stops drawing. Re-anchor the
  free-floating fallback to `zoom-bar`; the `claim()` path is unaffected.
- `de_master-slider-renderer.js` — **the real one.** `computeBounds()` takes x
  and top from `painting-btn` and measures gap rhythm between `debug-btn` and
  `selection-btn`. All three going; returns stale bounds and the slider freezes.

**Resolved by Noon:** *"all sliders and knobs should move to the Editor."* That
**deletes** `computeBounds()` rather than rewriting it. The hard file became the
easy one. Not cut this session — deliberately not started tired.

---

## 9 · THE SCHOOL SYLLABUS

`School 🥷🥇🎯` in the GUI Editor menubar was four placeholder labels. It is now
**7 groups, 33 titles** — labels only, on purpose. The syllabus before the
lessons; the ordering IS the teaching and it wants to be visible and arguable
first.

```
HELLO WORLD        Start Here · Multi Language Support · AI Helper
(chapters)         Rendering · Looping · Three Pointers · Build A Game Class
INIT · CANVAS      New · Format · Image to Canvas
UPDATE · CANVAS    Clean · Drawing · Finalizing · Swapping · Sync / rAF
RENDERING          Depth Buffer · Height Maps · Off Screen Canvases · Sampling · Delta Timing
TWEENING           Interpolations · Atmospheric Frames
LIGHT              Pixel Perfect · Main Source (Sun) · Point · Vector · Scripted
LIGHT COMPRESSION  Faster Sampling · Noise & Fog · Ambient and Corners · Static Maps · Trails and Cycling · 2D → 2.5D → 3D
```

HELLO WORLD placed above the chapters — "Start Here" must be the first thing the
eye lands on or the word is a lie. `Sync / rAF` last in UPDATE, being the
heartbeat the other four answer to. 33 items may need paging on the POCO; the
groups are the natural fold line.

---

## FILES TOUCHED

| file | why |
|---|---|
| `js/core/co_governor.js` | `RENDER_PATHS`, `renderPath()`, `renderPathName`, `fieldLatticeN` |
| `js/input/in_droplist.js` | render path selector — tap reads, long cycles, `face()` |
| `js/debug/de_ai-console.js` | `pixels` verdict from the table; new `cmd_smooth()` |
| `js/debug/panels/pa_surface.json` | 0..2, relabelled, name row |
| `js/core/maps/ma_map-rule.js` | THE UNIFORM LATTICE, `latticeN`, span guard |
| `js/ui/maps/ma_gui-menubar.js` | School syllabus — 7 groups, 33 titles |

## OWED

1. **Zero-planet MsProbe** — `physics.gravField` / `physics.tick` vs `render.drawAll`
2. **Run `smooth`** — decides the four-edit null-fallback fix
3. **Verify n=96 on the POCO** — gravity quadrupled, burnMap ×10, sunGravMap ÷7
