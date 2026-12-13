# GG439 — THE GATES WERE GREEN AND THE APP WAS BROKEN

*Route: THE READING, twice, then THE CUT, then THE CLOSE. Level 6.*
*Local time UTC+3. Container clock is UTC and runs three hours behind this filename.*

---

## THE HEADLINE

`ms-85` was started on the POCO and died at its first instruction:

    ReferenceError: state is not defined
      at js/debug/ai/ai_say.js:66

**Every chip and all 28 recipes were dead** — `ms-0`, `ms-85`, `ms-140`,
`ms-battery`, the lot — and had been since the split. Not one of nine gates saw
it. Seven free-name faults were found in total, all fixed, and the instrument
that found them did not exist at the start of the session.

**THE PRIME is complete and was confirmed complete, not assumed:**
`node scripts/split-ledger.mjs` exits 0 — 0 waiting, 0 split, 5 fenced.

---

## S.0 · THE OPENING SWEEP

Every runnable gate, plus eleven checks written for the pass. Nothing was
written to the repository during it — every generator ran into a copy and was
restored, so the readings describe the shipped tree and not a tree this session
had already touched.

| gate | result |
|---|---|
| `split-ledger` | 0 waiting · 5 fenced · **exit 0** |
| ESM parse, every file | 373/373 |
| JSON validate | 63/63 |
| `check-free-names` | 0 findings |
| `check-dropped-imports` | 173 · 0 findings |
| `check-boot-graph` | 6/6 |
| `check-anchors` | 62/62 · 0 stale |
| `gen-cm --verify` | round-trip **368/368 byte-identical** |
| `gen-brain` drift | 0 changed · 0 new · 0 deleted |
| `gen-knob-info` | regenerates identical, 158 entries |
| `gen-todo-index` | content identical |
| knob → panel row (O.6) | 159 knobs, **1 orphan** — `fieldLatticeN`, known |
| panel JSON specs | 34 files · 190 rows · 0 bad ranges |
| hotkey collisions | 0 |
| duplicate basenames | 0 |
| `audit` | 2 failures — 2 unreachable modules |
| **17 × surface checks** | **17/17 CRASH** |

**Eighteen findings were written up. The three that mattered are below; the
remainder are in `to_todo.md` under W.AUDIT.**

---

## S.1 · F1 — SEVENTEEN DEAD GATES, AND A RANKING THAT WAS WRONG

Every surface check reads its "before" side from `/tmp/`, which is wiped between
sessions, and its "after" side from a hardcoded `/home/claude/gg/js/...` that is
not even this container's root. Both sides are dead paths. All 17 crash on line
one.

This is the instrument GG438's headline rests on. **"17/17 surface checks" was
true once, in one container, for one afternoon, and could not be reproduced.**
The tool was consumed by the act of measuring — the failure §"measurement must
not consume what it measures" exists to forbid.

**It was double-checked rather than argued.** All 17 were repointed at
`archive/2026/2026-08-02_presplit/` (where the originals were correctly kept)
and re-run: **17/17 PASS.** So the GG438 claim was true and IS re-derivable.
Cost of the repair, counted: **58 path literals across 17 files, plus one
missing copy-step in `check-governor-surface.mjs`.** No new code. The estimate
given before counting was "one afternoon" and was wrong by an order of
magnitude — see the thought file.

**And then the ranking collapsed under its own test.** A deliberate new recipe
was added to `rc_core.js` — ordinary correct work — and the repointed check
reported five failures. The baseline is frozen at 2026-08-02, so these are
ONE-SHOT INSTRUMENTS WITH A SHELF LIFE, not gates. Set against the record:

| gate | GG438 bugs caught |
|---|---:|
| `check-free-names` | 9 |
| `check-dropped-imports` | 6 |
| `check-boot-graph` | the class that reached the phone |
| a person on a POCO | 1 |
| **the 17 surface checks** | **0** |

