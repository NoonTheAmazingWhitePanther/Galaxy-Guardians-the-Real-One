# The list that never recorded being read

`su_2026-08-13_the-list-that-never-recorded-being-read.md`
Loaded: **SuperHorsePirate 1.016, ordinal 21016** (`SuperHorsePirate-1_016-TEST.zip`).
No bump run this session — the ordinal below is the one that was loaded, not a
new one.

## What was asked, and what it turned into

Noon opened with a verification question about the FPS Piano: does dividing to
2, 3, 4, 8 or 256 really cut the screen, or does 256 still paint eight times as
the coupled model did?

**It really cuts.** `regionGrid` produces exact tilings — 2×1, 3×1, 2×2, 4×2,
16×16 at 23×43 px — coverage is exact at every value, `beginFrame` clips and
`flip` issues one `drawImage` per rect. `check-partial` 2389 PASS / 0 FAIL over
three runs.

**But the question had two numbers in it.** The Piano's ×N chips are the
*temporal* sub-division and stopped writing `partialRegions` in 1.013, exactly
because coupling them capped the engine at 8. Nothing in `js/debug/panels/`,
`js/ui/` or `index.html` writes `partialRegions` at all — only the knob table
does. Tapping Piano chips has never divided the screen. Two numbers, one word.

## The Post Process Buffer

One seat between a finished result and the screen. It always fetches, never
sends: a presenter asks where it already stood and gets a yes or a no. Nothing
moves — a decision moves.

**It is a scheduler, not a canvas.** Four kilobytes against the 3.93 MB a third
full-screen surface would cost at 360×682 dpr 2, plus the full-screen blit that
partial refresh exists to avoid. Budget is `RenderPulse.interval − ppbPadMs`,
borrowed from `qo_cost` rather than re-derived. One adapter steering one number
— the pad — because `rp_checkup.js` already exists to stop controllers each
inventing a clock, and thirty registrants would be that fault thirty times.

### The gate found the third floor

Admission by cost alone admitted **0 of 20** registrants at 100ms into a
15.67ms beat. A registrant costing more than a whole beat can never fit any
budget, so the buffer had become a wall. The beat cannot be lengthened, so the
oldest waiter always lands: something always presents, and an over-cost result
overruns visibly rather than vanishing.

**Fixing that broke the region tests, correctly.** Landing a tile into a region
this beat does not blit does not present it early — it loses it, written to a
stage sub-rect that never crosses to the screen and marked landed for a picture
nobody saw. So the region gate is absolute and no floor overrides it. Floors
buy time; they cannot buy address space. `ppbMaxDefers` therefore *names* a
region-blocked registrant starved instead of forcing it.

`ppbOn` defaults 0 and off is inert, not merely cheap — a CAN-FAIL admits a
9999ms registrant to prove pass-through consults no budget.

## The TODO door, and the button that did not exist

Noon reported a TODO button in the AI console that quits the console. The
console declares ten buttons and **none of them is TODO**. `TodoBank` shipped
complete in an earlier session — add, toggle, six categories, an ordinal per
row, a CARRY count — with no button, no panel and no door. Every todo ever
banked was in localStorage, unreachable.

So the reported fault could not be the reported control. The quit was never
reproduced and is **not** claimed fixed.

The door built for it prints into the transcript and mounts nothing: no
`createElement`, no `close()`, no `.hidden`. A surface that owns no element
owns no dismissal path, and the gate asserts that as source text rather than by
standing the console up — a console that failed to stand would read as a pass.

**CHECKLIST is present tense, TODO is past tense.** The gate fails if the door
ever reads `_CheckList`.

## The second axis

The real finding of the session, and it came from Noon's question rather than
from the code: **a row recorded when it was written and never when it was
looked at.** That is precisely how `W.3` sat open four sessions after it had
already been answered — someone checked, nothing recorded it, and every session
after had no way to know.

- `settle` — GREP / GATE / POCO / RULING. Not what kind of work an item is but
  who can finish it. `todo mine` lists only what a grep or a gate can settle;
  POCO and RULING are deliberately absent, because neither can be settled here.
- `check(id, verdict)` — the examination as its own event. STILL-OPEN is the
  common case and had nowhere to go before.
- **CARRY now means old *and* unexamined.** `carryAged` keeps the raw age count
  beside it so one cannot silently replace the other.
- **PREMISE-FALSE ends an item and keeps it.** The TODO button item was exactly
  this: banked as a bug, found never to have existed. Deleting it would have
  left the next session to re-derive the same finding from nothing.
- Open items with no verify line are counted as **wishes**, not work.

## Refused

An importer turning human-language `.md` into bank rows. A parser was written
and measured on this session's own files rather than argued about: 27 rows from
two house-format `to_*.md`, all correctly stamped — but in one file only 4 of 14
rows were real todos. The other 10 were a numbered *inventory* the parser could
not distinguish from a numbered *procedure*. **29% precision.** Noon dropped it.
The fix would have been a fence the author opts into, not better parsing.

## Files

Work: `js/core/co_post-buffer.js` (new), `js/core/governor/gv_knobs.js`
(+5 knobs), `js/debug/ai/ai_todo.js` (new), `js/debug/ai/ai_shell.js`,
`js/debug/de_ai-console.js`, `js/debug/history/hi_todo.js`,
`scripts/check-post-buffer.mjs` (new), `scripts/check-todo-door.mjs` (new).

Docs: this summary, `th_the-post-process-buffer.md`,
`th_liberation-by-physics.md`, `to_post-process-buffer_2026-08-13.md`,
`to_session-backlog-and-the-todo-door_2026-08-13.md`.

## Gates

| gate | result | runs |
|---|---|---|
| `check-post-buffer` | 43 PASS / 0 FAIL | 3 consecutive |
| `check-todo-door` | 51 PASS / 0 FAIL | 3 consecutive |
| `check-partial` | 2389 PASS / 0 FAIL | 3 consecutive |
| `check-boot-graph` | 6/6 entry graphs | 1 |

Two gate fixtures passed by accident and had to be rebuilt: the todo sort test
did not discriminate date order from ordinal order until the oldest row was
inserted last, and two aged ordinals collided at 21007.

## What is NOT measured

**Nothing in this session was measured on the POCO.** Every figure above is
Node or arithmetic.

- `co_post-buffer.js` is **unwired**; `find-orphans.mjs` will name it. Step 5 is
  one registrant, step 6 is the device gate.
- Whether `render.accumulate` falls with regions > 1 **on the device** is still
  UNKNOWN. Carried since 1.013 and the oldest open thing in the project.
- The AI-console quit Noon reported was never reproduced. The new door cannot
  close anything, which is a precaution and not a diagnosis.
- The QueOps two-ceiling work is not started. Two rulings owed by Noon: soft
  slices vs hard-plus-first-lands, and whether Piano sub-channels are an
  alternate view of a cell rather than a layer on `subDiv`.
- `ai_todo.md` and an updated `hi_todo.md` are owed under `ru_09`.

## Ledger

Not appended. The session id is not known to this member, and `ru_05` is
explicit: a gap in an append-only record is recoverable, a wrong line is not.
