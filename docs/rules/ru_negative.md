# ru_negative — THE SHADOW RULES

**Companion to `ru_12_two_answers.md`. Ruled at SYANIN 1.002, ordinal 41002.**

Every rule inverted, so that answer **A** can be written in two lines instead of
rediscovered in an argument.

**This file forbids nothing and permits nothing.** It is a standing record of
what each rule costs. A rule whose cost nobody can state is a rule nobody is
choosing — it is just a habit with a number on it.

Read it as: *if this rule did not exist, what would we do, and what would it cost
us.* Each entry ends with a **verdict** — whether the bet still looks right — and
those verdicts are the only part that should ever change.

---

## ¬ru_01 — the instrument may change the experiment

**Without it:** probe everything, everywhere, all the time. `MsProbe.call` on
every function. Panels live at 60 Hz. The Flow graph repaints per frame.

**What it buys:** total visibility. No blind spots, no gated steps you have to
reason about, no throttle to explain.

**What it cost us to keep the rule:** `FLOW_HZ = 4` instead of live. The Flow
graph is a snapshot, not a film. `VS_HZ = 4` for the same reason. Three ports
carry a claim guard specifically to avoid re-taking work.

**What it cost when it was broken:** MsProbe enabled a dead gravity path. The
console printed into the ring that was measuring it — ~35% of all JS in a
120-frame window was the instrument.

**Verdict: the bet holds.** The failures it prevents are unfalsifiable ones —
numbers that look fine and describe a program that was not running.

---

## ¬ru_02 — energy is not a constraint

**Without it:** run at whatever rate looks best. No governors, no dynamic
resolution, no dormancy.

**What it buys:** simpler code and a much simpler frame. Roughly a third of the
governor machinery exists for this.

**What it costs:** the target is a POCO C71 on a battery. An engine that drains
a phone is not shippable regardless of how it looks.

**Verdict: holds, and it is a target-device fact rather than a preference.**

---

## ¬ru_03 — things may be deleted

**Without it:** the nine mode pages would be gone. `check-maprule-surface` gone.
Old readmes gone. The tree would be materially smaller and easier to read.

**What it buys:** a clean tree. Less to walk, less to explain, faster gates.

**What it costs to keep:** `ARCHIVED_PAGES` in the page table. `archive/scripts/`.
Every readme back to era 1. **1871 files in the work member.**

**What it cost when it was broken:** `archive/2026/2026-08-02_presplit` is gone
from both members and twenty-five plans reference it. `check-dropped-imports` has
been unable to do its job since — this is R.10, still open, and it is the
strongest single argument for the rule in the whole project.

**Verdict: holds.** But the cost is real and growing, and a tiering policy —
archived-and-loaded vs archived-and-cold — is worth a ruling one day.

---

## ¬ru_04 — WASM, Workers and SharedArrayBuffer are allowed

**Without it:** physics on a worker. Rendering on a worker. WASM for the hot
loops. Probably a 4–8× headroom increase on the catch-up loop.

**What it buys:** genuinely the largest single performance opportunity available
to this project, by a wide margin.

**What it costs to keep:** single-threaded. `physics.tick` runs ~4× per frame on
the main thread and shows 7.6 ms per frame. Everything competes with the draw.

**What the rule buys instead:** it runs on a Pi, in any browser, with no build
step, no toolchain, no cross-origin isolation headers, and no `.wasm` artifact to
ship. **Zero dependencies is only true because of this rule.**

**Verdict: holds, and it is the most expensive rule in the set.** It is also the
one most likely to be revisited, and if it is, it should be revisited as a
*second build target* rather than a replacement — the Pi build is the identity.

---

## ¬ru_05 — close when there is something to close

**Without it:** no summary on a session that only fixed a typo. No ZIPSTAMP
rewrite. No brain regeneration. Maybe an hour saved per short session.

**What it costs to keep:** the 13-step close runs even on trivial arcs.

**What it cost when it was broken:** GG441, GG441b, GG441c, GG441d — four
artifacts under a naming scheme that could not count. Eleven artifacts with an
empty check list. **A session with no summary is a session that did not happen**,
and this project has proven that literally: the pre-split tree was lost and
nobody can say in which session.

**Verdict: holds.**

---

## ¬ru_06 — a check may share the bug's blind spot

**Without it:** gates could import the module and ask it about itself. Much
shorter, much simpler gate code. No AST readers, no text-parsing, no
three-independent-documents pattern.

**What it costs to keep:** `check-flow-graph` reads `mn_loop.js` as text rather
than importing `ORDER`. `check-page-contexts` boots a sandboxed copy.
`check-governor-modes` regex-reads `MODES` instead of importing the class.

**What it cost when it was broken, twice this arc:** `check-clip-probe` read
`ai_clip.js` as *text* — and text cannot fail an import, so eighteen green checks
described a file that could not load. The app died at boot. And
`check-virtual-screen` searched for the string `pointer-events` and failed on
the file's own comment explaining the property.

