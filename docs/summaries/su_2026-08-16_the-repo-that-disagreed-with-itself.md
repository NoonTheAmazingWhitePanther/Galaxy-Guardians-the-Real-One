# The repo that disagreed with itself
*1.020 → 1.021 · ordinal 21021 · 2026-08-16*

## Where it started
With a conversation that crashed. The session that fixed the 90/45 oscillation
ended mid-delivery — five files handed over individually, no zip cut — and the
share link to it does not fetch: `claude.ai/share` renders client-side, so the
page returns meta tags and nothing else. The transcript was recovered from the
project's own chat history instead.

Noon's instruction was to harvest it and then **check whether any of it had
already landed**, rather than assume. The check was the right call. None of it
had. `gv_screen.js` was 87 lines with `else if (raw >= 45) this._hz =
Math.round(raw)` still live on line 46; `ai_prime.js` and `ai_hello.js` had zero
occurrences of freeze or thaw; `check-screen-hz.mjs` was absent from the repo
entirely.

## THE 1.020 ARTIFACT WAS INTERNALLY CONTRADICTORY, AND EVERY GATE WAS GREEN

Before touching the oscillation, the version surfaces were read. They did not
agree, and they had not agreed at the moment 1.020 was declared closed.

| surface | said |
|---|---|
| work `co_version.js` — **the source of truth** | serial **19** |
| work `VERSION.txt`, `INDEX.md`, `index-repo.html` | 21019 |
| work `ZIPSTAMP.txt` | **1.020 · 21020** |
| docs `VERSION.txt` | **21020** |
| docs `INDEX.md`, `index-repo.html` | **21007** |
| docs `readme.md` | `# SuperHorsePirate 1.020`, *"PAIRED at ordinal 21020"* |

Three separate faults in one pair.

**The serial bump never landed.** `bump-version.mjs` writes exactly one file and
that file still said 19. The `ZIPSTAMP` announced a version that existed nowhere
in the source.

**The docs `VERSION.txt` was hand-edited, and could be proven so.** Its header
read `repo: docs` while its members list marked `work   <- you are here`. In
`gen-constellation.mjs` both fields are written from the same `me.id` variable.
No run of the generator can produce a file where they disagree. The file's own
footer says editing it by hand is how one truth becomes two, and it had been.

**`gen-constellation` had not actually run in docs since 1.007.** `INDEX.md` and
`index-repo.html` were nine artifacts stale. All three files are written in one
pass, so a `VERSION.txt` newer than its two siblings is itself the evidence that
the pass did not happen.

A full `ru_05` close ran over all of this. Every gate passed. **Nothing in the
repository has ever read the repository's own version.**

### The repair
Serial moved 19 → 20 and `gen-constellation` was run into both repos, which
brought all six generated surfaces into agreement at 21020 before any other work
started. The date was held at 2026-08-14 rather than taking the day's date:
1.020 was not being minted, it was being landed.

## `check-constellation.mjs` — 56 PASS · 3 clean runs · 8 mutations
Per `ru_06` it does not import `gen-constellation.mjs`. A check that reuses the
generator's parser will compute the generator's wrong answer and agree with
itself. The ordinal is derived **twice in two shapes** — regexed out of the text,
and by importing `co_version.js` and reading `VERSION_ORDINAL` — and the two must
match before any surface is judged against either.

The assertion that would have caught 1.020 is `the marker names the same repo as
the header`. It asks one question of two fields written from one variable.

Eight mutations fire, including `index-repo.html` deleted → **fails cleanly, no
stack trace**, and the ordinal arithmetic broken *inside* `co_version.js` → the
two derivations disagree and neither is used.

The eighth is a rule, not a case: **run it against one repo without `--solo` and
it refuses.** Pairing is the failure the constellation exists to prevent and it
takes two repos to see. A silent skip is what let 1.020 out; `--solo` makes the
skip a sentence someone typed.

## `check-gate-paths.mjs` — RED ON PURPOSE · 18 of 78 files, 92 sites
`check-prime-wired.mjs` opened `/home/claude/w/SuperHorsePirate-1_019-work/…`
and three files in a scratch folder. After the repo rename it threw ENOENT and
died. **A crash in a run of twenty gates reads as a broken environment, not as a
finding**, so it gets skipped rather than fixed. It had been dead for an unknown
number of artifacts while appearing on gate lists.

That one was caught by eye at 1.021, one message after the identical fault was
flagged in `check-menubar-surface.mjs`. The sweep this session found **seventeen
more**, which is five times the three the record was carrying.

Two things count as findings: a filesystem-absolute path, and a version-stamped
directory. The second is the subtler one —
`../SuperHorsePirate-1_019-work/x.js` is relative and still rots at the next
bump, because it names an artifact rather than a repo.