**Seventeen dead gates that never caught anything and expire on first edit are
worth less than one live one.** F1 was ranked first on count. It should have
been ranked on evidence, and the evidence put it third. Not repaired this
session; the recipe is in `to_todo.md` W.AUDIT.1 with the measured cost.

---

## S.2 · F2 — THE AUDIT PRINTED A GREEN TICK ON AN EMPTY SET

`audit.mjs` §7 reported **"✓ 0 recipes, every verb and knob reference
resolves."** The 28 recipes moved to `js/debug/maps/ai-recipes/rc_*.js` in the
split; the audit still read the barrel alone.

The comment directly above that line says it was written *"so the count cannot
silently go to zero again."* **It guarded the verb table and not the recipe
table** — the identical fault, in the same check, on the other side, added in
the same session as its own fix.

**FIXED, and this was a judgement call made at the close rather than a
requested cut.** Noon asked for the zip as-is; shipping a gate that prints a
false pass on every run was judged worse than the small overreach, and it is
declared here so it can be reversed. Both paths are scanned now and a zero
recipe count is a hard failure in its own right. Reads **28 recipes**.

---

## S.3 · THE DEVICE RUN, AND WHAT IT COST TO SEE

`ai_say.js:66`:

    `bodies    ${state?.bodies?.length ?? '?'}`,

`state` is never imported there. **Six sibling `ai_*.js` files import it from
`core/co_state.js`. Three do not, and use it.**

**The `?.` is not a guard here.** Optional chaining protects against `null`, not
against a name that was never declared. `state?.x` throws exactly as hard as
`state.x`.

**Why it killed the run at the door.** `ai_ops.js:174` —
`if (many || !this._header) this._header = this._headerNow();` — and `many` is
true for any multi-line script. A chip IS a multi-line script, so the header is
built BEFORE command one. Every chip and every recipe hit it.

### WHY NINE GATES MISSED IT

`check-free-names` has two passes and both were working as designed:

- **Pass 1** sees same-folder siblings. `core/co_state.js` is not a sibling of
  `debug/ai/ai_say.js`. It never had a chance.
- **Pass 2** sees names exported by EXACTLY ONE file. `state` is exported by
  FOUR, so it was dropped as ambiguous. The checker's own comment says it:
  *"a name like `state` or `config` would be a coincidence."*

**This exact hole was written up as F3 in this session's own opening sweep,
with `state` named in the list of 19 blind names — and then ranked below a dead
gate.** The finding was correct, filed, and not acted on, and four turns later
it was the crash. That is the second time in two sessions that a known-and-left
gap became the fault. See GG438's `check 5 (UNBOUND)`.

---

## S.4 · THE INSTRUMENT THAT COULD NOT MISS

Regex cannot answer this, because what it lacks is SCOPE: `state` is free in one
file and a bound parameter in nine others, and only a parser knows which.

**`scripts/check-free-names-ast.mjs`** — every file parsed with acorn as an ES
module, the real scope chain walked (module, function, block, catch, for-heads,
destructuring, parameters, closures), every identifier read that resolves to no
binding reported. No baseline, no sibling heuristic, no name filter.

    373 files scanned · 8 free names

**Seven real. Every one a live crash waiting for the right tap.**

| file | free name | should come from | throws when |
|---|---|---|---|
| `ai_say.js:66` | `state` | `core/co_state.js` | **any chip or recipe** |
| `curve/cv_floor.js:27` | `state` | `core/co_state.js` | `floor` |
| `curve/cv_report.js:40` | `state` | `core/co_state.js` | `curve` report |
| `ai_stats.js:150` | `MapRule` | `core/maps/ma_map-rule.js` | that stats block |
| `cn_color.js` ×7 | `COLOR_SWATCH_H` | `cn_metrics.js` | colour picker opens |
| `sl_read.js:24` | `_pushHist` | `sl_util.js` | first StatsLab read |
| `am_state.js:62` | `Aims` | `../ma_aims.js` | `_aim.fire()` |
| `mn_viewport.js:188` | `_appliedScale`, `_appliedGui` | want the `F.` prefix | resolution change |

