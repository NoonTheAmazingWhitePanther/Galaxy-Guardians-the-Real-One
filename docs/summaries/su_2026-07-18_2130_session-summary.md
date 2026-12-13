# SUMMARY — 2026-07-18 (night session)
*For the next conversation. Read `rules.md` §16 and §18 and `to_todo.md`
"THE TWO WALLS" alongside. 131 modules (`de_vsync-probe.js` is new).*

---

## The headline

**There are two walls, not one, and the previous session named the wrong one.**

The evening session concluded "the 15fps floor is rasterization, not
JavaScript." That was built on `unmeasuredMs`, and `unmeasuredMs` is broken.
It is one subtraction — `frameMs − probedMs` — and `probedMs` sums **every**
MsProbe entry including nested ones. `physics.tick` already contains gravity +
springs + collisions + cleanup; `render.drawAll` already contains sun + stars +
flip + bodies + trails. This session it came back **negative (−138.74)**, which
is the proof: the probe averages sum to exactly 288.74, of which **142.06 is
children counted twice**.

So a real instrument was built. `de_vsync-probe.js` brackets the rAF callback
against the timestamp rAF itself supplies:

```
 t(N-1) ────── entry ──[ our JS ]── exit ─────────── t(N) ──── entry
        lag ↗                            ↖ gap ↗          lag ↗

 lag = entry − t        how late we were CALLED
 js  = exit  − entry    what we actually cost
 gap = t(N) − exit(N−1) dead air we were not called in
```

`lag + js + gap` reconstructs the period, so nothing hides. Two captures, two
opposite verdicts, **both true**:

| | 27 bodies | 94 bodies |
|---|---|---|
| js | 33.9 | **150.0** |
| gap | **146.9** | −6.3 |
| lag | 12.1 | 13.1 |
| frame | 191 | 157 |
| verdict | `NOT CALLED (76%)` | `OUR JS (95%)` |

More planets ran **faster**. Not a paradox — the frame is roughly
`max(our JS, the compositor)`. At 27 bodies a steady ~147ms compositor cost
dominates. At 94, gravity's 150ms rises above it and hides it completely.

**Wall 1 — load-dependent.** `physics.tick.gravity` is 106.6ms at 94 bodies,
83% of physics. The evening summary's "physics is ~0.2ms/frame — confirmed
free, stop optimising" was measured on an EMPTY FIELD and is retracted.

**Wall 2 — load-independent.** A ~147ms gap, rock steady across all 40
`vsyncSeries` entries, no spikes. `trailGlowDepth` 8→2 barely moved it, which
exonerates the accumulator properly (measured at the boundary, not inferred
from an enqueue timer).

Frame ledger, from a counter independent of the pulse: **64 delivered of 600
expected, everyNth 9.38.** It agrees with the frame-time vsync quantization, so
the pulse's bookkeeping is honest.

---

## The bug that mattered most

**The sim was running at 20% speed and discarding 80% of its banked time, every
frame, silently.**

```
stepCeiling 1 · stepsRan 1 · stepCostMs 124 · accumulator pinned at 0.016
```

`renderReserve()` claimed 6.25ms of the 8.33ms pulse window, leaving 2.08ms for
physics; `floor(2.08 / 11.8)` = 0, floored to 1. Then:

```js
if (stepsThisFrame >= MAX_STEPS_PER_FRAME && accumulator > step) accumulator = step;
```

**`1 >= 1` is true on every normal frame.** An 83ms frame banks 5 steps, drains
1, and the guard threw the other 4 away. It was written when the cap was 300
and could only be reached by a genuine stall; the step-cost meter built the
previous session turned it into the steady state.

Noon's call: **keep real-time speed, fix the visible snap.** So the shed stays
and the un-integrated remainder is handed to the tween instead.

---

## What shipped (all module-checked, JSON Python-validated, needs full restart)

**`de_vsync-probe.js`** (NEW) — the lag/js/gap split above, plus `verdict`.
Guards against calling healthy idle a wall: a gap only accuses once the period
stretches past 1.5 refreshes. Two `performance.now()` calls per frame.

**`main.js`** — three changes.
1. **The coast.** `alpha = Math.min(1, accum/step)` was the snap: it pinned the
   tween at the last computed state whenever the accumulator held more than one
   step. Now bounded by `_COAST_MAX` (6), so above 1 the same lerp becomes
   constant-velocity extrapolation. One expression covers interpolation and
   extrapolation; no separate mode. New: `Sim.coastSteps`, `Sim.coastLoad`.
