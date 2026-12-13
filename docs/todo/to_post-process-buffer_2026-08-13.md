# to_post-process-buffer

written 2026-08-13 · 1.016 · category: perf

Thought: `docs/thoughts/th_the-post-process-buffer.md`.
Five fronts arrived in one message. They are separated here because only the
first has a shape; the other four are each their own item.

---

## A · The Post Process Buffer

**Shape.** One module, `co_post-buffer.js`. A registry of presenters, a
deadline per presenter, a measured cost per presenter, and one `due()` gate
shared by all of them. No canvas. No second accumulator.

    1. co_post-buffer.js — register(id, kind, deadlineMs), ready(id, payload),
       fetch() returning what may land this beat
       → verify: node --input-type=module --check; set-then-get round trip on
         every declared knob; a registrant with a deadline of 0 is refused
    2. The ledger — landed / deferred / late-by per registrant, in ms
       → verify: a forced 40ms stall on one registrant shows as late on that
         registrant and on no other
    3. The text face — one line per registrant, printable from the console
       → verify: the printed line and the ledger disagree in zero fields
    4. check-post-buffer.mjs, with mutation tests
       → verify: 3 consecutive clean runs; ≥3 CAN-FAIL mutations fire
         (deadline ignored, deferral not counted, two registrants sharing a slot)
    5. Wire ONE registrant only — the console text face
       → verify: MsProbe shows a new label; render.drawAll.* unmoved in Node
    6. POCO gate — ms-0 / ms-85 / ms-140 with the buffer in and out
       → verify: the POCO votes. Until then the cost is UNKNOWN.
    7. Only after 6: wire the remaining presenters, one per step

**Do not build step 7 before step 6 answers.** The whole claim is that the
buffer is cheaper than the disorder it replaces, and that is a device question.

**Adapt.** One adapter, not one per panel. Reuse `rp_checkup.js`'s clamped hz
and `due()` — it exists precisely so three controllers cannot each invent a
clock, and thirty would be worse than three.

**Route awareness.** The buffer reads `Partial.rects()` and `RenderGov` rather
than deciding anything about them. A result bound to a screen area is deferred
until the region carrying it is the one being presented; a result bound to no
area (text, sound) is never deferred for that reason. This is a read, one way.

---

## B · The plans are reachable — most are not on a button

Verified in 1.016, not remembered:

- **15 templates in 4 sections** (RENDER 5, PHYSICS 3, GUI 3, SYSTEM 4), reached
  by the **MORE** button in the AI console shell. Four categories is not a
  truncation — it is all of them.
- **33 recipes**, and **only 8 are chips**: `fidelity-check`, `fidelity-now`,
  `anim-check`, `ms-0`, `ms-85`, `ms-140`, `ms-battery`, `the-check`. The other
  25 — `baseline`, `two-walls`, `field-audit`, `load-ladder`, `grid-pitch`,
  `atlas-blit`, `tour` and the rest — have no button anywhere and are reachable
  only by typing the verb.

**That is the missing GUI, and it is a one-file fix**: the recipe book already
carries id, title, glyph and blurb for every entry, so a picker over `RECIPE`
is the same widget the MORE button already draws over `SECTIONS`.

    1. A section field on each recipe, or a derived grouping
       → verify: every one of the 33 lands in exactly one section
    2. A picker over RECIPES beside the MORE picker
       → verify: count of pickable entries === 33; every id resolves to a script
    3. check-recipes-surface.mjs extended to assert reachability
       → verify: CAN-FAIL — hiding one recipe from the picker is detected

---

## C · Templates carry no version — the staleness is unaskable

A template's keys are `id, section, glyph, title, minutes, blurb, needs, eye,
script`. **There is no version and no stamp.** `todo_claude.md` §4 says no
stamp, no "since then"; `hi_todo.js` already learned this for todos and
`hi_store.js` for test results. The template book never did.

    1. Add `written` (ordinal) to every template and every recipe
       → verify: gate fails if any entry lacks one
    2. Print `written 21008 · now 21016 · 8 builds old` above a run
       → verify: a template written this build prints "current"

Probe keys changed in 1.008. Anything scripted before that is not comparable,
and right now nothing says so.

---

## D · Benchmark rebuild

`de_benchmark.js`, 522 lines, fenced from the split and **slated for
recreation, not refactor**. Unchanged by this work. Its own item.

## E · Automate Accumulator during a run

Named, not shaped. Needs one sentence answering: which knob does it turn, on
what evidence, and what does it put back if the trial loses? The auto-tuner
already answers all three for its ladder (`at_step.js`, `at_trial.js`); if this
is that mechanism pointed at trail knobs, say so and it is small.

## F · Frame skipping into the general accumulator

Stated as: skipping should join the accumulator and the general governors
rather than remain a last resort. Agreed in direction, but `CLAUDE.md` §6 —
prefer not drawing over drawing faster — is the current law, and this reverses
its emphasis. **This one needs a ruling from Noon before any code.**

---

## CARRY

Items A–F all stamped 1.016. None carried yet.