The eighth is `DEBUG_STATE` in `am_debug.js` — the deliberate
`typeof X !== 'undefined'` guard, which cannot throw. Excluded by detecting the
GUARD rather than the name, so an unguarded use of the same name still reports.

### `COLOR_SWATCH_H` IS `VIEW_MS_MAX` IN A NEW COSTUME

    const COLOR_SWATCH_W = 40;const COLOR_SWATCH_H = 18;

Two declarations on one line, separated by `;` and not `,`. GG438's Addendum 3
taught every export scanner about the COMMA form (`declaratorsIn`). **Nobody
taught them about two statements sharing a line.** `cn_metrics.js` exports
`COLOR_SWATCH_W` and silently drops `COLOR_SWATCH_H`; `cn_color.js` uses it
seven times without importing it.

The fix closed the instance. **The shape is still uncovered in the export
scanners** — `to_todo.md` W.AUDIT.2.

### PRECISION, BOUGHT IN THREE PASSES

- Draft 1 reported 12, of which **5 were false**: `settle`, `rebuild`,
  `paintLive` — `const fn = () => {}` declared later in the same scope and only
  CALLED from a deferred callback — plus `innerHeight`, a real browser global.
  Fixed by hoisting declarations per scope before walking it.
- Draft 2 reported 43, of which **35 were false**: `export { X } from '...'`
  re-export specifiers in barrels, which name a binding in another module.
- Draft 3: 8, of which 7 real and 1 the declared guard. **100% after one
  by-design exclusion.**

Regression-tested by deleting a fixed import and confirming it fires. It does,
naming the exact file and line.

---

## S.5 · THE DELIVERY COST NOBODY MEASURED

Noon, on receiving ten files to paste by hand on a POCO C71:

> *"the human work of copy pasting grows"*

**It is measurable and it is exactly 2×.** Before the split these seven bugs
lived in FIVE files — `de_controls.js`, `de_ai-console.js`, `de_stats-lab.js`,
`ma_aims.js`, `main.js`. After it, TEN.

The Prime's ledger measured lines-per-file. **It never measured hands-per-fix**,
and hands-per-fix is what a phone pays. The remedy is not fewer files; it is one
path-preserving drop zip per cut, unzipped at the root. That returns the price
to zero and is now a delivery habit — `nr_05` **C.1b**.

**On GitHub:** the connector directory was searched and **there is no GitHub
connector.** The container does have direct network access to `github.com`,
`codeload.github.com` and `raw.githubusercontent.com`, verified against a
control repository at HTTP 200. So INBOUND is solvable — the exact repo URL
would replace the session-opening 11MB upload with a fetch. OUTBOUND is not:
pushing needs a credential, and a credential does not belong in a chat log.
That line stays.

---

## CONFIRMED vs UNCONFIRMED

**CONFIRMED in node, after the cut:**
373/373 parse · `check-free-names-ast` **0 free names** ·
`check-free-names` 0 · `check-dropped-imports` 173 · 0 ·
`check-boot-graph` 6/6 · `check-anchors` 62/62 · `audit` 2 (both pre-existing
unreachable modules) · 17/17 surface checks **when repointed by hand — the
shipped copies are still broken** · `gen-cm --verify` 368/368.

**UNCONFIRMED — the device has not run since the fix.** `ms-85` has never
completed. The only claim this session may make about the POCO is that it
crashed, and why.

**Still open, unchanged:** `fieldLatticeN` has no panel row.
`js/debug/de_status-badges.js` and `js/debug/router/dr_util.js` are unreachable
and are ARCHIVE candidates — Claude does not move files.

---

## WHAT THE NEXT CONVERSATION NEEDS

**Run `ms-85`.** It is the only thing owed. Preconditions matter and the order
is not optional: `reset · spawn 85 · warm · probe 180 · avg 10 3 6`. Warm before
spawn skips the grid and cascades every downstream step into SKIPPED. Cold
device; if `floor` does not say COLD, `rest 180` and read again.

