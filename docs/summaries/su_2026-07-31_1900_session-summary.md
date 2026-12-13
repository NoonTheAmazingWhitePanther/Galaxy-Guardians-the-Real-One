# GG437 — THE SPLIT SESSION

**Session 9 · 2026-07-31 · nine files became sixty-eight · eleven bugs, seven of them mine · zero readings taken**

---

## S.0 — WHAT THIS SESSION WAS

It opened as a bug sweep off GG436's list and turned into the largest structural
change the platform has had: **nine files carrying 511,864 bytes were split into
sixty-eight, and the largest file in `js/` went from 32,594 tokens to 18,958.**

**Route: THE CLOSE** (R.3). No measurement was taken and none was owed. Every
number quoted here about the frame is GG436's, unchanged and uncontested.

GG436 was the session where thirteen false claims died to reading the file.
This one is its sequel and its indictment: **seven of the eleven bugs found were
introduced by this session's own tooling**, and every one of them was caught by
a check written *after* the damage, not before. The lesson is in S.6.

---

## S.1 — THE FOUR FIXES FROM THE GG436 LIST

**B01/B02 — the coverage ledger lied, in two places.**
`MsProbe.coverage()` summed child *averages* against a parent *average*. That is
only valid when parent and child fire the same number of times, and the moment
one does not, the answer is not imprecise, it is meaningless.
`dotatlas.draw` fires 125× per frame at 0.028ms; its parent `render.drawAll.bodies`
fires once at 4.080ms. The old arithmetic read `4.080 − 0.028` and declared
**99.3% of body drawing unaccounted for.** In totals it is 553ms of atlas inside
645ms of bodies: **the atlas IS 85.8% of body drawing, and there was never a 4ms
hole.** The same fault sat a second time in `de_panel.js`'s live `(self)` row —
fixing the console alone would have left the panel still lying.

The ledger now subtracts in lifetime milliseconds and prints its own arithmetic:
`mean = kids + self`, checkable by eye. Verified against the real ms-140 data:
rows where parent and child share a call count are **unchanged to three decimals**,
which is the proof the fix touches nothing that was already right.

**B03/B04/B05 — the stamper would have destroyed its own evidence.**
The diagnosis carried in from GG436 was wrong. `gen-stamp.mjs` was never losing
labels: it groups by anchor and points at `brain/ms` for the remainder. The
warning in `cmd_stamp` that said otherwise was corrected — an overstated warning
costs exactly as much trust as an understated one.

The real bug was worse. `exportAnchored()` emitted **no load**, and the store
path had no load in it, so ms-0, ms-85 and ms-140 all write the same filenames
and the third overwrites the first two. `retire()` cannot catch it because the
names match. A `//~` line reading `34.050ms` with no body count beside it is not
a measurement, it is a rumour.

Load now travels with the reading, the store is `brain/ms/L<load>/`, and a stamp
merge replaces only the lines bearing *its* load. What accumulates above a symbol
is the scaling curve:

```
//~ frame.js @0    idle 4.9000   work 5.4650   bench 9.1000 ms · POCO-C71 · 60s · n=918
//~ frame.js @85   idle 22.1000  work 26.8000  bench 44.0000 ms · POCO-C71 · 60s · n=918
//~ frame.js @140  idle 57.1000  work 61.2290  bench 110.7000 ms · POCO-C71 · 60s · n=918
```

**B07 — the todo splitter cut titles at the line wrap.**
Also not what GG436 recorded. Nothing was ever eaten. The splitter took the first
*physical* line of a bullet as the title, so it cut wherever the author's editor
happened to wrap, and the body then opened mid-sentence. One file's H1 ends
`~~dangling` and its body starts `imports~~` — a strikethrough span cut in half,
which is proof of a seam in the wrong place rather than a deletion.

**195 of 289 split files are affected, and every one is repairable from its own
contents**, because both halves are still there. `scripts/fix-todo-seams.mjs`
does it. **It has NOT been run** — that is a 195-file write and it is Noon's call.

**B12/B13/B14/B15 — four more closed while in the neighbourhood.**

- `avg` now ranks by `mean × calls-per-frame`, not by mean. `dotatlas.draw` sorted
  34th and quantized; it is 7th, at ~3.5ms of every frame. A per-call mean below
  the clock quantum can still be a large aggregate, and ordering by it hides
  exactly the callee a hot loop is built from.
