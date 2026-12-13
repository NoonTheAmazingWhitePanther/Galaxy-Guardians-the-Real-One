# Session Summary — 2026-07-27

**GG432.** A tidy-up that turned into the session where the engine learned what
its own numbers mean.

It began as "close the little things first, maybe they are already done — double
check." That instruction was the most valuable one in the session, because **four
of roughly twenty small items were not what the tree said they were.** Two were
already finished, and two were wrong as written and could not be built at all.
Checking cost minutes; building either of the impossible ones would have cost a
day and produced a broken physics engine.

The arc: nine one-line fixes → four mechanical ones → six that needed thought →
five device tests turned into single taps → and then, from a question about grid
maps, **a declared scale** (this is our Sun, exactly), **per-cell sleep** (a
million float ops a second reclaimed), a **fifth rung on the accuracy ladder**,
and **the pixel verse**.

---

## 1. THE DOUBLE-CHECK — what the tree got wrong

Four items out of ~20 were misdescribed. The pattern is worth naming because it
will recur: **a todo written at the moment of discovery is a snapshot, and code
moves underneath it.**

| item | tree said | reality |
|---|---|---|
| bake-sweep task 3 | open | **done** — `BodyGlowBake` shipped with byte-exact fallbacks |
| three shadowed hotkeys | live collision table | **gone** — `bu_button-definitions.js` deleted; no button owns a hotkey |
| 59 dirty-write sites | needs a sweep | **already clean** — all 66 read; every per-frame write correctly gated |
| Connection Mark `?` count | drive it to zero | **already zero** — all 26 droplist entries carry a probe |
| `cacheDirtySubsteps` | "pure perf win, no behavior change" | **impossible** — see §2 |
| knob-list "slider-only rows" | extend the harvest | **no `slider` row type exists** — the real gap was 9 knobs in two other shapes |

Also stale: `js/shading/` and `js/shading/shaders/` were described as empty
reserved folders. **Neither exists.** Git does not track empty directories, so a
reservation that is only a folder cannot survive a clone — it was never really a
reservation. `tools/NEW-TREE.md` still promises them.

---

## 2. `cacheDirtySubsteps` — the item that could not be built

The todo read: *"still global… pure perf win, no behavior change. Dormancy
already hands out the hot/cold verdict."* Every clause of that describes a
per-body knob. It is not one.

`config.SUBSTEPS` is the **outer loop of the entire tick** (`ph_tick.js:539`).
Every body is advanced inside each substep, and `interBodyCollisions()` fires
once, on the last substep, across all of them (`ph_tick.js:666`). Substeps are
the shared **time resolution of one coupled solver pass**, not a per-body budget.

Giving body A four substeps and body B two would have bodies at *different
sub-times colliding with each other*. That is not a free win — it is an
approximation of the physics itself, a §13 ladder rung requiring declaration and
measurement, and it breaks the collision pass's one standing assumption on the
way through.

Rewritten in `to_core.md` rather than attempted. The available move, if the
intent is "spend less on cold futures," is to skip cold bodies from the ghost
tick entirely — which overlaps Cohort Leap and should be checked for collision
with it before a third mechanism is built alongside.

---

## 3. THE SUN PANEL WAS LYING

`sunBake` registry said 1, `re_sun.js` passed 0. `sunTentacles` registry said 18,
call site passed 6.

`ManualOverrides.get()` returns the **caller's** fallback whenever `isManual` is
false — so the engine ran 0 and 6 while the SUN panel, which reads
`ManualOverrides.<key>.value` directly, displayed **1 and 18**: the exact values
the todo records as *already fixed*. Anyone A/B-ing the sun from that panel was
reading pre-fix numbers.

This is the fourth instance of the same defect (after `dormancyStage2` and
`queOpsBudget`). It is now audit 3 and runs in one command.

---

## 4. THE PANEL THAT WAS NOT A PANEL

Two duplicate JSONs, and the two halves had different answers:

- `pa_queops-core-copy.json` was a **strict subset** — 20 lines against 44,
  nothing unique. Deleted, zero loss.
- `pa_physics-1.json` was **not** a subset. It held three rows the real panel did
  not — a `— spring solver —` divider and button rows for `springSoA` and
  `springFastLen` — and it was the **only panel home either knob had.**