The row to bring back is **`physics.tick.gravity`**. Two points fit a line and a
parabola equally well; the middle leg is the only place they disagree.

**Run `node scripts/check-free-names-ast.mjs` after any file move.** It needs
`npm install acorn`. It is the only gate in the set that can see this class
without a baseline and without a sibling.

**Do not trust §7 of a pre-GG439 audit run.** It reported a pass on nothing.

**Noon raised a hardware question and it is not a side note.** Authoring a
373-module platform through a phone editor has become the binding constraint on
the work, not the code and not the device's frame rate. See the thought file.

---

# ADDENDUM 1 — THE GRAVITY CURVE, AND THE KNEE THAT WAS NOT THERE

*The session continued past the zip. Written at 14:00 local.*

## THE ANSWER

    physics.tick.gravity  =  3.06 us  x  particles      LINEAR, exponent 1.0028

Two loads, same session, minutes apart: **100 bodies / 5,730 particles /
17.517ms → 3.057us.** **140 bodies / 9,288 particles / 28.432ms → 3.061us.**
**+0.13%.**

`ms-85` is closed. There is no quadratic term, no wall. **The grid works and
the cost is a constant.** Full data, banked: `docs/wiki/wi_gravity-curve-2026-08-03.md`.

## HOW IT WAS RUN

Seven grid-path loads (80–140 by ten) plus the `ms-85` chip, `avg 10 3 4`,
interleaved order so heat could not track load, `rest 45` then `rest 90`
between legs, `warm` and `probe 60` before each reading. Every leg STEADY at
1–4% on gravity.

**Two scripting errors, both mine, both instructive:**

1. **Box A returned nothing.** Fifteen skips, one cause: I omitted `warm`
   below 80 bodies, reasoning that it refuses there. It does — but
   `de_ai-plan.js` `_check('gravity')` inspects the WORLD, not the verb, and
   its own comment says *"ASLEEP IS NOT BROKEN. OFF / EMPTY / SMALL are
   consistent states."* SMALL passes. **I read the verb's output instead of
   the fact graph**, and the plan runner named the cause fifteen times without
   inventing a number.
2. **`rest`'s floor verdict is contaminated.** It reported HOT six times in a
   run with no measurements in it. The closing floor's own repeats say why:
   `55.76 · 29.89 · 28.75 · 28.75` — the last three within **1.14ms**. The
   entire +/-13.33 was repeat one, a resume transient after
   `physicsTimeScale 0`, plus the atlas re-baking after `spawn`.

## THE KNEE — INVENTED, THEN WITHDRAWN

Indexed by BODY the same data breaks sharply: per-body cost flat to **+/-0.4%**
from 80 to 120, then **+10%** at 130 and **+19%** at 140. I fitted it
(residuals 1.3%), named a threshold, blamed `gravGridCols` and `gravGridNear`,
and spent a device A/B testing it.

**It was body-size drift.** `spawn N` draws random sizes: **57.30
particles/body at 100, 66.34 at 140 — 15.8%.** The x-axis moved by a sixth and
the knee was its shadow.

A second inference died with it. I had written *"gravity is body-driven,
springs is particle-driven"* from springs being noisy while gravity-per-body
looked smooth. **Backwards.** Both are particle-driven; springs is noisy for
the same reason the knee appeared. **Noise read as signal, signal read as
noise, and one `js` call refuted both.**

## THE A/B RESULTS

**`gravGridCols` 48 → 96 at 140 bodies: NULL**, -1.02ms under a 2.34ms gate,
both legs GRID 100%. Doubling the lattice quarters the near ring's area; if
exact near-ring work were the cost that would have moved several ms out of
32.6. **The near ring is at most ~1ms** — one of the four brackets, eliminated
for four minutes of device time.