2. **VsyncProbe** opens as the first line of `mainLoop` and closes as the last.
3. **`renderScale`** — see below.

**`re_tween-renderer.js`** — the coast guard. A body that just collided has a
last-computed velocity pointing INTO what it hit; coasting sends it through the
other planet and yanks it back. So the decision is per body: compare velocity
across P→A against A→B. Steady = sail, reversed or sharply rescaled = hold at B.
One subtraction and one dot product, no square roots, no allocation, map built
only when a coast is in play. Loose debris gets the same guard.

| case | alpha 5 → |
|---|---|
| free flight / gentle gravity curve | **5** (coasts) |
| head-on bounce / glancing hit / slam / nova fling | 1 (held) |

**`co_state-cache.js`** — `getInterpolationData` also returns `stateP`. Two
states give position and velocity but not acceleration, so a tween holding only
A and B cannot tell a body sailing straight from one that just took a hit.
Harmless at alpha ≤ 1, fatal above it.

**`co_render-pulse.js`** — the Hz ladder is now a MULTIPLIER of the detected
refresh (`ScreenGov.hz`), rungs 1×/2×/4×/6×/8×, AUTO = rung 1. The old literal
`[60,120,240,360,480]` had no rung matching a 90Hz or 144Hz panel — 90 snapped
DOWN to 60 (throwing away paints the display offered), 144 snapped down to 120.
Also: the grid re-anchors on a rate change, because `beatIdx` is
`floor((t−_t0)/interval)` and moving hz against a stale origin jumps the index
by thousands, which `markRendered()` reads as a colossal starvation gap.

**`de_export-config.js`** — capture ceiling 3000 → **10000ms**
(`MAX_CAPTURE_MS`, one named constant replacing the literal in three places).
`TARGET_SAMPLES` 60 → 120, because sample COUNT is the resolution knob: at 60 a
10s run samples every 167ms, coarser than the 200ms frames being hunted. New
**frame ledger** — `sample()` is called once per rAF, so counting calls counts
frames the browser actually delivered. That number never existed before; every
frame figure was derived from `beatsMissed × interval`, i.e. what the pulse
BELIEVES. Export now also carries `vsync` and 40 frames of raw `vsyncSeries`.

**`main.js` + `pa_screenres.json` + `co_governor.js`** — **the resolution knob,
revived.** `RESOLUTION_MULT` sat in `co_config.js:41` referenced by nothing in
130 files — a dial wired to no shaft. `resize()` used `PIXEL_RATIO_CAP`, which
is a ceiling, not a control. Now `renderScale` (0.25 → 2.0, step 0.25) where
**1.0 is bit-identical to the old behaviour** so every prior capture stays
comparable:

| scale | buffer | kpixels | vs native |
|---|---|---|---|
| 0.25 | 180×340 | 61k | 6% |
| 0.5 | 360×682 | 245k | 25% |
| 1.0 | 720×1364 | 982k | 100% |
| 2.0 | 1440×2728 | 3928k | 400% |

The transform absorbs the scale, so every draw call still speaks CSS pixels and
`CameraModule` stays in CSS units — layout, hit-testing and visible ⟺ touchable
do not move when resolution does. Applies **live** (`syncRenderScale()`, one
float compare per frame); `resize()` previously only fired on a window event so
a knob change would have sat inert until the phone was rotated. Panel chrome is
baked offscreen per panel, so a change marks every panel `_chromeDirty` and
invalidates `PanelTrail`; DotAtlas re-bakes off screen radius and needs no hint.

Buffer dimensions round to **EVEN, deliberately not powers of two.** POT would
mean 720×1364 → 1024×2048: 2.1M pixels of buffer to draw 982k of content, more
than double the fill, for a constraint no Canvas2D backend has had since NPOT
went universal. POT still earns its keep on ATLASES — see the TODO.

**`co_governor.js` + `de_knob-info.js`** — 17 knobs had no description, and they
were mostly the ones under active use: `pulseHz`, `physicsTimeScale`,
`queOpsBudget`, `queOpsDeferredThreshold`, `trailEnabled`, `exportHistoryMs`,
`cacheVaultSize`, `cacheEnabled`, `cacheSnapshotInterval`, `panelGridSize`,
`selectionPanSpeed` and all four frame-skips. Written as inline comments in
`co_governor.js` and `de_knob-info.js` **regenerated with
`scripts/gen-knob-info.mjs`**, not hand-edited, per the file's own header.
96 → **114 descriptions, full coverage** (113 knobs + `renderScale`).