Both carried `id: physics` with no `page`, so one silently won and the loser's
rows vanished.

**The lesson outlives the fix.** The coverage audit reported 113/113 and later
143/143 as clean while those two knobs were unreachable, **because it counted the
broken file.** An audit that reads every file on disk cannot see which file the
loader honours. A file on disk is not a panel. Audit 2 now asserts unique ids and
a declared page.

---

## 5. TWELVE ORPHANS, ONE RESCUE

An import-graph sweep that counts bare side-effect imports found **12 unreachable
modules**, not the 5 the old sweep tracked. Eleven were deleted.

**`co_quality-ladder.js` was pulled back off the delete list**, and it was the
most important decision of the session. It is the executable form of `rules.md`
§13, and §13 asserted in the present tense that *"consumers gate on it rather
than hard-coding thresholds."* **There were none.** The law was written, the
executable form was written, and the consumers were never built — deliberately,
as `th_predictive-nova-and-the-accuracy-ladder.md` says outright.

It is a **foundation, not a corpse**, and those two look identical to an import
graph while being opposites in every way that matters. `audit.mjs` now carries a
`KNOWN_UNWIRED` list where the difference is *declared*, with the condition for
removal attached so the list cannot become a place where dead code hides.

---

## 6. THE SCALE — what one pixel IS

The engine has always run real Newtonian mechanics (`v = sqrt(GM/r)` at
`ph_creation.js:162`). What it never declared was what its numbers **mean**.

The first derivation used metres-per-pixel `L` and kilograms-per-mass-unit `K`
and hit a wall: density is **scale-invariant**, `ρ = Gₑ·Mₑ/(G·(4/3)π·Rₑ³)`, the
`L³` cancels. It came out at 5.675×10⁹ kg/m³ — white-dwarf territory — and the
conclusion looked inescapable that a real Sun required changing a physics
constant.

**That conclusion was wrong, and the error is the session's best lesson.** It is
a pure §18 failure: a measurement taken with a variable held fixed that had no
business being fixed. **Time was never declared**, so it was silently assumed
1:1. Restore it and

> ρ = Gₑ·Mₑ / (G · **T²** · (4/3)π · Rₑ³)

`L³` still cancels. **T² does not.** Time is the free dimension and it is the one
that sets density. The engine was never wrong — it was **under-specified**.

`js/core/co_scale.js` derives all three live:

```
METRES_PER_PIXEL  = R_sun / SUN.radius        (the sun is the ruler)
SECONDS_PER_ENGINE_SECOND = sqrt(Mₑ·Gₑ·L³ / (G·M_sun))
KG_PER_MASS_UNIT  = Gₑ·L³ / (G·T²)
```

At any `SUN.radius`, **mass, radius and density all land at 0.0000% error.** The
star is always our Sun by construction. Orbits verified: Mercury 88.0 d, Earth
365.2 d, Jupiter 4336.1 d against 88.0 / 365.3 / 4332.6.

What `SUN.radius` actually controls is **metres per pixel**, and therefore what
can be *represented*. At 240 px, Earth is 2.2 px — sub-mesh, unsimulatable. At
**2949 px**, Earth is 27.01 px and meshable, 1 px = 235.91 km.

**Not flipped.** `SUN.burnRadius` is 1200, so at 2949 the burn zone sits *inside*
the star, and the camera clamp (±radius×6) would exceed the map anchor span. Both
are reported by `geometryWarnings()` rather than silently retuned. That is a
gameplay decision and the POCO's vote.

---

## 7. PER-CELL SLEEP — a million ops a second

THE IDLE LAW slept a renter only when *entirely* empty. One planet woke the whole
lattice: decay walked every cell of every channel every tick, and `_smooth()`
box-blurred cols×rows×channels. Measured across the eleven renters at res 0.25
with a **single body in the world**: ~**1,012,000 float ops per second**, nearly
all of it averaging zero with zero to get zero.

A conservative live bounding box now covers every non-zero cell. Writes expand
it; decay walks only it; smoothing walks it plus a halo as deep as the pass
count, because a box blur migrates energy one cell per pass.

