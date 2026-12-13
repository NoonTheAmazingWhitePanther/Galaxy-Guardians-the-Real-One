# GG438 — THE PRIME: EVERY FILE A MOVE CAN REACH

*Route: THE CUT, sixteen times, then THE CLOSE. Level 6.*

*Filename stamped from the container clock (UTC). Every date written INSIDE a
file this session reads 2026-08-02, following the brain bake. If Noon's local
date at the close was 2026-08-02, this filename is one day ahead of its own
contents — search for either.*

---

## THE HEADLINE

`node scripts/split-ledger.mjs` **exits 0**. THE PRIME, declared this session,
is complete at gate 400.

**248 modules → 373.** Sixteen files split, five fenced.

The honest form of the claim, which is narrower than "no large files":

> **There is no file left over 400 lines that a MOVE can fix.**

All five fenced files are single functions or single loops. Each has a written
reason in `scripts/split-ledger.mjs` and a todo saying what decomposing it
would actually require.

| lines | modules |
|---:|---:|
| >800 | 1 (fenced) |
| 401–800 | 4 (all fenced) |
| 201–400 | 73 |
| ≤200 | **295** |

---

## WHAT SHIPPED, IN THE ORDER IT HAPPENED

### The declaration

Noon declared THE REFACTOR the Prime and asked that it hold across
conversations. It lives in `AiTokenSetup/tokenRouter.txt` **above the boot
line**, so it is read before the session level is stated, and as `nr_01` **O.14**.
Noon's reason is quoted verbatim there: *"without it the project seems false."*

Completion is a command, not an opinion: the ledger derives progress from the
tree, so it cannot lie about it.

### The tools, built before the work

- **`scripts/split-file.mjs`** — executes a JSON plan of exact line ranges and
  refuses to write unless seven checks pass: coverage, byte-identity, export
  parity, import resolution, **named-import existence (4b)**, unbound
  references, ESM parse. Plans are sealed with a `sourceSha` and are one-shot.
- **`scripts/propose-plan.mjs`** — prints a file's segment table instead of the
  file. Detects shape, prints gap CONTENT, emits a draft plan, and answers
  `--imports=a-b,c-d` with the exact import block for a grouping.
- **`scripts/split-ledger.mjs`** — the Prime's only status. Derived, never
  hand-kept.
- **`scripts/_dom-shim.mjs`** — one shim, after six hand-rolled ones.
- **17 × `scripts/check-*-surface.mjs`** — per-file live comparisons against the
  archived pre-split original.

### The sixteen cuts

| file | before | after | note |
|---|---:|---|---|
| `co_governor.js` | 1262 | barrel + 13 | knob table isolated for the generator |
| `de_panel.js` | 1299 | barrel + 10 | CLASS technique |
| `ma_map-rule.js` | 839 | barrel + 9 | one lattice, seven renters |
| `in_droplist.js` | 800 | barrel + 8 | CALL shape; order is picker order |
| `ma_gui-menubar.js` | 731 | barrel + 7 | |
| `de_controls.js` | 681 | barrel + 11 | one control per file |
| `main.js` | 645 | **90** + 2 | 27 frame steps came out |
| `co_ms-probe.js` | 629 | barrel + 6 | THE ANCHOR isolated |
| `ma_gravity-field.js` | 627 | barrel + 6 | deposit / gather seam |
| `mn_boot.js` | 624 | barrel + 4 | **PHASE EXTRACTION** |
| `ma_ai-recipes.js` | 611 | barrel + 4 | data table, calendar order |
| `re_debug-renderer.js` | 592 | barrel + 4 | |
| `de_export-config.js` | 572 | barrel + 5 | 10 getters, 5 setters |
| `ma_aims.js` | 563 | barrel + 7 | grouped by REBINDING |
| `de_panel-master.js` | 545 | barrel + 4 | |
| `en_noon-titan.js` | 539 | barrel + 5 | |
| `in_input.js` | 505 | 397 + 2 | modest, and said so |
| `ai_curve.js` | 526 | barrel + 5 | a part, split again |
| `ma_html-gui-mode.js` | 485 | barrel + 5 | data / behaviour |
| `de_selection-panel-extras.js` | 484 | barrel + 5 | |
| `de_auto-tuner.js` | 471 | barrel + 6 | |
| `de_stats-lab.js` | 439 | barrel + 5 | |
| `de_knob-manual.js` | 438 | barrel + 3 | data table |
| `co_dormancy.js` | 437 | barrel + 6 | |
| `re_effects.js` | 407 | barrel + 5 | members at column zero |

### Five fences, each a decision