Comments do not count. A path in prose cannot crash anything, and a gate
matching its own comment is a fault this project has already paid for once. It
was re-run with both kinds of path written, quoted, inside a comment; the site
count did not move.

### The scanner desynced on five files, and said so
`/['"]/ ` is an ordinary regex and it opens a quote that nothing closes. Five
files came back UNSCANNABLE on the first run — **and every one of them would
have reported CLEAN under a scanner that swallowed the error instead of
admitting it.** It tracks regex literals and character classes now, and reports
0 unscannable. When it loses its place it still fails rather than going quiet.

## The oscillation, landed at last
`gv_screen.js`, 87 → 177 lines. The dead line adopted the app's own
frame-doubled rate as a panel fact; `bakeFrames` follows `effectiveHz`,
`re_sun-atlas._keyOf()` carries `bakeFrames` in its cache key, so the sun rebaked,
the rebake dropped frames, the drop held the reading, and the loop ran with a
~3s period. The visible symptom was the starmap re-clamping.

- **`MIN_PANEL: 55`** — a reading matching no panel rate is discarded *and
  counted*. 55 and not 50: a steady 50fps is a struggling app, and 50 would have
  swallowed it. Same bug, one notch quieter.
- **`CONFIRM: 3`** — ~6s of consistent evidence before the panel moves. A refresh
  rate does not flicker; anything that flickers is not one.
- **`freeze()` / `thaw()`** — `prime` and `hello` pin the panel in a `finally`.
  A sample window is longer than the 2s eval period, so an unfrozen detector can
  move the ceiling partway through the rung it is judging. `ru_01`.

Detection and reporting continue while frozen. Only the commit stops, so a run
can still say what the detector saw while pinned.

## `check-screen-hz.mjs` — 34 PASS · 3 clean runs · 9 mutations
It imports the real `ScreenGov` and drives its real `tick()` and `_eval()` with
synthetic delta streams. It replays the exact oscillation and asserts zero panel
changes — and asserts **`bakeFrames` holds steady through the storm**, which is
the assertion that means no atlas rebake. `hz` was the cause; `bakeFrames` was
the damage.

The mutation worth keeping: **the fix reverted but its explanatory comment left
in place → 5 fails.** The comment quotes the dead line verbatim, so a grep for
`raw >= 45` matches forever. The gate strips comments before asking whether the
line is gone, and separately asserts the comment *is* there — a fix that stops
explaining itself is the next session's bug.

## Three things the gates caught that were mine
**The harness was counting the wrong number of evaluations.** `feed()` let
`tick()` self-evaluate on its own 2s schedule, so a 240-frame feed silently
landed two extra evals — and a one-eval hysteresis test passed three evals'
worth of evidence and reported green. Counting evaluations is the entire subject
of a hysteresis gate. `feed()` pins `_lastEval` now, and `tick()`'s own
scheduling is asserted separately so the thing being suppressed is proven real.

**100Hz is swallowed by the 12% band around 90.** My unusual-panel test failed
for a real reason and the reason predates this bug. Widening a matching band
while fixing a feedback loop is how one repair becomes two. The unusual-panel
path is tested at 85 instead, and the swallow is now **asserted as KNOWN** so
changing it later is a decision rather than a surprise.

**`check-prime-wired.mjs` contained `existsSync(...) || true`.** An assertion
that cannot fail. It was written to stop the dead absolute path from throwing,
and it turned the one question the gate is named for into a no-op. `ru_06` again,
and the second time in three sessions that a gate has been found agreeing with
itself.

## A correction shipped in code, not only in prose
`ai_prime.js` printed `read from the glass, not assumed`. `ScreenGov.hz` is an
inference from our own frame deltas and it can be wrong in exactly the situation
a benchmark creates — which is how the oscillation got in. It prints `INFERRED
from frame deltas` now, and `_primeDetectorNote()` reports how many readings
matched no panel rate during a run, and warns loudly if the panel committed a
change while frozen.

## What this session did not do
`hello knobs` and `hello` have **still never run on the POCO.** Nothing here has
been on a screen. Every figure in this document is Node arithmetic, which is not
a result.

`BootVeil.report()` owed since 1.016. `co_post-buffer.js` unwired since 1.018.
`he_sweep`'s noise floor is declared, not measured. The `WGUI60` bracket still
asks for a rate 90Hz cannot hold evenly.

**18 scripts still hold absolute paths.** The gate names them; the repair is a
separate job and was not folded into this one.

## First three things on the device
1. **`hello knobs`.** The list before any surgery. It has been first on this list
   for three artifacts.
2. Watch the starmap for two minutes. The oscillation had a ~3s period and its
   symptom was visible without any instrument at all.
3. `prime` — and read the detector note under PANEL before reading the answer.