**One body on a 125×125 grid: the blur touches 25 of 15,625 cells. 0.2%.**

Differential-tested against the original full-grid algorithm — 80 steps, random
deposits, moves, retires and radius pulses, at smoothing 1 and 2. **Max
difference 0.0000.**

A bug was introduced and caught during the work: the multi-pass ping-pong ended
with `smoothed.set(dst)`, copying the **whole** scratch buffer including regions
last written under a different rect. That would have stamped staleness over cells
meant to be zero and read as a field that remembers where planets used to be. It
affected only the two `smoothing: 2` renters — `novaFields` and `forceField` —
which is exactly the kind of thing that ships quietly. Now a rect-limited copy.

---

## 8. COMMIT — the fifth rung

Noon's insight: a sufficiently good prediction changes the **question**. Once a
pair is known to meet at tick T, there is nothing to ask until tick T. The check
is not made cheaper; it is made **unnecessary**. Currently `interBodyCollisions()`
asks *"are you touching yet?"* of every pair every tick — 44,850 pair tests at
300 bodies — of bodies that will not touch for four hundred ticks.

§13's four rungs all answer *may I SHOW this stand-in?* Being wrong is cosmetic.
The new question — *may I stop TESTING and schedule it?* — is **causal**. Bodies
interpenetrate; a nova fires where nothing hit. A strictly more dangerous
decision takes a strictly higher bar:

> **P ≥ 0.90 → COMMIT.** Assume it, schedule it, sleep the pair.

`committable()` is its own method rather than a mode string, so every site that
removes a safety check on the strength of a prediction is findable in one grep.
0.90 is a **declared conservatism**, not a derived number.

Also fixed: `TWEEN` was **0.50 — identical to `ARCADE`** — with a comment naming
a `TWEEN_FLOOR` that never existed. It was the tween band's *ceiling* wearing the
band's name. Now 0.25; five distinct rungs.

### THE UNIT LAW

`co_event-schedule.js` stores **ticks** and derives **ms**. Three clocks now
exist and only two are invariant:

| clock | invariant under speed change |
|---|---|
| sim ticks | yes |
| real seconds (`co_scale.js`) | yes |
| **wall ms** | **no** |

Storing ms would look natural — *"collision in 40 ms"* is how you say it aloud —
and would void every prediction the instant `physicsTimeScale` changed, which is
precisely when the system does the most work. Verified: the same event reads
200 ms at x12 and 2400 ms at x1, tick unchanged.

**Corridor invalidation is not built.** A prediction between A and B holds only
while nothing else touches either; the guard is the map system's per-cell sleep,
an O(corridor) occupancy test against a lattice already awake. It waits on a POCO
reading, so the module removes no check today and cannot regress anything.

---

## 9. THE PIXEL VERSE

Built from measurements, and two of them contradicted the obvious approach.

```
1M bytes, saturating +20:
  32-bit word copy ........ 0.49 ms   ← 5x faster than any byte path
  1-operand LUT ........... 2.32 ms
  native clamped array .... 2.37 ms
  2-operand LUT (64 KB) ... 2.65 ms   ← SLOWER; exceeds L1
  Math.min explicit ....... 3.19 ms   ← slowest; the branch costs

one 64x64 stamp:
  .set() row copy ......... 0.0686 ms ← 15x faster; native memmove
  manual 32-bit loop ...... 1.0050 ms
  alpha blend, per byte ... 1.9264 ms
```

**The byte-table instinct is right at 256 entries and stops at 65,536.** A 256-byte
LUT sits in L1 forever and ties with native arithmetic while doing arbitrarily
complex work. The 64 KB two-operand version loses to the arithmetic it was meant
to replace. Same L1 boundary as the RPU note, at the scale where it works.

`Uint8ClampedArray` saturates on assignment — free, and faster than `Math.min`.

**The correction that matters:** `ImageData` is **not a live view of the canvas.**
It is a separate CPU buffer with no GPU binding. Writing to it changes nothing on
screen until `putImageData`. So "implant once, upload once" is not achievable on
the CPU path — any pixel that changes visually needs an upload that frame.

The instinct splits cleanly, and both halves are real:

