# su_2026-08-29 — THE EMPTY STAGE WAS NOT EMPTY

*SYANIN 1.010 · ordinal 41010 · era 4 · alpha*
*opened on 1.009 / 41009 · closed on 1.010 / 41010*

---

## WHAT THIS SESSION WAS

`hello` came back with a ceiling of zero and the next question was the empty
world: **what does a stage with nothing in it cost, and how much of that is
chrome rather than physics.**

No device was available, so nothing here is a millisecond. Everything below is
STRUCTURAL — resolved from the import graph and the source, provable at a desk,
and none of it substitutes for a reading. Only the POCO votes.

---

## THE SIX FINDINGS

### 1 · THE ZIP CANNOT SELF-VERIFY

A clean unpack carries no `node_modules`. `acorn`, `css-tree` and
`gpt-tokenizer` were all absent and **ten gates CRASHED** — 65 PASS / 3 FAIL /
10 CRASH across 78. `npm install` recovered every one and the suite went to
76 / 2 / 0, stable across three runs.

**Thirteen percent of the suite was unmeasured and nothing said so.** A crash
is not a finding, and 68 of 78 is not a clean run.

### 2 · THE DEBUG LAYER IS 51 MODULES, NOT 2

The backlog has carried *"de_state and de_router are load-bearing"* for several
artifacts. That sentence names two modules. **Nobody counted.**

Counted across the whole tree, comments stripped: **179 import edges** from
files outside `js/debug/` into it, across **51 distinct modules**.

| module | importers |
|---|---:|
| `de_state.js` | **26** (incl. `js/core/co_prefs-store.js`) |
| `de_router.js` | 20 |
| `de_work-wheel.js` | 12 |
| `de_physics-counter.js` | 8 |

`de_state` reaching into `co_prefs-store` is the ru_11 shape waiting to happen:
persisted keys owned by a module scheduled for deletion.

**A number nobody counted is a number that only ever gets smaller in the
telling.** `scripts/check-detach.mjs` now counts it, ratchets DOWN only, and
fires on a named mutation.

### 3 · ru_01 IS LIVE IN THE INNERMOST PHYSICS LOOP — AND THE FILE DENIES IT

`de_physics-counter.js` `@role` states: *"a no-op while debug is off."*

It is a no-op in **effect**, not in **cost**:

```js
add(key, n = 1) {
  if (!this._LIVE_KEYS.has(key) && !_debugOn()) return;
```

`_debugOn()` reads `window._DebugRouter?.masterEnabled`,
`window._TuningLayer?._panels?.length` and `window._GG_MEASURE_DEMAND` — six
global property reads through optional chaining, after a `Set.has()`.

`pt_integrate.js:42` calls it **once per particle, per step**, inside the loop.
`collisionsResolved` and `springsSolved` are in `_LIVE_KEYS`, skip the guard
entirely, and write from inside the collision resolver.

**The comment asserting otherwise is why nobody looked.** Had `hello` returned
a workable ceiling, every knob swept would have been swept on a rigged stage.

`check-detach` FAILs on this and is meant to until it is fixed.

### 4 · THE EMPTY FRAME IS 44 CALLS, 19 OF THEM DEBUG-OWNED

Twelve of the nineteen are unconditional — **no flag turns them off.** Three
worth naming:

- `DebugRouter.resetAll()` -> `PhysicsCounter.reset()`, a `for-in` over 17 keys
  every frame, zeroing zeros while debug is off. `for-in` is the slowest
  iteration form in V8.
- `syncSelectionPanel()` allocates a closure and linear-scans the panel array
  every frame, guarded only by `_initialized`.
- `Stats.tick` + twelve `Stats.push(name, MsProbe.stats(label).avg)` on every
  drawn frame, **not** behind `MsProbe.enabled`. `stats()` on an unseen label
  returns a fresh object carrying `packs: []` — twelve object and twelve array
  allocations per drawn frame while the probe is off. Only the RECORDING of
  that cost is behind the flag, so the probe understates its own price and
  charges it when disabled.

Of the loop's import closure — 381 modules, 41,202 lines — **38.3% is debug.**

### 5 · THE BUDGET GATE'S ESTIMATE CHANGED THE VERDICT

Without `gpt-tokenizer`: `ru_negative.md is 2,991 tok, budget 2,900 — over by
91` -> **FAIL**. With it: **2,655** -> **PASS**. Same file, same run.

