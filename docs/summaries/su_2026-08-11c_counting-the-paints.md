# 2026-08-11 — Counting the paints

*SuperHorsePirate 1.010 → 1.011 · ordinal 21011 · era 2*

Six stages, one thread. The engine was given a number it had never had, and
almost everything after that is the consequence of being able to see.

**The thread:** every defect below was already present and silently harmless
because nothing could measure the paint rate. Counting paints made four
separate lies fall over in sequence. That is what a measurement does — it does
not fix anything, it makes the existing wrongness unable to hide.

---

## 1 · The counter (Goal: none — the precondition for all of them)

`realFps` counted rAF callbacks. It was a vsync counter wearing an fps name,
and it read ~60 whether the screen was served 60 frames or 6. `virtualFps`
extrapolated from `RenderGov.frameSkip`, which gates nothing while
`USE_LEGACY_SKIP` is false. The Piano's `Presented` was arithmetic off the
mask. **Nothing in the engine measured the paint rate.**

- `FpsCounter.paint()` is the only paint signal, called from the draw block.
  `paintFps`, `avgPaint`, `totalPaints`, `paintFraction` are counted.
- `realFps` → `vsyncFps`. The name was the lie. Only read site was
  `pa_fps.json`.
- `markRendered(t)` moved to the **end** of the draw block. The argument is
  still `t` — the beat being served is chosen at frame start and must not
  shift — but the record is written only if the draw completed. ADAPT, M1 and
  RED all read that ledger, so all three were steering on intent.
- The Piano prints **Presented** (counted) beside **Expected** (the mask's
  arithmetic, formerly called Presented). The gap is the reading.

Unit check: 61 vsync callbacks under a 1-in-4 mask → `paint 15`, fraction
`15/61`.

## 2 · The rate (Goal 1)

`fp_screen.md` states the intent plainly: *"so the Piano can present as though
the display ran at any rate between 15 and 240 Hz."* It was never wired. The
top line wrote `screenTargetFps` → `effectiveHz` → `setSlots()`, which sets
the **number of keys**. The beat came from the `pulseHz` ladder, whose lowest
rung is the panel rate — so there was no rung below 60 and `beatDue` was true
on essentially every callback. **Selecting 30Hz still painted 60.**

The beat is now spaced by the slot count: one key is one beat, one second is
exactly `slots` beats. `ladderHz` keeps the ladder readable and off the beat.

| H | beat | paints/sec | +0.4ms jitter |
|---|---|---|---|
| 60 | 16.7ms | 60.0 | 60.0 |
| 30 | 33.3ms | 30.0 | 30.0 |
| 15 | 66.7ms | 15.0 | 15.0 |
| 45 | 22.2ms | 45.0 | 45.0 UNEVEN |

Rate = H × keysOn/slots, exactly: H=60 1-in-4 → 15/sec, H=20 1-in-2 → 10/sec.
Rates that do not divide the panel are printed UNEVEN rather than snapped away.

### The half-vsync tolerance — the defect the counter found first

At H=60 the first run returned **53.5 paints/sec**. `floor((t−t0)/interval)`
with the beat grid and the vsync grid at the same frequency: a beat landing a
microsecond after the callback reads as a *later* beat and is skipped. Under
0.4ms of realistic callback jitter it drops **26% of beats** — a 60Hz target
quietly delivering ~44fps. **This was not introduced by any change here**; it
has always been in `beginFrame`, and nothing could see it. Fixed with one
shared `_beatAt(t)` so `beginFrame` and `markRendered` cannot read different
clocks.

## 3 · The budget (Goal 2)

Most of it arrived free with stage 2, since the budget already read
`this.interval`. QueOps was already sliced correctly — once per callback with a
hard 12ms ceiling, so a 66ms window is never a 66ms block.

What broke was the ledger:

- **Headroom learned on every callback.** A skipped one finishes in
  microseconds and reported the whole window as spare. Below 60 that is most
  callbacks, so it read ~100% idle while the paint was struggling. It now
  learns only on frames that drew.
- **Two overruns, two questions.** `overruns` = the paint blew its own 1000/H
  window. `slotOvers` = the callback blew its vsync slot, a lost *callback*
  (input and physics lose a turn), not a lost paint.
- **Denominators follow numerators.** Overruns are a share of `paints`,
  slot-overs of `frames`. The old division made the rate look 4× better at H=15.

| | paints | overrun | slot overs | headroom |
|---|---|---|---|---|
| H=60, 8ms | 180 | 0% | 0% | 52% |
| H=60, 25ms | 180 | 100% | 100% | 0% |
| H=30, 25ms | 90 | 0% | 50% | 25% |
| **H=15, 25ms** | 45 | **0%** | 25% | **62%** |
| H=15, 80ms | 45 | 100% | 25% | 1% |

Row four is the point. A 25ms paint at H=15 is healthy. The old ledger called
it a 100% overrun and `ResolutionGov` would have dropped resolution to fix a
problem that did not exist. `ResolutionGov.budgetMs` now reads `effectiveHz`,
and its `Math.max(30, …)` floor is gone with it.