- `Plan.report()` prints the assumptions footer. The array was always correct; it
  simply never reached the page, so a run that had been *told* it had bodies read
  exactly like a run that had been *checked*.
- `bx_anchors.list` sharded into `brain/an/`: **131,608 bytes → a 726-byte index**
  plus 20 shards, largest ~11.6k tokens. `fn/` had solved this and been left
  unapplied here.
- **CPT is not one number.** Measured with the real BPE tokenizer:
  `brain/*.list` runs **2.283** chars/token against prose at 3.42, because pipes
  and short identifiers tokenize dense. The flat 3.44 reported **66%** of true
  cost on exactly the files `bx_map` measures — a 34% under-report, in the
  direction that overflows a context window without warning.

---

## S.2 — THE SPLIT

Nine files. Three techniques, because they were three different shapes, and
assuming the shape is what went wrong twice.

| file | before | after | technique |
|---|---:|---|---|
| `de_ai-console.js` | 2,475 ln | barrel + 11 | object → `Object.assign` |
| `ma_html-gui-editor.js` | 1,907 | barrel + 13 | object |
| `de_router.js` | 1,473 | barrel + 9 | object |
| `in_debug.js` | 1,091 | barrel + 5 | object |
| `de_work-wheel.js` | 813 | barrel + 8 | object |
| `de_console-view.js` | 804 | barrel + 6 | object |
| `ma_gui-materializer.js` | 733 | barrel + 5 | object |
| `co_future-cache.js` | 734 | barrel + 7 | object |
| `co_que-ops.js` | 678 | facade + 5 | module scope, facade kept |
| `main.js` | 1,614 | 644 + 6 | module scope, state named |

**The barrel is the whole trick.** Each original path keeps its name and its
export, so `Object.assign`s the parts onto one object and every consumer — about
190 import sites across the nine — needed **no edit at all**. The runtime shape
is unchanged: one object, one `this`, so `this['cmd_' + verb]` dispatch and every
`this._helper()` call work exactly as before. Each barrel throws at boot if two
parts ever claim the same key.

**main.js could not be split that way.** The console had `this` binding its parts;
main.js had nineteen module-level `let`s, thirteen of them touched by more than
one section, and shared module scope does not survive being moved to another
file. So the state was named first — `mn_state.js` exporting `F` — and the nine
DOM handles became `mn_dom.js`. **102 references rewritten, 0 bare left.** Only
then could the sections move.

**QueOps was a third shape again.** Its exported object is a thin *facade* at the
bottom and all 576 lines of work are module functions above it. Splitting by
member would have produced forty one-line files.

**The cost, honestly stated: +61,912 bytes, 12.1% more than it started with.**
That is headers and repeated import lines. You trade total size for openable
size, and the number that improved is the one that matters on a phone.

---

## S.3 — THE ANCHOR CROWDING, DISSOLVED

34 of 55 MsProbe labels resolved to the single address `main.js@mainLoop`. The
cause was not laziness in the ANCHOR map: the labels are emitted from **inline
arrows** inside mainLoop, and an anchor can only name a symbol. An anonymous
arrow has no name to give.

27 phases were bound to module-level consts. The arrow *expression* is unchanged
— same body, same closure over module scope, same return value — so nothing about
the frame moved except that each phase now has an address:

```js
const frameOpsLedger = () => OpsLedger.sample();   // frame.opsLedger
MsProbe.call('frame.opsLedger', frameOpsLedger);
```

**22 arrow bodies byte-identical, 5 identical-but-parameterised, 0 changed.**

| | before | after |
|---|---:|---:|
| labels | 55 | 62 |
| distinct addresses | **8** | **39** |
| biggest `main.js` bucket | 34 | **3** |

The three left on `mainLoop` belong there: `frame.js` *is* mainLoop,
`frame.resScale` is called with an already-named function, and `debug.stats` uses
`MsProbe.record` inline.

---

## S.4 — THE CHECKER THAT CAME OUT OF MY OWN DAMAGE

`MsProbe.ANCHOR` is hand-maintained, and **nothing verified it.** When
`physicsTick` moved to `mn_step.js`, three rows kept pointing at
`main.js@physicsTick` for a symbol that no longer existed. Nothing complained.
The stamper would simply have refused those labels. Every `// :NNNN` line comment
went stale in the same moment, since main.js went 1,614 → 644.

`scripts/check-anchors.mjs` indexes every symbol in `js/`, verifies all 62 rows
resolve, refreshes the line comments with `--write`, and **exits non-zero on a
break** so it can gate a commit.