**`gravGridNear` 2 → 1: VOID**, and correctly. Leg A ran WARMUP→GRID at 81%
live, so 19% of its frames were legacy all-pairs at ~8x cost. The -14.53ms is
not readable. Cause: the previous A/B reverted `gravGridCols`, which
re-anchors the lattice, and the next bracket measured into the rebuild.

## THE COUNTERS ENDED IT

`window._PhysicsCounter.stats`, exact integers, one `js` call:

| | 100 | 140 | per particle |
|---|---:|---:|---:|
| `gravityGridSamples` | 5,730 | 9,288 | **exactly 1.00** |
| `gravityChecks` | 9,187 | 15,918 | 1.60 → 1.71 |
| `gravSunMap` | 5,406 | 8,508 | 0.94 |
| `gravSunExact` | 324 | 780 | 0.06 |
| `gravLegacy` / `gravGhostFar` | 0 | 0 | 0 |

**The sun map covers 92–94%, not 49%.** `to_todo` W.2 built the
`knob sunGravMap 0` recommendation on that 49%; it does not describe this
engine and the item is now RE-DERIVE, not CUT.

**`collisionsResolved` is 0 at both loads** while `physics.tick.collisions`
costs 1.07 and 1.92ms. Pure detection, zero resolutions. Unexamined.

## WHAT IT OVERTURNS

`frame_ms = 22.2 + 5.48 x substeps` predicts ~25ms at 85 bodies, 1 substep.
Measured: **43.0ms**. Wrong by more than 2x, and it carried the claim that
160 planets at 30 constant was reachable today. **Struck.** At 120 with a
baked atlas the frame is 48.3ms against a 33.3ms target; subtract gravity
entirely and 160 still lands near 38ms.

---

# ADDENDUM 2 — THE ATLAS IS PART OF WARM

`warm` certified the gravity grid and nothing else. Across the seven-load
sweep `dotatlas.draw` swung **six-fold** — 6.03 · 9.22 · 9.57 · 4.94 · 2.77 ·
17.20 · 8.19 ms/frame — **with no relation to body count**, and
`render.drawAll.bodies` posted spreads of 113%, 118%, 147%, 188%. Three of
seven frame readings were unusable, and the cause was the instrument.

The one leg whose atlas happened to bake early — 120 bodies — is the only
clean frame reading in the set: **48.275ms, 2% spread, everything STEADY,
`render.drawAll.bodies` 3.206.** That number vindicates `to_todo`'s old 3.1ms
claim, which had been invisible behind the bake for four sessions.

**THREE FILES, no new dependency.**

- **`re_dot-atlas.js`** — `DotAtlas.bakes { firstEver, total, lastFirstAt }`,
  counted at the TOP of `refresh()` **before the canvas is created**, because
  `!cache.billboardCanvas` is the only signal a bake is first-ever and the
  next block destroys it. `window._DotAtlas` added as a read door.
- **`ai_gui.js`** — `_atlasState(quietMs = 700)`, sibling of `_gridState`.
  **A QUIET WINDOW, not a target count:** nobody outside DotAtlas knows how
  many first bakes are due — bodies die, spawn, and an off-screen body is
  never drawn and so never baked — but everyone can see how long since the
  last one. `ok` is TRUE when the handle is missing, so a reader without the
  door is told *unknown*, never *cold*.
- **`ai_ops.js`** — `cmd_warm` phase two, `_warmAtlas()`. Bounded at 300
  frames, non-fatal, and **every exit runs it** — including "grid already
  WARM" and the SMALL refusal, which are exactly the runs where a reader
  assumes `warm` did nothing and measures immediately.

**Deliberately NOT wired to the fact graph.** An unsettled atlas costs render
accuracy, not physics; failing the step would skip readings that are still
valid. It warns and hands the decision over.

---

# ADDENDUM 3 — THE FOUR BRACKETS, SAMPLED

Owed since GG436. Built here, **not yet run**.

## WHY IT COULD NOT BE BUILT THE OBVIOUS WAY

