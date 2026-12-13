# GG435 — THE INSTRUMENT SESSION

**Session 7 · 2026-07-29 · two files changed · eleven runs on the POCO**

---

## S.0 — WHAT THIS SESSION WAS

It opened as a knob-tuning session and became an instrument-building session,
because the first thing measured was the measuring.

**321 transcript lines produced 22 lines of surviving finding — 7% signal.**
The waste did not come from steps that failed. It came from steps that
**succeeded under conditions that made their numbers meaningless**, and printed
clean, confident, correctly-formatted results while doing it.

Four separate false positives were recorded and later killed. Every one of them
died to a better measurement, not to a better argument.

---

## S.1 — THE FOUR FALSE POSITIVES, AND WHAT KILLED EACH

| claim | verdict at the time | what killed it |
|---|---|---|
| `queOpsGateMode` A faster | "A is faster" | 0.56ms delta; same-knob repeat spread was 0.38ms |
| `physicsSubstepsLive` +6.3% | "B is faster" | grid came online mid-test; leg A ran legacy, leg B ran grid |
| `renderMode` −8.66ms | "B is faster" | order reversal: same value produced an 8.3ms spread |
| `springFastLen` −5.37ms | "most promising lead" | cold re-run: **direction flipped**, −0.96ms the other way |

The `renderMode` case is the instructive one. Four legs ran in this order —
0, 2, 2, 0 — and produced 62.99, 55.59, 54.90, 54.69. **The largest variance in
the dataset came from the knob not changing.** It was a settling transient
decaying across all four legs, and it had been read as a knob effect three
separate times across two sessions.

---

## S.2 — THE ROOT CAUSE FOUND IN THE SOURCE

`ma_gravity-field.js:181` — `gravGridMinBodies` defaults to **80**. Below that
the grid calls `_sleep()`, which clears `_front.ready`, which clears
`GravityField.active`.

Four `warm` calls at 37–40 bodies waited for a flag that was never going to
flip, and the console reported `COLD … Try: warm 480` — advice to wait longer
for a grid that was **asleep on purpose**, because down there the legacy loop
with its distance cull is genuinely cheaper.

The grid has **five** states, not two: OFF / EMPTY / SMALL / WARMUP / GRID.
Three of them are correct-and-quiet. Only WARMUP is the poison case. Collapsing
all four into the single word COLD is what cost the evening.

---

## S.3 — THE THERMAL LAW (the session's largest finding)

Three identical `curve physicsSubsteps` runs:

| run | intercept | slope | floor | resolves |
|---|---:|---:|---:|---:|
| 1 (warm) | 22.33 | 5.151 | ±1.80 | 3.60ms |
| 2 (hot) | **25.49** | 5.450 | ±4.74 | 9.48ms |
| 3 (rested) | **22.23** | 5.475 | **±0.69** | **1.38ms** |

The intercept rose 3.2ms under sustained load and **returned to 22.23 after
resting**. The slope held across all three: mean 5.359, sd 3.4%.

**A rested POCO resolves 1.38ms. A hot one resolves 9.48ms. 6.9×.**

Two curves back to back took the floor from ±1.02 to ±6.18 in about 45 seconds
of measuring. **You get roughly one good curve per cooldown.** Heat is the
binding budget on this hardware, and it was invisible in every single run taken
in isolation.

---

## S.4 — THE MEASURED MODEL

**`frame_ms = 22.2 + 5.48 × physicsSubsteps`** at 120 bodies, world 0.5, cold.
R² 0.9998, max residual 0.25ms, replicated three times.

An earlier blocked A/B gave slope 7.434. That was wrong and the error is
instructive: with only two points, and an n=8 leg running 19 seconds at maximum
load while the n=4 leg ran 19 seconds at moderate load, **the two points had
different intercepts** and the drift was absorbed into the slope.

### The vsync cliff

At 60Hz the only frame times that exist are **16.7 / 33.3 / 50 / 66.7ms**.
Reducing milliseconds is a slope; reaching 60fps is a cliff.

The base is 22.2ms — **past the cliff with zero physics**. Corroborated
independently: the empty screen measured an 18.5ms period with only 6.3ms of JS.

| substeps | 120 bodies | 160 bodies |
|---|---:|---:|
| 1 | 27.7 | 29.5 |
| 2 | 33.2 | 36.8 |
| 4 | 44.1 | 51.4 |
| 6 | 55.1 | 65.9 |

**160 planets at 30 constant fps is reachable today** — 1 substep, 29.5ms.
**60 constant is not reachable on this device at any body count.**

---

## S.5 — WHAT WAS MEASURED AND SURVIVED

**`renderScale` 0.5 → 1 is free.** Curve: 54.15 vs 53.58 against a 1.39ms
floor. Two probes confirm the mechanism — buffer 360×682 → 720×1364, exactly
4× the pixels:

