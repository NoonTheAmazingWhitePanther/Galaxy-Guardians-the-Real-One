# A crash is not a finding

**SYANIN 1.007 → 1.008 · ordinal 41007 → 41008 · 2026-08-22**

Nineteen gates had not run in months. The tally said they were red. Red is a
result; these were silence, and the difference is the whole session.

## The 400-line law got its gate, and the law was already broken

`check-line-cap.mjs`, 212 lines, three live mutations. `readme_claude.md` had
said *"No unfenced .js over 400 lines in js/"* and *"the 400-line law has no
gate"* three lines apart. Only the second was still true: `ai_world.js` was 537
and had crossed quietly, because a law whose only instrument is a human reading
a readme measures how recently someone read the readme.

The blocker the readme named was a canonical fence marker. It is
`// @fence <reason, 24+ chars>` in the first 25 lines. `de_benchmark.js` already
carried its ruling as prose inside `@role` — *recreation, not refactor* — and
**prose is not checkable**, which is precisely why the law had no gate.

Both breaches are now fenced rather than split. Noon's ruling: a split is
arrangement, not angle (ru_13), and seams cut against a cap that may become 255
are seams cut twice.

## The runner, and the mistake it was built out of

A first pass ran all 72 gates and classified by exit code. `node x.mjs` exits 1
when x REPORTS A FINDING and exits 1 when x THROWS — the same number. The
result was announced as **PASS 44 · FAIL 28 · CRASH 0** while seven of the
twenty-eight were dying on ENOENT and had never checked anything.

`check-gate-paths.mjs` already says it in its own header: A GATE THAT CRASHES IS
NOT A RED GATE. IT IS NO GATE. It had been printing those `/tmp/orig_*` paths,
red, on every run. Nobody connected its output to the fact that the same gates
were silent.

`run-gates.mjs` classifies by OUTPUT. Then `check-bake` broke it: that gate
deliberately throws inside a paint to prove a failed layer does not block a
frame, prints the trace, and goes on to report 19 PASS. Death now requires a
trace AND no verdict reached. Six mutations, all firing.

Real numbers: **PASS 45 · FAIL 11 · CRASH 16.** Not 28 findings. Eleven.

## The cut was always made in the artifact, never in the producer

Three times, one disease.

`bx_files.list` — roles cut in the shipped bundle, generator still emitting
them, so `brain/` regenerated the fat version every close. `check-budget` was
measuring the copy nobody reads: 43,242 tokens against a 14,500 budget.

`tree.txt` — header claimed FOLDERS ONLY since 1.005; `gen-tree.mjs` kept
writing 1,202 rows including every filename. `ondemand/tree_full.txt` was
byte-identical to the work-root copy: the full listing was moved out and the
original never deleted.

A hand-edited generated file always does this. Every regeneration silently
undoes the cut and nothing reports it, because the file still looks right.

**The roles were never the bulk.** 31,469 bytes cost 11,866 real tokens —
0.73 bytes per token at the old estimate, because every `|`, every hash and
every camelCase export splits. THE FORMAT WAS THE COST. So `bx_files` shards by
the same key as `fn/`, `an/` and `ondemand/bx_ro_`, and becomes an index to
itself: 69 shards, largest 51 lines. B15 applied to the file B15 was measured
against.

Boot tier **72,677 → 20,120** against a 35,478 ceiling.

## Two token tables, and the only gate that could have caught them was dead

`check-budget.mjs` and `gen-brain.mjs` each carried a chars-per-token table.
They agreed because someone copied the numbers, which is the state every ru_08
violation is in on the day it is made and never on the day it is found.

`check-boot-tokens.mjs` — the one gate using a real tokenizer — imported
`gpt-tokenizer`, which was not in `package.json`. Crashed, therefore never run.
Same for `css-tree`. Both declared; both gates alive; `check-boot-tokens` has a
finding nobody had seen: **boot reads 1,415 tokens against a 1,200 ceiling.**