## 4 · The animation (Goal 3a)

`_framesFor` divided the loop by `effectiveHz` while `AnimOps` advances per
rAF callback. Those agreed only while the present rate could never fall below
60 — which stage 2 changed. The strip shortened with H while advances stayed
at 60.

| TICK, 2-second loop | H=60 | H=30 | H=15 |
|---|---|---|---|
| before | 4 loops/8s | 7 | **15** |
| after | 4.000 | 4.000 | 4.000 |

**A two-second animation played in half a second at H=15.**

Two valid fixes existed. Moving `anim.tick` inside the draw block worked, and
so did leaving it outside and pacing the step by the panel rate. `check-animops`
§9 calls the placement *"the gate that matters most"* — a standing ruling — so
the move was reverted and the arithmetic corrected instead. Strip length is now
genuinely `duration × H`, with every baked frame presented exactly once.

## 5 · The census (Goal 3b, measured not enforced)

Reading the two existing budgets changed the plan. `em_budget` and `_framesFor`
**already** implement the lever order: frames are protected, resolution gives
way. The policy was not missing. The **total** was.

`co_atlas-ledger.js` reports and decides nothing. Writing an allocator that
reassigns bytes before anything knows the sum is the empty-dataset false PASS
in a new costume.

Then `check-atlas-census.mjs` found the census itself was wrong. Eight surfaces
were wired; a scan for canvas allocation found **26**. A ledger cannot audit its
own silence — an allocator that never reports is invisible to every reading of
the total, and the total looks *healthiest* when the biggest claim is missing.
The other 18 are a named `UNCOUNTED` debt list, printed every run, and a wired
file must leave the list or the gate fails. Proven to fail three ways before
shipping.

Coverage prints on every run: **`8/26 — totalMB is a FLOOR, not the figure.`**

## 6 · The billboard ladder, and the churn under it

**The question that started it:** why is DotAtlas 512×512 per planet? It is not.
512 is the clamp. At the default `cam.zoom` of 0.08, 160 planets cost **1.0MB**.
The 160MB figure quoted earlier in the session was arithmetic off the clamp and
should have been computed before it was said.

Computing it exposed the real fault. `DENSITY_RUNGS` was linear-ish with a floor
of 0.25 — twelve times what the default camera asks for:

- at zoom 0.08 dpr 1 a sprite carried **9.8× the pixels** the screen could show
- dpr 1 and dpr 2 were **indistinguishable** at the default view; both snapped
  to the same floor rung, so the POCO's second pixel bought nothing
- nearest-rung snapping could land **below** the need — 0.56× at zoom 2 dpr 2 —
  a quality loss nobody declared and nobody could see

**Noon's declaration:** *this is a reduction of computing power, not of quality.*
Made executable as a √2 ladder that rounds **up**. Swept across zoom 0.01→4,
dpr 1/2/3, billboardScale 0.25/1/2: minimum density/need ratio **1.0002**.
Undersampling is unreachable.

| zoom · dpr | old | new | |
|---|---|---|---|
| 0.08 · 1 | 2.53MB | **0.33MB** | −87% |
| 0.08 · 2 | 2.53MB | **1.29MB** | −49% |
| 0.25–1 | — | — | 0% |
| 4 · 2 | 126.3MB | 154.2MB | +22% (quality restored) |

The default view drops **8× on dpr 1**, which is exactly the cheap-device case
this project exists for.

The 512px clamp is now the only place undersampling survives, so it is counted:
at zoom 1 dpr 2 it truncates **72 of 160** sprites, at zoom 4 dpr 2, **144**.
A declared ceiling may win; it may not win quietly.

### The reallocation storm

Packing sprites into a shared atlas was the plan. Measurement killed it as the
first move and found something larger.

```js
} else {
  cache.billboardCanvas.width = size;   // same value
}
```

Assigning `.width` resets and reallocates the backing store **even when the
value is unchanged** — that is the spec. Written as a cheap clear, it was
buying a clear at the price of a full allocation, on **every refresh of every
body**. Hot bodies have `REFRESH_HOT_MS: 0`, so they did it every frame.

One pinch, 0.08 → 1.0 → 0.08, dpr 2, 160 bodies, 88 frames:

| | allocations | churned | retained |
|---|---|---|---|
| before | **14,080** | **3,260MB** | 1.38MB |
| after | 1,568 | 260MB | 2.11MB |

**−89% allocations, −92% churn, for +0.73MB retained.** Both constants were
swept, not guessed: `HOLD_EAGER_BYTES` at 1MB gives fewer allocations *and*
less retained memory than at 64KB.

Two correctness consequences: a held canvas is not a fresh one, so the sub-rect
is cleared explicitly; and the blit moved to the 9-arg form reading
`cache.bakeSize`, because reading `bc.width` would blit the empty margin as if
it were the body and the planet would shrink inside its own footprint.