| | scale 0.5 | scale 1 | Δ |
|---|---:|---:|---:|
| `render.drawAll` | 6.953 | 6.873 | −1.1% |
| `render.drawAll.bodies` | 3.148 | 3.245 | +3.1% |

**Render is blit-bound, not fill-bound.** The baked sprite atlas means cost is
set by how many bodies are drawn, not how many pixels they cover. Quadrupling
the pixel count does not touch it. `renderScale 2` is a genuine cliff at
+23.28ms — that is supersampling past native, and the usable range is 0.25–1
flat with a wall at 2.

For the equity premise this is the strongest evidence the project has produced:
**the cheap phone renders at full device resolution and pays nothing.**

**`sunGravMap` is a pessimisation.** 52.02 (analytic) vs 53.75 (map) at ±0.40
noise — the map costs **1.73ms**, 4.3× the floor. The counters say why:
`map 2796 / exact 2910`, so it covers 49% of particles and the other half pays
the lookup *and* the analytic path. It also holds **576KB** the `smooth` audit
already flagged as never written.

**`gravGridCols` is a flat basin.** 48–80 indistinguishable; 32 is +4.6ms,
96 is +2.0ms. The `cd_physics` prediction that n=96 would multiply gravity by
four was wrong: memory ×4, time roughly flat.

**`physicsSubstepsLive` is correct and idle.** Proven wired: knob 0 →
`config.SUBSTEPS` stays 6, knob 1 → becomes 12. It was a no-op at chaos ≈0.17
only because the governor's target already equalled the config value. The doc's
"dead on the live path" is stale — that fix landed.

---

## S.6 — CLOSED. DO NOT RE-MEASURE

`physicsSubstepsLive` (correct, idle) · `springFastLen` (null cold; sign flipped
hot) · `renderMode` 0/1/2 (null under load; mode 0 marginally cheaper empty) ·
`physicsDampingPerTick` (null, twice, cleanly) · `queOpsGateMode` (false
positive) · `cacheQueGate` (null) · `gravGridCols` (flat 48–80).

**Still genuinely open:** `gravGridNear`. Two attempts, both under the floor.
`cd_physics.md` calls it "the single largest lever on the 54%" and it has never
once been measured.

---

## S.7 — WHAT WAS BUILT

**`de_ai-console.js`** — five defects fixed and six capabilities added.

- five-state grid reporting; `warm` refuses to wait for a sleeping grid
- `ab` brackets each leg's grid state and body count, voids on mid-test change
- verdict judged in **milliseconds against a measured floor**, not a fixed 1fps
- `curve` — N values **interleaved with rotating order**, fitted, with the noise
  floor derived from its own round spread
- `floor` — ten seconds to learn what the device can currently resolve
- `rest` — idles the engine (`physicsTimeScale 0`) and **verifies** by
  re-measuring
- `need<N>` as a **stopping rule**: ends the run when the interval clears the
  threshold either way, and says what would decide it when it cannot

**`de_ai-plan.js`** — NEW. A pasted list is not a queue of commands, it is a
chain of steps that inherit each other's preconditions. Steps depend on **facts**
(`bodies`, `gravity`, `precision`), not on line numbers. A failed step poisons
the facts it was meant to provide, and every later step needing one is skipped
**naming the step that cost it**. A step is judged by inspecting the world
afterwards, never by whether its function returned.

Ten steps with `warm` failing: 5 answered, 4 skipped with cause, 1 failed —
and `tree` and `smooth` still ran, because they never needed a stable gravity
path. That is the point of facts over line numbers.

### Errors made and caught during the build

Three shipped defects, all caught by testing rather than review: a
`Math.max(500, …) || fallback` where the fallback was unreachable dead code
(every sample silently got a 500ms box); an orphaned doc-comment opener; and a
`rest` that used `physicsFrameSkip` — which **banks** time at `main.js:1215`
rather than idling, so a 120s rest banked 120s of simulation and catapulted it
back, taking the floor from ±2.64 to ±4.08. Rest made the device worse.

---

## S.8 — DOC DEBT FOUND

`SDocs/code/cd_physics.md` is the best physics document in the repository and it
is **in the archived tree**. `docs/code/` holds only `cd_map.md` and
`cd_tree.md`. It needs moving, and five claims in it need correcting:
`physicsSubsteps` dead (wrong), SunGravMap as a cache (it is a pessimisation),
`gravGridNear` as the largest lever (never measured), n=96 multiplying gravity
by four (it does not), and the 133.8ms absolutes (now 54ms).

What it got right and is still owed: **four brackets inside `applyGravity`, one
per path.** Written before this session, still the highest-value reading in the
engine, and still the only physics work that costs no fidelity.

---

## S.9 — THE HANDOFF

The instrument is now trustworthy: eight consecutive legs at `live 100%`, both
null controls null, load pinned. That took three rebuild cycles and it is the
session's real deliverable — every knob verdict from here is worth more than
every knob verdict before it.

**GG436 opens on the four brackets.**