`ph_tick.js` (885, holds the gravity wall) · `de_benchmark.js` (652, slated for
recreation) · `id_down.js` (560, one method with 32 nested returns) ·
`mn_loop.js` (452, one function that IS the frame budget) · `pn_build.js` (420,
one loop with four `continue`s).

---

## REAL BUGS FOUND AND FIXED

### 1. GG437 left the app unbootable — found by accident

`js/debug/de_work-wheel.js` threw at module evaluation. `_driftF: 0` lives in
`ww_state.js`; the three getters reading it live in `ww_knobs.js`; and
`Object.assign({}, ...PARTS)` **invokes** a getter as it copies, with `this`
bound to its own part. `this._driftF` was undefined and `.toFixed()` threw.

**All eight GG437 barrels used that line.** 29 accessors across them were being
flattened into stale data properties even where nothing threw. All eight now
copy descriptors. Files: `de_work-wheel.js`, `de_ai-console.js`, `de_router.js`,
`de_console-view.js`, `in_debug.js`, `co_future-cache.js`,
`ma_html-gui-editor.js`, `ma_gui-materializer.js`.

### 2. The audit was reporting 246 false failures

`scripts/audit.mjs` read the console verb table from `de_ai-console.js`, which
GG437 emptied into `js/debug/ai/ai_util.js`. It found **zero** verbs, so all 246
recipe steps read "unknown verb". **248 audit failures → 2.** An empty verb set
is now a hard failure in its own right.

### 3. `de_knob-info.js` was 22 knobs stale and hand-edited

An O.6 breach predating this session. A control run proved the split changed
nothing — the same generator against the archived pre-split original emits the
identical 158 entries. Two hand-edited descriptions were put back into the
SOURCE comment first, then regenerated, so nothing was lost.

### 4. Three scripts read files that moved

`gen-knob-info.mjs` and `audit.mjs` → `gv_knobs.js`. `check-anchors.mjs` and
`audit.mjs` → `ms_maps.js`. The anchor checker printed "could not find the
ANCHOR map" the instant `co_ms-probe.js` split; the audit reported all 52 probe
labels as undeclared. Both repointed with a fallback to the old path.

### 5. 33 anchors repointed

31 broke when `main.js` split, 2 when `ma_gravity-field.js` did. The checker
reports where each symbol landed, so all 33 were repointed from its own output.

---

## BUGS IN MY OWN TOOLS, FOUND BY USING THEM

Recorded because each was silent, and the pattern is the lesson.

1. **check 4 was disabled for six files.** Fixing a JSDoc false positive by
   scanning `codeOnly` also stripped STRING LITERALS — and an import path is a
   string literal. It saw no imports at all and passed everything. Shipped
   `cv_report.js` importing from one folder too deep. Now `commentsOnly`.
2. **check 5 missed a real unbound name.** `${_mapW}×${_mapH}` inside a template
   literal; `codeOnly` nuked whole templates. Interpolations are code. The fix
   was regression-tested by re-running the bad plan.
3. **Regex literals broke brace counting.** `return / wv\)/.test(ua)` closed
   `ExportConfig` 170 lines early. The S.66 stop rule fired and was right.
4. **Member indent was assumed.** `re_effects.js` writes members at column
   ZERO; the proposer found 0 segments in a 407-line file. Detected now.
5. **`export async function` and `};export const` were invisible** to
   `exportsOf` — five false MISSINGs before a single true one.
6. **A `text` item is not covered by byte-identity.** A draft of `gf_consts.js`
   RETYPED six const declarations and paraphrased three trailing comments.
   Six checks passed. **Move, do not retype.**
7. **Two surface checks passed on garbage.** `getBounds(panel)` returned
   `{"x":"[object Object]undefined6"}` from BOTH sides — identical garbage,
   reported as a pass. Both now assert the result is numeric and press real
   geometry.
8. **Knob names guessed three times** — `gravNearR`, `coastK`, `dormancyStage2`
   spelled wrong. Each time the check blamed the split. **Read the getter.**

---

## CONFIRMED vs UNCONFIRMED

**CONFIRMED, in node, against archived pre-split originals:**
373/373 parse · 1,298 import paths 0 unresolved · 1,636 named imports 0 missing ·
62/62 anchors resolve · audit 2 (both pre-existing) · **17/17 surface checks**.

Surface checks are descriptor-level: member count and ORDER, getter-vs-setter-vs
-method kind, enumerability, every body compared by `toString()`, plus live
behaviour — a getter must still track its knob, a setter must still fire, a
rebound flag must still cross parts, a registration list must keep its order.

