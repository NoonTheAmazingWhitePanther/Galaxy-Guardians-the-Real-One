# Session Summary — 2026-07-26b

**GG431.** The session that stopped guessing. Screen rotation was fixed, an AI
CONSOLE was built so the POCO could answer questions directly instead of a
collaborator inferring from a zip, and then that console was used to take the
engine from **17.9 → 44.8 fps at zero bodies** and to measure, for the first
time in the project's life, **what happens when there are actually bodies in
the soft-body engine.**

The headline is not the fps. It is that **every performance belief this project
held was tested, and most of them were wrong** — including several the AI
asserted with confidence earlier in this very session.

---

## 1. THE ORIENTATION LAW — rotation, and the layout it was destroying

The HTML GUI did not re-lay-out on rotation. Three separate faults:

- `resize()` only ever resized the **canvas**. Widgets are absolute pixels
  baked once in `_render()`, which fires on page change — nobody told them the
  screen had turned.
- The resize event **lies on Android**: `orientationchange` fires before layout
  settles and `resize` fires repeatedly mid-animation. → **THE ROTATION
  SETTLE**, a 140ms coalescing timer plus `visualViewport`, so the work runs
  once on final metrics.
- **`_migrateCols()` was lossy.** Portrait is ~7×13, landscape ~14×5. It
  shifted columns by the delta and *clamped rows*. Rotate out and back: the
  delta undoes the columns but **not the row collapse**. One round trip
  permanently flattened a layout built over a session.

→ **THE ORIENTATION LAW**: one book per orientation. Own layouts, own debug
door, own column count — which also means `_migrateCols` only ever sees a
delta of 0 across a rotation, killing the lossy path *by construction* rather
than by patch. The legacy book migrates to PORTRAIT (the one-pager law is a
portrait law) and the old keys are left on disk as a backup.

`GuiEditor.onViewportChange()` and `GuiMaterializer.relayout()` are the two
doors; `main.js` owns the settle.

---

## 2. THE AI CONSOLE — closing the loop

A chat box placed like any other widget (`de_ai-console.js`, droplist entry
`ai-console`). It exists because of a specific failure: **an AI working from a
zip can only infer, and inference was wrong repeatedly.** The console makes the
loop *command in → the POCO runs it → one copyable block out.*

Design decisions worth keeping:

- **THE KEYS ARE THE VOCABULARY.** The piano row is not decoration — every key
  IS a verb and tapping types it. "A list of everything possible" is satisfied
  physically, thumb-reachable, nothing behind syntax you must already know.
- **Recipes are written in the command language, not JavaScript.** A recipe in
  opaque JS teaches nothing; you tap it and learn one button. `run` echoes each
  line before executing, so a chip is a lesson in the verbs beneath it — the
  same lesson for a human and for a model reading `recipes` over a wire.
- **Three keyboards for free.** The prompt is a native `<textarea>`;
  `in_virtual-keyboard.js`'s `_field()` already accepts it, Android drives it
  because it is a real field, desktop because it is an input. **Zero key
  routing was written and none should ever be added.**
- **THE ORIGIN LAW holds.** Every knob a measurement touches goes through
  `setMachine()` and is restored in `finally`. A trial value must never become
  a persisted preference.
- **THE TODO LIST.** Paste a whole plan, press RUN; it injects one line, awaits
  it *genuinely* finishing, waits the GAP, injects the next. Paste never
  auto-fires — a plan that runs itself is a plan you never got to check.
- **EXPORT beats COPY for long runs.** Android silently truncates large
  clipboard payloads, and a half-copied report is worse than none because it
  looks complete. A file is whole or it does not exist.

27 verbs, 16 recipes. `VERBS` is already an MCP tool schema in disguise — one
row, one signature, one description each.

---

## 3. THE FOUR WALLS — 17.9 → 44.8 fps at zero bodies

Every gain came out of `gap` and `lag`. **`js` never moved: 5.69 → 4.71ms.**
The engine's own code was never the problem.

| Cause | Gain | Mechanism |
|---|---|---|
| **Star atlas 63MB** | **+19.5** | `starFrames 16` × fullscreen cells = 2880×5456 in one canvas. GPU memory stall. Knee at ~16MB. |
| **`backdrop-filter` ×3** | **+6.7** | Compositor readback blocks frame commit → lands in **lag**, invisible to any JS profiler. |
| **`accumMode 0`** | **+7.0** | Mode 0 is the old RING path. Pinned by residue; the default was already correct. |
| **`sunBake 1`** | **+11.5** | A cache reporting `{state:'pending', rebakes:0}` on a live engine. It has never once succeeded. |

### THE GLASS LAW