`tok.mjs` does return `exact: false`, and `check-budget.mjs` does print a
footer. But **`run-gates.mjs` surfaces only the FAIL line**, so under the
runner a guess is indistinguishable from a measurement — and it was wrong by
**12.7%**, in the direction that manufactures a fault.

The fix is not in `tok.mjs`. It is that the `(est)` marker must reach the
VERDICT text, not only the summary line nobody sees.

### 6 · TWO FAULTS IN gen-tree.mjs, ONE OF THEM NEW

**The overcount is now exact.** It reports 62,933 lines; the tree holds
**62,340** across 593 files. The gap is **593 — one per file**, confirmed
rather than suspected.

**And it stamps a stale version.** `gen-tree` reads `VERSION.txt`, which is
written by `gen-constellation.mjs` — not `co_version.js`. A close that bumps
the version and then runs `gen-tree` produces a tree stamped with the PREVIOUS
version. It failed silently this session and `gen-knowledge` caught it.

**THE CLOSE ORDER NOW HAS A NAMED STEP:**

```
bump-version -> gen-constellation -> gen-tree -> gen-readme1st
             -> gen-knowledge -> gen-brain -> gates -> three zips
```

---

## BUILT

### `js/debug/de_fps-detail.js` — the detail line

One string under the FPS bar, rebuilt at 1Hz, **empty whenever the presentation
path is raw**. Six conditions define raw, each read from the module that owns
it (ru_08): present rate vs panel, frame skip, division, alpha, regions, cap.

The line prints **only what moved**. A segment shown at its neutral value is
noise that teaches the reader to stop reading.

```
Δ-33  ·  real 27  ·  virt 60  ·  α 128/255  ·  rgn 4
```

Three rulings inside it:

- **It does not read the Piano's `PS` record.** `PS.screenHz` and `PS.simFps`
  are written by the Piano's own `prepare()`, so on a session where the panel
  never opened they hold construction defaults — 60 and 0. A bar trusting them
  prints a confident wrong number on exactly the run where nobody can open the
  Piano to check it. `screenRate()` and `panelHz()` are live either way.
  `PS.subDiv` is the safe exception: its default of 1 is also the raw value.
- **`subDiv()` is called, never derived.** `fp_temporal` is explicit — the
  division is the SETTING, the slot count is its consequence — because
  `simFps/slots` silently promotes a x2 to a x8 across a rate change.
- **Δ is against the present rate and is NOT `fp_stats`' `expected`.** That
  pair is the mask's arithmetic and remains the authority. Copying it would
  make two producers of one signature.

Cost while raw: one subtraction and a compare per frame. `sample()` returns
whether the string moved, so an unchanged line touches no DOM. Hidden is the
stylesheet default, so no empty box flashes before the first sample.

### `scripts/check-detach.mjs` — the detachment gate

Counts engine->debug edges, ratchets DOWN only, FAILs on any import inside the
physics tick. Mutation named and fires.

---

## THE GATES CAUGHT THEIR OWN AUTHOR

`check-detach` failed on the edge the new module added (51 -> 52).
`check-css-identity` failed because a rule moved under a recorded hash.

Both baselines were moved **deliberately, with the reason on the line**. A
ratchet moved with a reason is not a ratchet that drifted. `gen-css.mjs` was
re-run and `css/_baseline.sha256` re-recorded in the same close.

---

## ru_12 — TWO ANSWERS, ONE RULING OWED

On what "raw" means for the detail line:

- **A — raw is a CONFIGURATION.** Six knobs neutral -> invisible, regardless of
  what the device is doing. Clean, one predicate, as specified.
- **B — raw is CONFIGURATION AND AGREEMENT.** Also force visible when Δ ≠ 0,
  even with every knob neutral. On the POCO at ceiling zero everything IS
  neutral and the frame is still missing — and under A the line hides precisely
  then. A prediction that cannot be wrong out loud is the failure ru_01 exists
  to catch.

**A was built**, because it is what was asked for and because B turns a settings
readout into a fault readout, which may want to be a different element.
Switching is one condition in `isRaw()`. **The ruling is Noon's.**

---

## STANDING

- **Era 4 still has zero device verification.** `hello knobs` -> `hello` ->
  `rates` remains first in the queue and has for many artifacts.
- `RenderGov.frameSkip` is a getter, so the behavioural test exercised the
  detail line through alpha and regions only. Skip and cap are unproven.
- The five physics-tick debug imports are OPEN and the gate is red on them.
- The budget gate's `(est)` labelling is OPEN — the marker still does not reach
  the verdict text.
- `gen-tree.mjs` overcount is OPEN, now quantified at exactly +1 per file.