**UNCONFIRMED — nothing has run on the POCO.** Not one line. The whole of this
session is a static claim until `to_verify-the-governor-and-panel-splits-on-the-poco`
is worked through. Pre-split originals for all sixteen files are at
`archive/2026/2026-08-02_presplit/`.

**Still open, unchanged by this session:** `fieldLatticeN` has no panel row;
`js/debug/router/dr_util.js` is GG437 residue (55 imports, zero exports,
imported by nothing) and is an ARCHIVE candidate — Claude does not move files.

---

## WHAT THE NEXT CONVERSATION NEEDS

**THE PRIME IS COMPLETE. It no longer gates other work.** The tokenRouter block
should be read, honoured as history, and retired when Noon says so.

The next thing that matters is not another split. It is running the app.

**Do not re-run a spent plan** — `sourceSha` will refuse it, correctly.

**The five fences are the honest backlog.** Each needs a rewrite, not a move,
and each rewrite needs a device reading either side of it.

---

# ADDENDUM — 2026-08-03, AFTER THE FIRST DEVICE RUN

**The app did not boot.** `ReferenceError: TetrisFan is not defined` at
`js/main.js:36`. Noon ran it; no gate in this session caught it.

## THE BUG

The original `main.js` had, at lines 23–24:

    import { TetrisFan } from './debug/de_tetris-fan.js';
    window._TetrisFan = TetrisFan;

The plan dropped every `^import` line and carried the remaining lines into the
barrel. **Line 23 is an import and went. Line 24 is a STATEMENT and stayed.**
The use survived, the declaration did not.

## IT WAS NOT ONE FILE. IT WAS SIX.

Scanning every split output against its pre-split original found four more of
exactly the same class, each a free variable with no import:

| file | name | would have thrown |
|---|---|---|
| `js/main.js` | `TetrisFan`, `CanvasSatellites` | at boot |
| `gravity-field/gf_state.js` | `ManualOverrides` | first read of `.enabled` |
| `panel/pn_data.js` | `resolveVariable` | first `_resolveValue` |
| `stats-lab/sl_util.js` | `MsProbe` | first probe-source read |
| `droplist/dl_stats.js` | `DebugRouter` | first stats-mode tap |
| `ai/curve/cv_curve.js` | `_f` | first `curve` run |

All six repaired, in the files and in their plans.

## WHY EVERY GATE MISSED IT

Check 5 (UNBOUND) only scans names the PLAN MOVES. An **imported** name is not
a moved name, so it was invisible. That gap was found, written down as
`to_the-unbound-check-in-split-file-only-scans-names_2026-08-02.md` — and left
open. This is what leaving it open cost.

Check 4b asks whether an imported name exists at the other end. It cannot ask
about a name that is not imported at all.

Parse cannot see it: a free variable is valid syntax.

## WHAT NOW EXISTS THAT DID NOT

- **`scripts/check-dropped-imports.mjs`** — for every split output, every name
  the SOURCE imported and the OUTPUT still uses as a free variable must be
  imported there. 173 files, 0 findings. Excludes property access, object keys
  and string bodies, because the naive version reported 9 of which 4 were noise.
- **`split-file.mjs` CHECK 5b** — the same question, inside the gate, so no
  future plan can do this. Regression-tested by re-running the exact bad plan:
  it fires.
- **`scripts/check-boot-graph.mjs`** — imports six entry graphs and fails on any
  evaluation error. **6/6 evaluate.** This is the gate whose absence let a
  ReferenceError reach a phone.
- **`_dom-shim.mjs`** now returns an element from `getElementById`. Returning
  `null` made `main.js` die on `.getContext` and hid everything behind it —
  which is precisely why the boot graph was never being exercised here.

## THE HONEST READING

Seventeen surface checks passed. Every one compares the ASSEMBLED OBJECT
against the original: members, order, descriptor kinds, bodies. Not one of them
imports the module the way the app does, and the bug lived in the space between
"the object is right" and "the file loads".

**Sixteen splits, six broken files, one caught by a person on a phone.** The
tooling was measuring the thing it was built to measure and nothing else.

---

# ADDENDUM 2 — THE SECOND DEVICE RUN

Boot got past `TetrisFan` and hit two more:

    ReferenceError: LS_PREFIX is not defined
    TypeError: Cannot set properties of undefined (setting 'physicsAccumulator')

**Neither is a GG438 split. Both are older, and both were unreachable until the
first fix let boot run further.**

## LS_PREFIX — GG437 residue, eleven days old

`js/debug/work-wheel/ww_life.js` uses it in the bake-ladder cache key.
`ww_util.js` exports it. No import between them. The GG437 work-wheel split
lost it, and the work-wheel had never been run since.

