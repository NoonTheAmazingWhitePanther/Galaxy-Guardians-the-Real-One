# ru_09 — THE SIBLING LAW

Open this before reading any `.js` past its `@role` line.

---

## The law

**A module's `.md` sibling is where its intent lives. Reading the code without
it gives you structure, never purpose.**

Since 1.002 the comments left the code. What remains in a `.js` is a pointer
per section — `// → rp_red.md#min-keys`. The prose those pointers reach is not
decoration; it is the only record of *why* the code is shaped this way, and it
frequently contains the ruling that forbids the change you are about to make.

## What Claude owes

1. **Name the sibling.** When opening a `.js` beyond its `@role` line, say
   which `.md` you need. Ask in batches before work starts, not one at a time
   mid-task.
2. **A missing sibling is a finding, not a shrug.** Say so by name, in the
   session summary, in a list. Do not let it pass silently.
3. **Structure-only reads are labelled.** If the sibling is absent, any read of
   that module is structural. Say "structure-only" and mean it.
4. **Withhold intent-dependent recommendations.** A change that turns on why
   something was written waits for the sibling. A change that turns on what the
   code demonstrably does need not.

## Why it is a law and not a preference

`fp_screen.md` states the Piano's top line exists *"so the Piano can present as
though the display ran at any rate between 15 and 240 Hz."* That intent had
never been wired — the top line set the key count and not the beat, so a 30Hz
selection still painted 60. Reading `fp_screen.js` shows a knob being written
correctly. Reading the sibling shows the knob was written to do something it
does not do.

The same session, `check-animops` §9 was found to forbid a placement that
measurement said was correct. The gate held, because the gate was a ruling.
Rulings live in prose. Code cannot argue with you about intent, and it cannot
tell you that a previous session already decided.

## The generation rule

Siblings are produced by `scripts/gen-comment-split.mjs` from prose blocks in
the `.js`. They are **not hand-written**, and a new module does not get one
until that runs at close. So a module written this session having no sibling is
expected; a module written four versions ago having none is a gap.

`check-anchors.mjs` verifies pointers against siblings that exist. It cannot
report a sibling that was never generated — which is exactly the record nothing
reads (T.14). The absence has to be carried by hand, in the summary, until the
generator has run.

## Look in the right repo first

**`js/**.md` lives in DOCS. `js/**.js` lives in WORK.** That is `ru_07`, and it
is the first thing to check before calling a sibling missing.

At 1.011 eleven modules were reported absent — `co_render-pulse`, `mn_loop`,
`re_renderer`, `re_accumulator`, `gv_screen`, `gv_render`, `de_fps-counter`,
`co_anim-ops`, `re_sun-atlas`, `re_dot-atlas`, `re_dot-atlas-renderer` — and
**all eleven were present in the docs repo the whole time.** Six stages of work
were done structure-only against prose that was already uploaded.

So the finding this law asks for has a precondition: search BOTH members before
declaring a gap. A sibling reported missing from WORK alone is not a finding,
it is a member that was not opened.

## Do not regenerate wholesale

`gen-comment-split.mjs --write` builds a `.md` from the prose **currently in the
`.js`**. The docs copies are the accumulation of many sessions.
Running it across the tree at 1.011 produced 414 siblings that were shorter than
their canonical counterparts in **413 cases** — `co_render-pulse.md` came out at
119 lines against 380 — and it stripped the source comments on the way out.

Had those been merged, 36,488 lines of prose would have been replaced by a
fraction of themselves. Reverted from `archive/`, which is why that law exists.

**Run it for a module that has no sibling. Never across the tree.**

## The real standing gap

The eleven siblings above are now STALE, not missing. 1.011 rewrote the beat,
the counter, the ledger, the play step and the density ladder; the prose still
describes `pulseHz` as the rate mechanism and `realFps` as the frame rate.
Bringing them current is prose work in the DOCS repo and is owed.


---

## THE GENERATOR LAW (added 1.012, paid for twice)

This rule was written about the sibling generator. It is about **generators**.

**Run a generator for the one module that needs it. Never across the tree.**

Twice now a generator has been pointed at a whole surface and has replaced
accumulated prose with a fraction of itself:

- **1.011** — `gen-comment-split.mjs --write` across the repo.
- **1.012** — `gen-knob-info.mjs` rebuilt `de_knob-info.js` from the **2**
  inline comments `gv_knobs.js` actually carries. The file had **165**.

The 1.012 case names the real fault: **the source of truth and the
generator's source were not the same thing.** The 163 missing descriptions
lived only in the generated file — whose own header says never edit by hand,
and which the generator offers to overwrite. The only surviving copy was the
one you are told not to touch.

So before running any generator, ask the question that would have caught both:

> **Does the generator's input contain everything the output currently holds?**

If the answer is no, or unknown, the generator is a deletion tool. Do not run
it. Say so as a finding and hand the ruling up.

`gen-knob-info.mjs` is under this hold until `gv_knobs.js` carries all 163
comments. Per `ru_03` the alternative is archive, never delete.