**Verdict: holds, and it is the rule most often violated by accident.** Both
failures were mine and both looked like compliance.

---

## ¬ru_07 — one repository

**Without it:** one repo. No constellation gate, no parity checks, no
`--pair` flag, no ordinal-belongs-to-the-constellation doctrine.

**What it buys:** roughly 58 gate claims disappear. Every close gets shorter.

**What it costs to keep:** two zips, two ZIPSTAMPs, two VERSION.txt files, and a
gate that exists solely to notice when they drift.

**Verdict: weakest bet in the set.** The stated reason was that docs and work
have different lifetimes, and that has not clearly paid for itself. **Worth a
ruling.** If they merged, `check-siblings --pair` would simplify too.

---

## ¬ru_08 — a signature may have several producers

**Without it:** compute the budget wherever it is needed. Let `fl_port` and
`ResolutionGov` each do `1000 / hz`.

**What it buys:** fewer imports, less indirection, modules that stand alone.

**What it cost when it was broken:** `SEL_PAGE`/`AIMS_PAGE` were duplicates of
the page table. The board's centring offset nearly came apart between painter and
hit-test. `mult` was hardcoded ×2 while `step` sat beside it reading as if it
were honoured — and that second producer-shaped lie is exactly why the sun knob
was written wrong.

**Verdict: holds.** Cheap to keep, and every violation has cost something.

---

## ¬ru_09 — a `.js` needs no `.md`

**Without it:** ship the code. Comment it inline. No sibling files.

**What it buys:** 473 fewer files. **Roughly half the tree.**

**What it costs to keep:** every module written twice, once as code and once as
argument. This session alone: `fl_model.md`, `fl_port.md`, `ai_clip.md`,
`vs_model.md`, `vs_port.md`.

**What it buys back:** the `.md` files are where the *reasoning* lives, and they
are what makes a nine-month-old decision recoverable. The inline comments say
what; the siblings say why.

**Verdict: holds, and it is the rule with the largest file-count cost.** Nine
files are in declared debt and the list may only shrink.

---

## ¬ru_10 — hand-edit the stylesheet

**Without it:** edit `styles.css` directly. Skip `gen-css`.

**What it cost when it was broken:** a hand-edit of a generated sheet, caught by
`check-css-identity` at close. And `box-sizing: border-box` silently vanished for
two artifacts because an unbalanced comment made CSS error-recovery swallow the
block after it — every gate green, because none of them read the sheet the way a
browser does.

**Verdict: holds.**

---

## ¬ru_11 — an identifier is just a name

**Without it:** rename `painting` to `ctx-painting` for symmetry. Rename
`normal` to `ctx-global`. The page table would be beautifully consistent.

**What it costs to keep:** five contexts adopted an existing id rather than a
tidy one. The Default ids are inconsistent on purpose. `ARCHIVED_PAGES` keeps
nine ids verbatim.

**What it would cost to break:** a user opens a page they arranged and finds it
empty. **No error, no log, every gate green.**

**Verdict: holds absolutely.** This is the one rule where answer **A** is
unshippable by definition, per `ru_12`. It is not a preference; it is a data-loss
property.

---

## ¬ru_12 — one answer

**Without it:** present the recommended solution only. Shorter replies.

**What it costs to keep:** a second option written on every rule-touching
proposal.

**What it buys:** the argument gets a fixed length. The cost of a rule stays
visible. **This file exists so that cost can be quoted rather than rediscovered.**

**Verdict: too new to judge.** Re-examine at 1.010.

---

## ¬ru_13 — a rewrite is a rewrite

**The inversion:** a file has no thinking version. Improve it, ship it, done.
Nothing declares which understanding produced it and nothing counts passes.

**What it forbids today:** roughly 1,200 lines of header across 498 files, and
every file sits two lines closer to the line cap for it. It forbids the cheap
move — noticing a better angle at 11pm and simply taking it — because a bar
costs a written reason and promotion costs an archived clone.

**What it cost when it was broken:** unknown, and that is the honest entry. The
rule is one artifact old. What is known is the shape of the loss it targets: a
file rewritten from a better angle with identical behaviour registers as ZERO
CHANGE everywhere else in this system. `co_version.js` counts what shipped;
nothing counted what was understood.

**The bet:** that "we have thought about this enough" is worth making countable
rather than leaving as a feeling. 22 is arbitrary and the rule says so.

**The known weakness:** the meter measures passes, not quality. Twenty-two
shallow reasons fill it exactly as fast as twenty-two real ones, and the only
defence is that the reasons are written down where the next reader sees them.

**Verdict: too new to judge.** Re-examine at 1.015, or the first time a meter
fills — whichever comes first.

---

## Maintenance

- A rule added to `ru_00_index` gets a `¬` entry here **in the same session**.
- Verdicts change; the entries themselves should only grow more specific.
- A verdict that reads *holds* for ten artifacts without its cost being paid is
  suspicious — it means either the rule is free, or nobody has tried to do the
  thing it forbids.