Written into `styles.css` because the mechanism defeats intuition:

> **Cost is invalidation frequency, not area and not radius.** `blur(2px)` and
> `blur(18px)` measured identically (39.0 vs 38.4). A *static* blurred element
> is cached and free — six of sixteen in the file are 0×0 and cost nothing. An
> element whose content changes every frame forces a full backdrop readback
> every frame. The two 124×32 **live** bars cost five times the static 319×38
> one *despite being smaller*.

Removed from `#ui`/`#speed-bar`/`#zoom-bar`; the look survives behind
`body.glass-live`.

### THE STAR ATLAS BUDGET

`starAtlasCapMB` (default 16 — the measured knee), derived at bake time. The
knobs are now the **request**; the budget decides. **Scale is spent before
frames**, deliberately: dropping `starFieldScale` 1→0.5 measured *free* (stars
are small bright dots on black, the most upscale-forgiving content there is),
while dropping frames kills the twinkle those frames exist for.

Why it matters beyond the POCO: **the cell IS the screen**, so a tablet or a
maximised desktop window makes the atlas *larger*. A byte cap is the only form
of this fix that travels. Default now auto-grants 16f @ 0.5 = 15MB unclamped —
exactly the measured optimum, twinkle intact.

Also fixed a bug the budget would have introduced: `drawStars` built the rebake
signature from raw knob values, so a clamped bake would never match its own
signature and would re-bake a 16MB texture **every frame**. Both sides now ask
the budget.

---

## 4. MSPROBE — the profiler was auditing 20% of the frame

`MsProbe.coverage()` walks the tree and reports **unaccounted** per parent.
Its first run said `root total 11.402ms` against a callback VsyncProbe measured
at **5.87ms** — twice the truth.

**Cause: the 53 labels were ten parallel namespaces, not one tree.** `frame.js`
is the whole callback, but `render.drawAll`, `physics.tick`, `queops.tick`,
`debug.stats` and the rest were its *siblings by label* while being its
*children in fact*. Nothing could nest, so every phase scored as a root and was
summed on top of the parent already containing it.

→ **THE NAMESPACE TREE** is *declared* (`MsProbe.NEST`), not inferred.
Renaming 53 labels would break every panel JSON referencing one, and a
declaration is the honest form anyway: this is knowledge about the engine's
shape, not something a string can imply. `main.js:1080` had already stated the
law in a comment — *"frame.js is the ROOT of the probe tree: children must sum
to it"* — the labels simply never expressed it.

→ **`NEST_EXACT`** for the cases where a namespace is not a location:
`render.accumulate` is inside `DrawAll` while every other `render.*` is a true
sibling; `dotatlas.captureSprite`/`initBody` are inside `dotatlas.draw`, not
beside it. **Verified per label by call site, never guessed from the name.**

Coverage after: `frame.js` **0–2%** · `render.drawAll` **3.6%** ·
`render.drawAll.sun` **0.7%**. Honest at every level.