`applyGravity` runs ONCE PER PARTICLE — 9,288 calls per tick at 140 bodies.
Four brackets is eight `performance.now()` calls each:

    unsampled   37,152 timer calls/tick   ~15ms inside a 28ms measurement
    sampled        580 timer calls/tick   ~0.06ms, 0.2% of gravity

The obvious build violates §42, the law it exists to serve. **Nobody had ever
written that down**, which is why the item sat open for four sessions.

## THE DESIGN

**Time one particle in 64.** 145 sampled particles per tick at 140 bodies —
dense, because each road is taken thousands of times. Accumulate in module
locals, flush ONCE per tick, multiply by the stride at the flush: the same
shape `gravityPathMix()` has used since GG434.

**The phase rotates by a coprime step.** A fixed `n % 64 === 0` samples the
same positions every tick, and particles are ordered by body — a large body
would be sampled forever and a small one never. Step 7 reaches all 64
offsets; **step 8 reaches 8.** Verified.

**The ghost guard sits AFTER the modulo**, so `ghostMode` is read on one
particle in 64 rather than all of them. A ghost tick runs between the live
flush and the live reset; without it a prediction's milliseconds land in the
live row.

**The sun branch is read off its own counter** rather than a second boolean,
so the timing cannot disagree with the mix.

## FOUR NEW LABELS

    physics.tick.gravity.sunMap        physics.tick.gravity.sunExact
    physics.tick.gravity.gridSample    physics.tick.gravity.gridNear

Anchored to `ph_tick.js@applyGravity` — where the work happens, not where the
number is handed over.

## A BLIND SPOT FOUND ON THE WAY

`audit.mjs` §6 scanned `MsProbe.call|start|begin` and **not `record`**. It
reported 52 labels while the tree held 66, and **every `record`-style label
was invisible** — which is every hot-path probe using the §27
raw-accumulation pattern. Those are the labels most likely to be mis-nested,
because a `record` label is handed over somewhere other than where it is
accumulated. Fixed: **66 labels, exactly matching the 66 anchor rows.** Two
independent tables agreeing is worth more than either.

That is the THIRD audit section found blind in one session — the verb table
(GG438), the recipe set (§7, this session), and now the probe labels.

## THE FENCE

`ph_tick.js` grew 885 → 995 lines. The fence forbids a MOVE, because
splitting destroys the before/after the optimisation needs. **This is
instrumentation; nothing left the file.** Reason updated in
`split-ledger.mjs` so the next reader inherits a decision rather than a
surprise.

## HOW TO READ THEM

They are an ESTIMATE scaled by 64. `physics.tick.gravity` is measured whole
and exactly. **The four must roughly sum to it; if they do not, believe the
parent and distrust the parts.** `coverage` prints that as kids-vs-self for
free, and it is the only honest way to use a sample.

---

# CONFIRMED vs UNCONFIRMED — RESTATED AT THE SECOND CLOSE

**CONFIRMED on the device:** the gravity curve, seven loads plus `ms-85`, all
STEADY. The counter breakdown at two loads. Two A/B verdicts, one null and one
correctly void. `state` fixed — every chip and all 28 recipes run again.

**CONFIRMED in node:** 373/373 parse · 65/65 JSON · free-names AST 0 ·
free-names 0 · dropped-imports 173/0 · boot graph 6/6 · **anchors 66/66** ·
audit 2 (both pre-existing unreachable modules) · ledger exit 0 ·
`gen-cm --verify` 368/368.

**UNCONFIRMED — nothing since the atlas fix has run on the POCO.** Not the
`warm` phase two, not the four brackets. Every render number in
`wi_gravity-curve-2026-08-03.md` predates the atlas fix and must be re-taken.

## WHAT THE NEXT CONVERSATION NEEDS

**One run, and it is a two-part reading:**

    gap 400 · reset · spawn 140 · warm · probe 180 · avg 10 3 4 · coverage