---

## THE FIT — QueOps budgets work now, not operations

Noon, reading the 25fps result: *"why can't we compress all to the right amount
of Ms under the 16.6 and reset and create a new list. I suspect que ops do just
that."* It did not. The defect is one word:

```js
const defaults = { …, cost: 1, … };   // co_que-ops.js:165
```

`op.cost` is **declared** at enqueue and never measured, so a 0.01ms op and a
15ms op both cost `1` — `queOpsBudget` counts OPERATIONS while calling itself a
budget. Beside it sat `maxFrameTimeMs: 14`, hardcoded, unrelated to the beat it
was meant to protect.

Now: every op is timed as it runs, the timing feeds a per-key EMA, and the EMA
is what the next frame's admission decides on.

```
budget = pulse.interval − pad          16.67 − 1.66 = 15.01ms
admit while  spent + predict(op) <= budget
```

Simulated against a mixed cheap/mid/dear queue — converges in one frame, holds:

| after | ran | spent | fill |
|---|---|---|---|
| 1 frame | 39 | 14.32ms | 95% |
| 60 frames | 39 | 14.15ms | 94% |

Learned `cheap 0.020 · mid 0.403 · dear 3.038` vs true `0.02 / 0.4 / 3.1`.

**The pad is measurably load-bearing**, which was Noon's instinct and is worth
recording as a result rather than a preference:

| pad | budget | ops admitted |
|---|---|---|
| 0 | 16.67 | **36** |
| **1.66** | 15.01 | **39** |
| 4.0 | 12.67 | 26 |

Zero pad admits FEWER ops, because filling the beat to the brim makes every
estimation error an overrun and an overrun costs more than the margin.

Three additions the design needed that were not asked for: a **head-of-line
guarantee** (an op costlier than the whole budget would otherwise be deferred
forever and its queue never drain), **failures are measured too** (a ledger
that learns only from ops that returned under-predicts exactly when the frame
is in trouble), and a **stable cost key** (`_add()` generates a random `id` per
op, so keying on it would make every op a first sighting forever).

`QueOps.costTable` ships in the export sorted by total ms — the deferrable work
of the app ranked by measured cost. Two exports diff cleanly.

**Scope, stated because it will otherwise be believed (rules §19.7):** QueOps
schedules DEFERRABLE work only. Gravity's 106ms and DrawAll are mandatory —
you cannot decline to simulate. This will not move 25fps on its own. What it
does is give THE AUTOMATIC a destination it can measure against instead of
guessing at.

New knobs: `queOpsFitMode` (1 = measured, 0 = legacy), `queOpsPadMs` (1.66).
116 knobs, 116 described.

---

## The resolution ladder — RUN, and it worked

Noon on device: **out of the 15fps lock, climbs to 25fps.** Not the solution,
but the regime flipped and that is what mattered.

25fps is 40ms. JS at 27 bodies measured 33.9ms, plus ~12ms lag. **Those are the
same wall** — the compositor floor dropped below the code, so the code is now
binding. §18.2 from the other side.

Much of the remaining 33.9ms is hunting rig, not engine: `debug.panels` 6.6ms
with panels open, `trailDensity` at 24 (base 8), the sun knobs at roughly
double base, and `physicsTimeScale` at **4** — which banks four seconds of sim
per real second and multiplies the drain cost of every step. Rough path back,
all knobs, no code: 33.9 → ~17.6ms. Unconfirmed; that is the next capture.

---

## Tree state

131 JS modules, 33 panel JSONs. All modules pass
`node --input-type=module --check`, all JSON parses, **zero dangling imports**.

---

## Open, and what to do first

1. **Strip the hunting rig and recapture.** Panels closed, `physicsTimeScale`
   back to 1, `trailDensity` and the sun knobs to base, at the reduced
   resolution. Read `verdict` (should now say `OUR JS`) and what
   `render.drawAll`'s children look like when nothing is over-driven. This is
   the first honest baseline the project has ever had.
2. **Then gravity.** 106ms at 94 bodies, and the only thing between here and
   the prime goal once the floor is understood. Export
   `PhysicsCounter.gravityGridSamples` vs `gravityChecks` first — the code
   already counts both. Grid samples ≈ particles means a TUNING problem;
   near-zero samples with huge checks means the grid is asleep and it is a BUG
   worth 10×.
3. **Then the atlas slot pool.** Designed, not built — see the TODO.