`check-dropped-imports.mjs` did not find this: it compares against a pre-split
ORIGINAL, and GG437 left no plans and no archived originals. **A check that
needs a baseline cannot see a file whose baseline was never kept.**

## window.Sim.F — never created, by anyone

`bt_finish.js` mirrors four frame values onto `window.Sim.F`. Nothing in the
tree ever creates that object — and the archived pre-split `mn_boot.js` is
**byte-identical at that line**, so this is not split damage. It was simply
never reached, because boot died earlier every time.

Fixed with `window.Sim.F = window.Sim.F || {};` before the four assignments.

## THE NEW CHECK, AND WHAT IT FOUND

`scripts/check-free-names.mjs` needs no baseline:

> if a file uses a name as a FREE VARIABLE, and a SIBLING IN THE SAME FOLDER
> exports that exact name, and this file neither imports nor declares it — that
> is a split that lost an import.

Restricting to same-folder siblings is what makes it precise. It found **four
more GG437 breakages nobody had hit yet**:

| file | name |
|---|---|
| `ai_ops.js` | `_pad` |
| `ai_stats.js` | `_f`, `_pad` |
| `ai_world.js` | `_f` |
| `ww_life.js` | `LS_PREFIX` |

All fixed. **373 files, 0 findings.** Regression-tested by removing a fixed
import and confirming it fires.

Getting there took three precision passes — the first version reported 9 of
which 4 were noise: function PARAMETERS (`init(canvas, InputState, InUI)`),
and an ACCESSOR NAME (`get config()`). A checker at 55% precision is one
someone stops reading, so each exclusion is commented with the case that
forced it.

## THE COUNT, HONESTLY

**Ten broken files found after the split was declared complete.** Six mine,
four inherited from GG437. Every single one was a name used without its import,
and every single one was invisible to seventeen surface checks, an import
graph, an anchor resolver and a full-tree parse.

Three gates now cover the class: **5b** inside `split-file.mjs`,
`check-dropped-imports.mjs` with a baseline, `check-free-names.mjs` without one.

---

# ADDENDUM 3 — THE THIRD DEVICE RUN

    ReferenceError: VIEW_MS_MAX is not defined
      at ge_shell.js:40, on every Materializer widget tick

**`VIEW_MS_MAX` IS exported by a same-folder sibling. My scanner should have
caught it and did not.** The reason matters more than the bug:

    export const VIEW_MS_MIN = 25, VIEW_MS_MAX = 250;

**Every export scanner in `scripts/` read only the FIRST declarator.** So
`VIEW_MS_MAX` was not in any export set at all — invisible to
`check-free-names.mjs`, to `check-dropped-imports.mjs`, and to check 4b inside
`split-file.mjs`, which had therefore been unable to validate imports of any
second declarator all session. 24 declarations in the tree have this shape.

Fixed with a real declarator parser (`declaratorsIn`) in both scripts, which
splits on top-level commas rather than stopping at the first name.

## THEN THE SCANNER WAS WIDENED, AND FOUND FIVE MORE

Pass 1 only looked at same-folder siblings. Pass 2 now looks at any name
exported by **exactly one file in the tree** — unique enough that a match is
unlikely to be coincidence.

Unfiltered it reported 59, of which about 50 were `ctx`, `move`, `down`,
`_frame` — ordinary local names that happen to be exported somewhere. Filtering
to DISTINCTIVE identifiers (UPPER_SNAKE or CamelCase, 5+ chars) left 7, of
which 5 were real:

| file | name | source of the loss |
|---|---|---|
| `em_flash.js` | `EffectsModule` | GG438, mine — a self-reference that used to resolve inside the literal |
| `ge_drop.js` | `KEY_ORDER` | GG437 |
| `ge_knobtick.js` | `GuiEditor` | GG437 |
| `ge_sats.js` | `KnobList` | GG437 |
| `ge_widgets.js` | `GuiEditor` | GG437 |

The two that were not real are now excluded by name, with the reason:
`static MODES = ...` DECLARES the name, and `typeof DEBUG_STATE !== 'undefined'`
is a deliberate guard that cannot throw.

## THE RUNNING COUNT

**Fifteen broken files found since the split was declared complete.**
Seven mine (GG438), eight inherited (GG437). Every single one is the same
thing: **a name used without its import.**

The lesson is not that splits are dangerous. It is that a whole class of fault
was invisible to eight gates, seventeen surface checks, a full-tree parse and an
import-graph resolver — and became visible only when someone opened the app on a
phone. Each device run found faults the previous one had hidden behind it.

`check-free-names.mjs` now reports **0 across 373 files** on both passes. That
is the first statement in this session with any right to be believed about this
class, and it is worth exactly as much as the next device run says it is.