**I was wrong twice on the way here** and nearly reported a false negative — the
first comparison modelled the old path as "reallocate when the size changes",
which understated it by 9×. The correction is the whole finding.

---

## Gates

Ten gates, **5/5 consecutive clean runs** at close. `check-atlas-census.mjs` is
new and proven able to fail three ways.

```
check-boot-graph        6/6 entry graphs
check-free-names-ast    451 files · 0 free names · 0 parse failures
check-bake              19 PASS · 0 FAIL
check-anchors           70/70 · 0 broken
check-animops           28 PASS · 0 FAIL
check-red               48 PASS · 0 FAIL
check-auto-m1           20 PASS · 0 FAIL
check-lane-adapt        35 PASS · 0 FAIL
check-the-check        543 PASS · 0 FAIL
check-atlas-census      31 PASS · 0 FAIL  (8/26 allocators, 1 exempt)
```

`acorn` was absent from the container and installed with `--no-save`; the repo
is untouched.

## UNKNOWN

On the first three-run chain of the four adaptive gates, **run 2 produced no
output** — a failure that could not be attributed. It did not reproduce in 48
single runs, 8 chains, or the 10 full-suite runs after. Recorded as UNKNOWN, not
as noise. It is the exact signature the one-run law exists for.

## Rulings owed

1. **`ResolutionGov`'s signal axis.** The budget is now right; the axis is still
   callback spacing, not painted-frame work. The honest signal is
   `RenderPulse._renderCost` vs `interval`, but importing RenderPulse into a
   module the `co_governor` barrel re-exports risks a cycle. Options: pass
   `shouldDraw()` into `tick()`, or hand it `_renderCost` from the frame step.
2. **`anim.tick` placement.** The alternative — advancing only on presented
   frames — measured equally correct and saves the tick on skipped callbacks.
   `check-animops` §9 currently forbids it.
3. **Goal 3c against the existing code.** "Halve the Hz if it does not fit"
   contradicts both budgets, which refuse to cut frames and cut pixels instead.
   Neither was changed.
4. **The 18 uncounted allocators.** Each needs a call: persistent bake, or
   per-frame scratch that joins `EXEMPT` with a stated reason. `ui_bake.js`
   first — `Bake.layer` is used engine-wide.
5. **The atlas ceiling.** 96MB is declared, not measured. No safe probe exists
   that does not cross `re_pixel-verse`'s no-`getImageData` law. **The POCO has
   to vote.**

## Not done

- **Packing** (step 2 of the billboard work). The churn that justified it is
  gone for twenty lines. What remains is object count (160 → 5–28 surfaces) and
  source-bind locality, both unmeasurable from here. The decisive POCO test:
  160 planets, pinch across rungs, watch `dotatlas.captureSprite`. If the cost
  collapses, packing is chasing the remainder. If a floor stays, that floor is
  the bind cost and packing is justified.
- **The mip pyramid** (Goal 3e) and the broker acting on the census (3b→3d),
  both blocked on rulings above.

## ru_09 — I searched the wrong repo, for the whole session

Eleven modules were reported all session as having no `.md` sibling, and six
stages of work were labelled structure-only on that basis: `co_render-pulse`,
`mn_loop`, `re_renderer`, `re_accumulator`, `gv_screen`, `gv_render`,
`de_fps-counter`, `co_anim-ops`, `re_sun-atlas`, `re_dot-atlas`,
`re_dot-atlas-renderer`.

**All eleven were present in the docs repo, which was uploaded at the start.**
`ru_07` says plainly that `js/**.md` lives in DOCS and `js/**.js` in WORK. I
searched WORK only and read the absence as a finding rather than as my own
omission. `ru_09` has been corrected to require searching both members before
a gap may be declared.

Nothing built this session contradicts the prose — `co_render-pulse.md`'s
`debugInfo` note already anticipates a grid slower than the panel and labels it
UNDER — but the work was done without checking, which is the part that matters.

### And a worse one, at close

`gen-comment-split.mjs --write` was run across the whole tree. It builds a `.md`
from the prose **currently in the `.js`**; the docs copies are the accumulation
of many sessions. It produced 414 siblings **shorter than their canonical
counterparts in 413 cases** — `co_render-pulse.md` 380 lines → 119 — and
stripped the source comments on the way out (`co_render-pulse.js` 345 → 305).

Had that shipped and been merged, **36,488 lines of prose would have been
replaced by a fraction of themselves.** Caught by diffing the two repos while
answering "what about the docs zip". Reverted from
`archive/2026/2026-08-11_comments-preSplit/`, then that archive removed as an
orphan of my own change. Sources verified byte-identical to the 1.010 upload
except the 19 files this session touched plus `co_atlas-ledger.js`.

`ru_09` now carries: **run the generator for a module that has no sibling,
never across the tree.**

### Owed

The eleven siblings are **stale, not missing.** 1.011 rewrote the beat, the
counter, the ledger, the play step and the density ladder; the prose still
describes `pulseHz` as the rate mechanism and `realFps` as the frame rate.
That is prose work in the DOCS repo.