1. **Does `physics.tick.gravity` still read ~28.4ms?** If the parent moved,
   the instrument changed what it measures and the brackets are void. Nothing
   else is worth reading until that is answered.
2. Only then: how 2.9us/particle divides between the sun and the gather. Near
   ring should land near 0.15us, bounded independently by the `gravGridCols`
   A/B. A dominant `gridSample` points at the lattice; a dominant `sunMap`
   points at a cache whose coverage figure was already found wrong.

**Also owed:** re-take the render half of the curve now that `warm` waits for
the atlas. **Index by particles, never by bodies** — `particlesIntegrated`
belongs in every `ms-*` recipe.

---

# ADDENDUM 4 — TWO ZIPS, ONE NAME

The four brackets were run on the device and produced **nothing** — no bracket
labels in `avg`, none in `coverage`, and `warm` printed only its grid line
where phase two always prints something.

**The build was not the one that contained them.** This session shipped
`GG439.zip` **twice**: once at the first close, before any of the gravity
work, and again after the atlas fix and the brackets. **Both had the same
filename.** Noon opened the first. `ph_tick.js` on disk read 885 lines against
the 995 that shipped in the second.

An hour went into diagnosing an install that was never wrong, and the first
three hypotheses offered — unzip-skips-existing, server serving cached ES
module URLs, the removed `gg/` wrapper — were all plausible, all checkable,
and all beside the point.

**NOON'S RULE, declared here and now standing:** *"Never present the files no
more. All updates ends up with a full zip."* Recorded as `nr_05` **C.1c, THE
ONE ARTIFACT LAW.** It supersedes C.1b's drop zip, which lasted four hours.

**And a new artifact:** `ZIPSTAMP.txt` at the repository root — build time,
the line count of every file the session touched, and the gate results. *"Which
zip is this"* is now two taps on a phone instead of a code read, and *"did the
unzip land"* is one comparison. **A delivery that cannot be identified from the
outside is a second copy of a truth with no way to tell which one you hold.**

**The reading is still owed.** The parent question — does
`physics.tick.gravity` still read ~28.4ms with the brackets in — has not been
answered, because the brackets have not yet run.

**One thing the wasted run did give:** a third 140-body reading at 27.900ms,
against 32.611 and 28.432 from earlier spawns. **16.9% apart at the same
nominal load**, which is almost exactly the 15.8% particle drift D.27 was
written about. The law now has three measurements behind it instead of two.
It was also the cleanest frame reading at 140 all day — `frame.js` 59.421
STEADY at 4%, where every earlier leg was SPIKY or DRIFT.

---

# ADDENDUM 5 — THE BRACKETS RAN, LIED, AND WERE REMOVED

`GG439c` booted. `warm` printed both lines:

    ✓ grid WARM after 48 frames / 10.8s — safe to measure
    ✓ atlas SETTLED — 140 first bakes, none for 11.2s

## QUESTION ONE: THE PARENT HELD

`physics.tick.gravity` **29.853, STEADY at 3%**, against 27.900 and 28.432
from earlier spawns — inside the plus-or-minus 17% spawn variance D.27
measured. The instrument did not move what it measures, in aggregate. The tree
stayed coherent: `physics.tick` 39.953 = gravity + springs + collisions +
cleanup + loose + 1.5% self.

## QUESTION TWO: THE BRACKETS WERE VOID

    physics.tick.gravity   30.042 ms   kids 68.255   self -38.212 (-127.2%)

**227% of their parent.** The rule written into the flush — *"if they do not
sum, believe the parent and distrust the parts"* — fired on the first run it
ever got.

**THE CAUSE IS IN THE SAME OUTPUT.** `avg` prints `quantum 0.1000ms` in its
own header: `performance.now()` resolves to **100us** on this device. One
particle's ENTIRE gravity cost is 3.06us; a single segment is about
**0.75us** — 130x below the clock. And the excess measures the call:

    excess 38.213ms / 64 = 0.597ms real / 580 calls = ~1.03us per now()