**It has now caught my own refactor damage twice** — the second time when
`_shadowTick` moved to `fc_shadow.js`. Run it after any file move.

---

## S.5 — THE SEVEN BUGS THIS SESSION MADE

Kept in full because they are the actual finding.

1. **28 broken import paths** — `../` from `js/debug/` must become `../../` from
   `js/debug/ai/`. Caught by a path resolver, not by `node --check`.
2. **`_bestNoise` assigned but never declared** in `ai_curve.js`. A `let` exported
   from a module is read-only at every importer, so it had to live with its only
   writer. Would have thrown at runtime.
3. **`mn_aims-draw.js` shipped broken.** It used `state` and `DEBUG_STATE` without
   importing them. My verification had checked byte-identity of the moved block
   but never that its references *resolved* — I verified the wrong thing, and
   said so in the same message that shipped it.
4. **15 members silently mis-filed.** The member regex `^  name[:(]` does not
   match `async init(canvas)`, `get debugInfo()`, or a generator. Members starting
   with a keyword were never *seen*, so their text rode along inside the preceding
   member's line range — byte-identical, filed under the wrong concern. The parity
   check counted with the same broken regex and cheerfully confirmed **57 members
   for a console that has 72.**
5. **An accessor pair would have lost a line.** `get doAdopt()` / `set doAdopt(v)`
   are two chunks of one property. Keyed into a dict by name, the setter
   overwrites the getter and the getter *vanishes with no error*. Parity cannot
   see it: one name, placed once.
6. **A multi-line template truncated a declaration.** `const CSS = \`` runs a
   hundred lines and a backtick moves no bracket depth, so a per-line scanner
   declared the declaration finished on its first line and abandoned the CSS in
   the barrel. This one failed *loudly* — `Private field '#gg'` — which is the
   good outcome.
7. **A function ends at its brace, not at a semicolon.** The span scanner looked
   for `;` at depth 0, ran straight past `function cloneLoose()`, and swallowed
   the next two declarations. Their names were never registered, never exported,
   never imported: three unbound references that parse perfectly and throw on
   first call.

**Faults 4, 5 and 7 are the dangerous class: silent, and invisible to
`node --check`.** Each was found only because a *different* check existed —
member counting, facade-entry counting, unbound-reference scanning.

The root cause of most of them is one thing. **The extractor was written three
times before it was written once** (§43, the second copy is how one thing becomes
two). Copying the member regex twice is what made a five-minute bug into a
three-file bug. After it became one tool, every earlier split was restored from
its original and re-run through it.

---

## S.6 — WHAT SHOULD HAVE HAPPENED

`node --check` proves a file parses. It proves nothing about whether a name
resolves, whether a member survived, or whether an object still answers to the
methods it used to. Every fault above that reached Noon reached him because the
check that would have caught it was written afterwards.

The checks that earned their place, in the order they should run:

1. **parity** — member count in equals member count out, matched by a regex that
   knows about `async`, `get`, `set` and `*`
2. **byte-identity** — every moved body identical to its origin
3. **import resolution** — every relative path exists from its new depth
4. **unbound references** — every name used is imported or declared *in that file*
5. **public-surface count** — the assembled object answers to as many members as
   before
6. **`check-anchors.mjs`** — every address still names a real symbol

Number 5 is the one that caught the QueOps near-miss: the first pass **silently
deleted `beginGhostCapture` and `endGhostCapture` from the public object.** Every
file parsed. `FutureCache` calls both.

---

## S.7 — THE STATE AT CLOSE

- **224/224 files in `js/` parse as ES modules**
- **932/932 relative imports resolve**
- **62/62 anchors resolve, 0 stale line comments**
- largest file in `js/`: **18,958 tokens** (was 32,594); **0 files over 20k** (was 3)
- `js/debug/` is **39%** of all code (was 42%) — still the largest single area
- 7 refactor-checkup todos written, one per remaining candidate

**Owed, unchanged from GG436:** `ms-85` — the middle battery leg, and the only
thing that answers linear-vs-quadratic on `physics.tick.gravity` at 55.6% of frame.

**Ready but not run:** `fix-todo-seams.mjs --write` (195 seams).
**Still Noon's decision:** `brain/cm/` — 335 files, a second copy of comments
already in `js/`, kept honest only by a hash.
**Untouched by design:** `ph_tick.js`. Do not restructure the thing about to be
optimised; the before/after comparison is worth more than the tidiness.
