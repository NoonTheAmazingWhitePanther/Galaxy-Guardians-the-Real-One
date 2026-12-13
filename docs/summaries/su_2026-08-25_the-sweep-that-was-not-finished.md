# su_2026-08-25 · The sweep that was not finished the first time

**SYANIN 1.009 · ordinal 41009 · closed 2026-08-25**

Gates opened at **45 PASS / 11 FAIL / 16 CRASH** across 72.
Gates closed at **74 PASS / 4 FAIL / 0 CRASH** across 78.

---

## The finding that matters most

I fixed a bug, declared it closed, and was wrong.

`ab`, `sweep` (in two files) and `curve` each capture a knob's value before a
measurement and restore it afterward. All four captured it through
`ManualOverrides.get()` — the exact chokepoint the new gain tree hooks — so with
a live master over that knob's group, the captured value was the GAINED number.
Restoring it would permanently write the current multiplier into the base,
surviving even after the master returned to neutral. Four sites found, four
sites fixed, gate written, moved on.

Two batches later, grounding an unrelated wiki entry for `rest`, I found a
**fifth site in a file the first pass had already touched.** The first search
had been a spot-check dressed up as a sweep.

That triggered a real one: a pattern search across the entire tree for
`was/prev/orig/keep`-named captures, then a second pass checking every `.get()`
call followed by a `.set()` within twelve lines. **Two more** — hello's own
sweep, grow's own probe. Seven sites total.

I also checked several `.get()` calls that *looked* like the bug and confirmed
they aren't: `he_raw.js`'s verification read, `ai_world.js`'s applied-value
display, grow's quality score. Not everything shaped like the bug is the bug,
and the fix touched only what needed it.

`check-gain.mjs` now greps **each fixed file by name** — 32 PASS — so one site
regressing is named specifically, not merely proven abstractly possible.

**The lesson is not "I missed three sites." It is that the first sweep's
incompleteness was invisible to me until unrelated work walked into it.** A
search that finds something and stops is indistinguishable from a search that
found everything.

---

## Sixteen crashes were not sixteen findings

Every `*-surface` gate hardcoded `/home/claude/gg` — the checkout the split
happened in, which no artifact since has unpacked to. Fifteen also read a
pre-split original from `/tmp`, a scratch file that ceased to exist the same day
it was made. They had not run in a long time, and the sweep printed sixteen red
lines that read as sixteen problems.

`scripts/lib/split-origin.mjs` resolves the repo from its own file location and
lets the comparison half **SKIP** while the behaviour half **RUNS**.
**26 live claims were recovered** — assertions that had been passing invisibly
the entire time, including dormancy's six and aims' four `_dirty` writers.

Six gates skip whole, and that is a verdict rather than a shortcut: every claim
in them compares the original's *behaviour* to the split's, so no half survives
losing the original. **A SKIP is not a PASS and exits clean** — it is a question
that can no longer be put, not a finding. Exiting non-zero on it would make every
sweep red forever for something nobody can act on, which is how a red gate stops
being read at all.

---

## Built

**The master desk.** `gv_gain.js` — proportional gain, neutral at ×1, applied at
READ and never written into a knob, so returning a master to neutral is exact
rather than two lossy trips. 22 generated section masters; a section of one gets
none, because a master over a single knob is two producers of one value.
`km_page` rebuilt from a 10-screen text list into collapsible strips of baked
rotaries — and rebuilding it surfaced that the whole page had been drawing at
1/dpr of its intended size its entire life, on every device that isn't dpr 1.

**Handy Bot.** Renamed from AI CONSOLE — display strings only. `id: 'ai-console'`
and every `gg-*` address stayed untouched, because those are addresses and
renaming one orphans real data on a real device with no error and every gate
green.

**The Legend page.** Fast / Normal / Hardcore. Fast and Normal are *derived* from
the same `VERBS` table `cmd_help` prints from, so they cannot drift from it.
Hardcore is hand-written and lazy-loaded — `check-legend.mjs` proves by reading
source text that no static import names the wiki folder, and that the dynamic one
is gated behind both "level is hardcore" and "not already loaded".

**68 of 68 verbs have a Hardcore entry.** Every one read from live source or a
doc verified against live source first. Along the way: `ai_world.md` was found to
overclaim its own coverage (its header names eleven verbs, its body explains two),
and `mask` was nearly written from a false memory of an unrelated system before
reading its imports caught it.

**Also:** the byte map, the share tray (six writers into one slot, silently
overwriting — the queue's own auto-arm was eating armed byte maps), the touch
coverage probe, the split transcript, history export at half its former size,
and `tree.txt` sharded from 1,366 tokens to a 416-token router.

---

## What the close itself proved

The `readme1st` row cap I wrote mid-session, on the theory that one busy ordinal
could blow the file's budget, **fired on this very close**: 614 rows archived, 9
kept, 1,662 tokens against a 1,700 budget. The span had capped ordinals; nothing
had capped rows.

`gen-knowledge` also refused to run because `tree.txt` had not been regenerated
after the bump — and it was right. `VERSION.txt` and `co_version.js` are two
files carrying the version, and `bump-version.mjs` writes only one; the
constellation generator writes the other. Worth a ruling: that is a second
producer of one fact, exactly the shape this session spent all day removing
elsewhere.

---

## Standing, unchanged and now louder

**Not one pixel of this has met the POCO.** The master desk, the strips, the
rotaries, `MASTER_TRAVEL = 400`, four rotary columns at dpr 2.75, the 50/50
split pane, the Legend page's sticky heading — all of it is desk arithmetic and
EYE-class guesses.

`hello knobs` has been first in the queue for many artifacts, and this session
added more unverified surface than any before it.