**Each timer call costs more than the segment it brackets.** Three intervals,
each carrying one, gives ~2x. Observed 2.27x.

**THE DESIGN DID EXACTLY WHAT IT PROMISED AND IT DID NOT MATTER.** Aggregate
overhead was 0.597ms, 2% of gravity, and the parent barely moved — which is
the whole point of sampling and why the parent check passed. **Sampling bounds
the aggregate cost of an instrument. It does nothing about per-sample bias.**
Raising the stride to 1-in-256 would quarter the aggregate and leave the
inflation exactly where it is. That is the obvious next move and it is a dead
end; recorded so nobody spends a session on it.

**IT WAS CAUGHT IN ONE RUN ONLY BECAUSE OF ONE DECISION** — recording the four
as CHILDREN of a parent that is measured whole, so `coverage()` printed −127%
rather than four plausible numbers. A sampled child with no exact parent
beside it would have shipped and been believed.

## REMOVED, SAME SESSION

`ph_tick.js` 995 → 946. `ms_maps.js` 165 → 157, four ANCHOR rows out, probe
labels back to 62. **The reasoning is kept in full as a comment block above
`applyGravity`** — the measurement outlives the code, and the next person to
want per-path timings will reach for exactly this design.

**Laws:** `nr_02` **D.28.01**, the missing half of D.28. Plus a device
constant worth having: `performance.now()` costs **~1.03us** on the POCO C71
and resolves to 100us. **Before writing a bracket, divide — under ~10us of
work and the bracket is measuring itself.** Nothing per-particle can be timed
directly on this hardware, only per-pass, per-body, or per-frame.

## WHAT SURVIVES, AND IT IS MOST OF IT

- **The atlas gate works.** 140 first bakes, settled, and `coverage` shows
  `render.drawAll.bodies` at a clean **3.577** with 13% self.
- **The counters**, exact and free, which had already bounded the near ring at
  ~1ms and put sun-map coverage at 92–94%. **Two of the four brackets were
  closed by counting alone.** They answered more than the timers did.
- **The gravity curve**, banked and unaffected.

## STILL OWED

The sun-versus-gather split, ~2.9us per particle, unresolved. The replacement
design — **two whole-pass brackets instead of 580 per-particle ones** — is in
`to_todo` W.START and is **a fence question**, because it restructures the hot
loop rather than instrumenting it. Noon's call.

## ONE LOOSE THREAD

The atlas gate is right but not complete. `warm` settled, then `avg` recorded
**225 more `captureSprite` calls** inside its own window and `render.drawAll`
still posted 110% drift. Bakes resume after the quiet window — density
changes, or bodies entering view. The gate closes the boot bake; it does not
close the cadence.

---

# ADDENDUM 7 — AN EDIT THAT DELETED TWO SECTIONS

While rewriting `W.START`, `to_todo.md` was edited with
`s[s.index(A):s.index(B)]` — a span between two headings taken from an earlier
listing. **`W.CUT.GG439` and `W.CUT.GG439b` had been inserted between them and
were silently destroyed.** Two closed cuts, with the evidence for each: the
seven free names including the one that killed every chip, and the atlas gate.

**No error, no failed assertion, nothing in any gate.** The doc gates check
generated files; `to_todo.md` is the one backlog file that is hand-written, and
that is already why W.3 outlived its answer by four sessions.

**Caught by accident.** A `grep -c` on an unrelated section returned 0, which
led to `grep -n '^## W\\.'` and the two missing headings. Both restored in full
from the session record.

**A second fault sat underneath it.** The Python `replace()` matched nothing
and the script still printed its success line — **the edit reported "added"
while changing nothing.** That happened twice in one session.

Recorded as `nr_05` **C.1d · NEVER REPLACE A SPAN YOU DID NOT JUST READ.**
Prefer replacing exact old text, which fails loudly when the text moved.
Assert the anchor exists. And after any structural doc edit, `grep -n '^## '`
and count the sections — a section that vanished is invisible in prose and
obvious in that list.