New probes: sun split into `.rays`/`.tentacles`/`.core` (the largest leaf in
the tree had no children, so every sun knob had to be A/B'd blind), plus
`.setup`, `.revert`, `.counters`.

---

## 5. THE CONTENTION PROBE — instrumenting the 80% MsProbe cannot see

`lag` had become the largest single band with no instrument pointed at it, and
two causes wanting opposite fixes: **ours** (something ran on the main thread
first) or **theirs** (thread free, browser dispatched late — compositor, GPU,
blur readback).

A `MessageChannel` message posts a macrotask that runs the instant the thread
is free. Post one at frame exit, time delivery. ~0ms → the thread was idle →
the lag is theirs. Late → it is ours, by that much. One `postMessage` per
frame, one outstanding ping so it measures the thread and not a queue.

Verdict at zero bodies: `lag 8.87` = **ours 2.74, theirs 6.13.** Roughly 70% of
lag is not reachable by moving our code, and with `gap` at 44% of the frame,
**~75% of a zero-body frame is outside JavaScript entirely.** That is the wall
behind the wall, and it is not ours.

---

## 6. THE SPAWN DOOR AND THE LOAD SESSION — the engine had never been measured with bodies in it

Every number in the project's history was at zero bodies. `physics.tick` read
0.023ms because nothing was simulating.

`window.Sim.spawn(n)` **delegates** to `Benchmark._spawnTo` — already
screen-relative at any zoom, radius-inset, orbital velocity, particle-ceiling
aware, cache-invalidating. A second spawner would be a second set of those
decisions, and two of anything drift apart. It returns the count **reached**,
not asked: a ladder that thinks it has 1000 bodies when it has 400 produces
numbers that look like a physics finding.

### At 300 bodies, warm grid — the real agenda

| | ms | share |
|---|---|---|
| **`physics.tick.gravity`** | **133.8** | **54%** |
| **`render.drawAll.bodies`** | **60.2** | **24%** |
| `physics.tick.springs` | 18.6 | 8% |
| `physics.tick.collisions` | 8.3 | 3% |
| `physics.gravField` | 5.9 | 2% |
| **everything this session optimised** | **~2.5** | **1%** |

**44.8fps at zero bodies → 3.8fps at 300.** Two items are 78% of the frame,
and rendering — the entire subject of the first two thirds of this session — is
now 1%.

### THE WARMUP — the state that invalidated three measurements

`GravityField.active` requires `_front.ready`, and the build is **budget-sliced
across frames**. So:

| state | frame | fps |
|---|---|---|
| cold (all-pairs fallback) | 1156ms | 0.9 |
| **warm, default budget 896** | **~220ms** | **~4.4** |
| warm, budget 200000 | 366ms | 2.7 |

The same config measured **5× apart** depending only on whether the grid had
finished building. And a huge budget is *worse* — it does not finish sooner, it
**rebuilds the whole grid every frame** (`build` 134.5ms, `n=43`). **The default
budget is correct.**

→ `warm [maxFrames]` blocks until `active`, budgeted in **frames not seconds**
(while cold, gravity runs all-pairs at ~1fps, so a 20-second allowance buys 20
frames and gives up just short). Every `probe` report now carries a
`gravgrid WARM/COLD` line. All load recipes warm before measuring.

### THE TIME BOX

`probe 300` at 1fps was **five minutes**. Neither obvious fix works alone:
fewer frames cannot serve 60fps and 1fps with one number; a minimum-fps gate
refuses to measure exactly when measuring matters most (*1fps at 300 bodies IS
the finding*). So: whichever comes first, N frames or T ms — and the result
always says which limit ended it. A thin sample is **labelled, not forbidden**.
`de_benchmark.js:356` already worked this way; the console inherited the lesson
late.

### THE RELATIVE STALL

The outlier guard dropped any frame over 500ms as a background pause. At 1fps
every *legitimate* frame is ~1000ms, so it ate the entire sample: *"0 frames in
12.1s, fps 0.0."* **The measurement destroyed itself at exactly the load it was
built to measure.** A stall cannot be defined absolutely, because "slow" is what
we are here to find out — it is now defined relative to the median (8×), with a
20s hard ceiling for true absences.

### THE SAME-FRAMES LAW

`physics.tick` held a full ring of zero-body samples (0.018ms) while
`physics.tick.gravity` held only the loaded frames (627ms). Subtracting them
produced a coverage ledger claiming **−672ms unaccounted** — a number read off
two different populations. `probe` now calls `MsProbe.resetAll()` first, and
`coverage` prints `n=` per node so a mismatch can never hide again.

---

## 7. THE RESIDUE AUDIT — 55 knobs pinning the governors

`ManualOverrides.residue()` / `purgeResidue()`. A knob left MANUAL is a
governor that cannot steer, and one was actively self-defeating:
**`resGovFloor = 1` made the Resolution Governor's floor its own ceiling.**

Found: 55 manual, 9 machine-origin, 1 unknown, 45 tagged `user`. The purge
releases only what a human never chose — a real preference is not residue.

**But the `user` tag is unreliable**: `_origin` was added after most of those
were stored, so everything predating it defaults to `user`. Eight identical
`fieldRes* = 0.25` values are a bulk write, not eight human decisions.

And the residue dump produced the session's most useful correction —
`mapRuleOn 0`, `gravGridOn 0`. **The map system was switched off**, which is
why `idle 0/0` and `fieldMs 0` read that way all session. PRIME 2 was declared
closed on that evidence; it was not closed, it was **untested**.

---

## 8. WHAT WAS CLEARED BY MEASUREMENT

**Resolution entirely.** `renderScale 0.25 → 1` moved nothing. `guiScale 0.5`
nothing. **75% fewer pixels for zero change — the frame is not fill-bound and
never was.** This closes the power-of-two / megatexture / 512²-tile line by
measurement rather than argument: pixel count is not the constraint.

**Pulse and skip.** `pulseHz 30 vs 60` identical. Nothing was choosing to skip.

**PRIME 2, properly this time.** With the maps actually on: the gravity grids
hold **1.35MB and cost 0ms/tick** at zero bodies. `burnMap` showed
`paint/t 0.6 → 0 → 0` across three reads (the third after 300 ticks) — that
was one repaint from `anchorMoves: 1`, and **THE UNCHANGED-SOURCE GUARD works
exactly as documented.**

**Noise at zero bodies** (and therefore *unproven*, since most of it does not
execute without bodies): all five atlas-scale knobs, `bodyFillBake`,
`billboardScale`, `queOps*`, `mapRuleSkip`, `physicsSubsteps`, `novaFrames`,
`novaMaxActive`, `graphBake*`, `resGov*`, `guiGov*`, `trailGlow*`,
`starImages`, `starMaxSize`, `starScrollSpeed`, `starTwinkleSpeed`,
`psOverall`, `updStackMax/FadeMs/HoldMs`, `sunMapSpan`, `sunPulse`, and all six
sun sub-effects.

---

## 9. THE SUN — ~40 gradients per frame

Per frame the sun allocated ~40 gradient objects and filled ~40 large paths:
4 halos + 6 flares + 3 god rays + up to 18 tentacles + 8 rays + 1 ambient,
plus 21 more for the sphere cache.

**That is why every sun knob read as noise** — each removes 3–8 of 40, under
the floor individually. Collectively they *were* the 2ms.

- **`sunTentacles` 0→18 measured −6.1fps**, the largest single sun cost. Default
  18 → 6. (Missed earlier by testing `0 vs 1` when the range is 0–18 — one
  tentacle against zero measures nothing.)
- **The sphere cache was a lie.** Its key was the exact colour, and
  `getSolarColors` moves ~1.4 units per frame, so the key changed **every
  frame** and the "cache" rebuilt 21 gradients and 20 fills sixty times a
  second. Quantized to 32 → ~7 rebuilds/sec, invisible difference.
- Worth recording: the *obvious* suspect was innocent. A
  `|| now - _sunCacheTime > 100` clause looked like the culprit; it was dead
  code beside a key that already changed every frame. Removing it alone would
  have changed nothing.

---

## 10. WHAT THE AI GOT WRONG, FOR THE RECORD

Kept because the pattern matters more than the fps: **every one of these was
asserted confidently and refuted by the device.**

- Field grids as the zero-planet cost — already handled.
- `re_bodies` "not stamped" — counted `drawImage` in the wrong file; the bakes
  were in `ef_body-glow-bake.js` and `re_dot-atlas.js` all along.
- Bandwidth as the wall — `renderScale` refuted it.
- Blur radius scaling as radius² — it is binary per element.
- A 432-second "hang" — the AI's own sampler, backgrounded rAF resuming with
  one giant delta. `p95` stayed at 33.40, which was the tell.
- `starCount` as the atlas knob — it is `starFrames` × `starFieldScale`.
- `sunTentacles 0 vs 1` on a 0–18 range.
- "The counter has no gate" — it is gated; `PassProbe`'s proxy is the ungated
  part.
- "MsProbe has a structural lie under load" — a ring-population artifact.
- `knob gravGridOn 0` left set at the end of an earlier list, which then made
  the first load measurement 44× worse and looked like a gravity bug.
- Handles used without verifying they exist (`window.__E`, `window._Effects`)
  — optional chaining swallowed it and "0ms" meant "nothing ran." Twice.
- A file patched, verified, and **never delivered**.

The console is the reason the count is knowable at all. Its real product is
not speed; it is **the end of a collaborator's ability to be confidently wrong
for a whole session.**

---

## FILES

**New:** `js/debug/de_ai-console.js`, `js/debug/maps/ma_ai-recipes.js`

**Changed:** `js/main.js`, `js/core/co_ms-probe.js`, `js/core/co_governor.js`,
`js/rendering/re_renderer.js`, `js/rendering/re_effects.js`,
`js/rendering/re_sun.js`, `js/ui/maps/ma_html-gui-editor.js`,
`js/ui/maps/ma_gui-materializer.js`, `js/input/in_droplist.js`,
`js/debug/de_vsync-probe.js`, `styles.css`

151 modules · 0 dangling imports · 27 verbs · 16 recipes.

---

## NEXT

**The load session.** Two targets are 78% of the frame:

1. **`physics.tick.gravity` 133.8ms** — `gravGridNear` looks like ~90ms of it
   (`gatherNear` does exact per-body forces for the scan ring; a wide ring is
   all-pairs wearing a hat). Needs a **warm** A/B.
2. **`render.drawAll.bodies` 60.2ms** — entirely `dotatlas.draw`: 264 calls per
   frame at **0.237ms each**, roughly 50× what a `drawImage` should cost. Either
   the sprites are far larger than the screen space they occupy, or the blit is
   on a slow path (fractional coordinates, per-call scaling, or a source canvas
   that is not GPU-resident).

Then re-run the whole knob ladder under load. **Every "no measurable
difference" verdict in this summary was recorded on an empty scene.**