`scripts/lib/tok.mjs` is now the one producer, exact when the tokenizer is
installed and `(est)` when it is not. Measured: `.list` files tokenize at 2.65
chars per token, not 2.28. The old constant over-charged by 14% — pessimistic,
which is why nothing broke and why nobody looked.

`check-hello.mjs` read five BARE filenames. It only ran if you had `cd`'d into
`js/debug/ai` first. Nobody had. Fixed, and it reports **26 PASS / 0 FAIL** —
a gate on the longest-standing device debt in the project, silent since the day
it was written.

## ru_13 — the file declares its thinking

Every `.js` carries which thinking wrote it, separately from which version
shipped it. Line 1 is an address (ru_11), written once, never edited. Line 3 is
a 22-bar meter, painted empty. A bar costs a written reason in the `.md`
sibling; the header holds the count and the sibling holds the reasons and the
script refuses when they disagree — ru_06, because a meter that is its own only
witness is a number a tired hand types at the end of a long session.

Full does not rewrite anything. It makes a file ELIGIBLE, and promotion is a
CLONE, NEVER A MERGE: the V1 goes to archive intact, the V2 is written fresh
from the reasons, and the gates decide whether it is the same file — not the
diff, and not a reading.

**As of now every file in the repository is V1. 498 of them.** That is a
provenance claim, not a quality claim: written by the thinking available the
first time the problem was understood.

The benchmark taught the third class. REFACTOR is the same thinking better
arranged. RETHINK is a second pass. RECREATE means the problem itself was
understood wrong — archive whole, no V2, nothing to promote. This repository
keeps mistaking the third for the first.

## Page 2

The knob master page: 185 knobs, one surface, sorted by panel, with the ones no
panel surfaces marked as orphans — those are the reason it was asked for.

Adding a fourth page forced a fix. `setFace(console, stats, guiedit)` was three
booleans: eight states, four legal, and every reader guarded with its own copy
of the negation chain. A fourth flag means sixteen states and a dozen chains to
find, with any missed one reading the new page as the panel face. The face is
now one value in `dr_faces.js`; the booleans are derived getters, so twelve
readers keep working and cannot drift. Three visibility snapshots collapsed to
one, owned by the face that took it.

Order: **console, knob master, gui layout, statistics.** It is an array.

Three things wired wrong and fixed: `_toPanel` was the panel surface's transform
and meaningless on a face that does not use it; `window.innerWidth × dpr`
reconstructs a number the canvas already knows and disagrees the moment the
canvas is not full-window; and `try/catch` does not catch an async rejection —
`show()` is async, so the rejection lands after the try block returned.

And one gate caught me. `check-widget-ids`: *duplicate member "list": CATALOG
and SELECT*. I had copied `co_ms-probe.js`'s duplicate-member throw into a
barrel that does not merge. It threw at boot on a collision that does not exist.
ru_06 again, in the same session it was written down.

## What the device still owns

`KnobCatalog.orphans` needs the 37 manifests fetched — it cannot be counted at
a desk. 168 of 185 knobs have no MsProbe label, and a label is only added once
someone has confirmed on a device that it covers the work the knob governs.
Every geometric number in the new folder is a guess: row 30px, tile 148×34,
slop 10px, long press 420ms, double 320ms.

The sensitivity `dx / 160 × span` is the one most likely to be wrong. It decides
how far a thumb travels to cross a knob's full range, and there is no honest way
to pick it without a thumb.

## The 255 law is one device session away, and has been since it was proposed

34 files over 255. Thirty-three split cleanly. `pn_build.js` cannot: `buildLines`
spans lines 8 to 370 — **363 lines in one method, in a file of 371.** The method
is the file. It is the only thing separating the two proposals, and it paints,
so it waits for a screen.

Nine of the 34 are `core/`, `rendering/` or `physics/`. Splitting hot-path files
before the POCO has been read means a split cost cannot be told from the ten
other unverified subsystems. ru_01.

`hello knobs` and `hello` are still first on the device list. The desk half of
that debt was paid today. The device half is the only thing left.