- **Rasterise once** — correct and valuable. Computing *what* a planet's pixels
  are happens once; after that it is memory movement.
- **Upload once** — achievable only via GPU residency (`drawImage` on a cached
  sprite), which is what DotAtlas already does.

Hence the fork, and hence the button.

---

## 10. THE RENDER PATH — a switch, and a school

`renderMode` (0 = graphic / GPU, 1 = software / pixel verse), a placeable
**RENDER PATH** trigger, and a three-way shootout:

- **A** `drawImage` × N, no upload
- **B** stamp all, one union upload
- **C** stamp all, N disjoint uploads
- plus CPU-stamping alone, so **B − cpuOnly isolates the upload**

It reads out whether the driver charges by **area** (dirty rects pay) or **per
call** (batch instead), at 10 / 30 / 100 bodies — because the two paths scale
differently and one count can make either look like the winner. **The crossover
is the finding.**

Neither path is "the fast one." That is the entire point of having the switch,
and it is the shortest honest lesson in GPU blit versus CPU rasterisation the
project can offer.

---

## 11. THE AUDITS BECAME ONE COMMAND

`node scripts/audit.mjs` — **8 audits, all passing.** Three were hand-typed
Python; five are new, and each new one exists because an older one had a blind
spot.

1–2 panel declarations (unique id, declared page, 144/144 coverage) · 3 registry
vs call-site defaults · 4–5 the import graph, with `KNOWN_UNWIRED` · 6 MsProbe
nesting · 7 recipe verbs and knob references · 8 the scale's source stamp.

Regression-tested against the pre-fix tree: it reproduced **every finding of this
session unaided.** Audit 7 caught a bug in this session's own work — a recipe
naming `phosphorMode`, a knob that does not exist — which would have failed on
the POCO, mid-session.

---

## 12. THE POCO SESSION, AS TAPS

Six queued device tests became one tap each. The backlog was long not because the
tests were hard but because each meant typing a dozen commands into a phone-sized
textarea while a benchmark ran. **A test that is hard to run is a test that gets
reasoned about instead of run** — which is how PRIME 2 came to be closed on
evidence that turned out to be void.

`honest-baseline` (first — everything before the residue purge came off a
different engine) · `trail-test` · `gravity-near` · `grid-pitch` · `atlas-blit` ·
`render-path`.

`trail-test` gained a second leg while being written: `trailEnabled` prices the
whole pass, `trailGlowDepth` only the decoration. One leg would have said the
trail is expensive without saying whether to optimise it or delete the glow.

---

## What shipped

**New:** `co_scale.js` · `co_event-schedule.js` · `re_pixel-verse.js` ·
`scripts/audit.mjs`

**Changed:** `co_governor.js` · `co_config.js` · `co_quality-ladder.js` ·
`ma_map-rule.js` · `re_bodies.js` · `de_export-config.js` ·
`de_draw-call-counter.js` · `ma_knob-list.js` · `ma_ai-recipes.js` ·
`de_ai-console.js` · `in_droplist.js` · `in_virtual-keyboard.js` ·
`co_ms-probe.js` · `ma_aims.js` · `pa_physics.json` · `pa_surface.json` ·
`index.html` · `styles.css` · `rules.md` · `readme.md`

**Deleted:** 11 orphan modules · 2 duplicate panels · `docs/stuff/TODO.md` ·
`js/monetization/`

**Verified:** 146 files parse · 8/8 audits · dangling imports 0 · knob coverage
144/144 · knob mismatches 0 · 14/14 pixel-verse tests · differential map test at
0.0000 difference.

---

## The three open calls

1. **§30 ONE GRID vs FUN** — the sequencing question that gates everything.
2. **The six `toggle` knobs** — KNOBS or TRIGGERS? `ma_knob-list.js` says a knob
   is a continuous manual, which reads as an answer; today they appear in
   neither tab.
3. **`SUN.radius` → 2949** — and with it `burnRadius`, the camera clamp, and the
   map anchor span.

## The one reading that unblocks the most

`render-path` on the POCO. It decides the pixel verse, the atlas question, and
whether `renderMode` should auto-flip at a body-count threshold — three
architectures waiting on one tap.
