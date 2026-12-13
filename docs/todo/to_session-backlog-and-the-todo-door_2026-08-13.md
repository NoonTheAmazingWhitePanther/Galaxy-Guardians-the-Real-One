# to_session-backlog-and-the-todo-door

written 2026-08-13 · 1.016 · category: gui

Two surfaces are being confused with each other. This file separates them and
lists what is owed from the last ten sessions.

---

## 1 · The finding: there is no TODO button

Verified in 1.016, not remembered.

- The AI console shell declares **ten buttons**: `→ CLAUDE`, `MORE`,
  `HISTORY`, `✕`, `CLS`, `COPY`, `EXPORT`, `FRAME`, `CENTRE`, `PROFILE`,
  `CAPS`, `?`. **None of them is TODO.**
- `TodoBank` (`hi_todo.js`) is complete — add, list, stats, six categories,
  a version ordinal per entry, a CARRY count. Its only consumers are
  `ai_history.js` and `hs_panel.js`. **It has no button, no panel and no
  door.** Every todo ever banked mid-run is in localStorage and unreachable.

So the button that "quits the chat bot" is not a broken TODO button — it is
some other control, because the TODO button does not exist. The quit itself
still needs reproducing before it is named; `de_check-list.js:292` closes the
checklist after `sendToAi()`, which is the nearest candidate and is not the
same thing.

**Do not build the button before reproducing the quit.** A control added on
top of an unexplained dismissal inherits it.

## 2 · The two surfaces, separated for good

| | CHECKLIST button | TODO (to build) |
|---|---|---|
| module | `de_check-list.js` | `hi_todo.js` |
| shows | **this session's owed checks** | **former sessions' untested todos** |
| horizon | one session | every session since the entry was banked |
| closes by | ticking a check | testing the item, or the item ageing into CARRY |
| lives | droplist CHECKLIST | AI console, new button |

**The line: CHECKLIST is present tense, TODO is past tense.** A check belongs
to the session that owes it. A todo belongs to every session that did not test
it. They must never share a list, because a session's owed checks reset and a
carried todo must not.

`TodoBank` already computes `carry` — open entries whose ordinal is below the
current VERSION_ORDINAL. That number is the whole point of the TODO surface
and nothing displays it.

    1. Reproduce the quit; name the control that does it
       → verify: the same tap, three times, same outcome
    2. TODO button in the console shell, opening TodoBank's open rows,
       sorted oldest-ordinal first, CARRY count in the header
       → verify: opening it leaves the console open (the §1 fault, tested for)
       → verify: an entry banked in a prior version shows its version, not today's
    3. CHECKLIST scoped to this session only
       → verify: a check ticked last session does not appear this session
    4. check-todo-door.mjs
       → verify: 3 consecutive clean runs; CAN-FAIL — a todo with no ordinal
         is rejected; a carried entry counted as current is detected

## 3 · Instructions to the AI, for the TODO surface

To be carried in the button's own text so they are read where they apply:

> Every item here is a **question, not an order** (`CLAUDE.md` §7). Verify
> before working it and say which it was — a stale todo costs more than a
> missing one.
>
> Check the item's ordinal against the current version. Anything banked before
> **1.008** predates the probe-key change; `physics.tick.gravity` and
> `physics.tick.cleanup` no longer exist, so nothing scripted before 1.008 is
> comparable to anything measured after it. Say UNKNOWN rather than compare.
>
> Do not close an item from this list. Closing is a rename
> (`todo_claude.md` §6) and it happens in the docs repo, not in the app.
>
> Never restate a prime goal or target number from memory. `to_todo.md` line 1
> says whether one exists at all, and it has been wrong before.

## 4 · The ten sessions to go through

Nine summaries exist plus the index; this session is the tenth and its summary
is not yet written.

    1. su_2026-08-10_three-splits
    2. su_2026-08-11_the-rate-is-the-frame-count
    3. su_2026-08-11b_the-poco-voted
    4. su_2026-08-11c_counting-the-paints
    5. su_2026-08-12_the-grid-that-ate-the-trail
    6. su_2026-08-12_the-screen-is-the-accumulator
    7. su_2026-08-12_the-sheet-became-an-output
    8. su_2026-08-12b_one-render-scape-to-256
    9. su_2026-08-12c_the-control-you-cannot-reach
   10. 2026-08-13 — this session, unwritten

**Read them for owed checks, not for narrative.** Three of the four 08-12
sessions were partial-rendering work and the item they all end on is the same
one: whether `render.accumulate` actually falls with regions > 1 **on the
device**. That has been deferred to POCO measurement since Step 1 and is still
UNKNOWN.

## 5 · Owed from this session

- `co_post-buffer.js` is **unwired**. `find-orphans.mjs` will name it. Step 5
  is one registrant — the console text face — and step 6 is the POCO gate.
- `ppbOn` defaults 0. Nothing changes until it is turned on.
- QueOps two-ceiling work is **not started**. Two rulings are owed by Noon
  before any code: soft slices vs hard-plus-first-lands, and whether Piano
  sub-channels are an alternate view of the cell rather than a layer on
  `subDiv`.
- `check-post-buffer.mjs` — 43 PASS / 0 FAIL, three consecutive clean runs.
  `check-partial.mjs` — 2389 / 0, unaffected.
- Every figure produced today is Node or arithmetic. **The POCO has not voted
  on anything in this session.**

## CARRY

Items 1–4 stamped 1.016, none carried. §4's recurring item — the accumulate
measurement — has carried since 1.013 and is the oldest open thing here.
