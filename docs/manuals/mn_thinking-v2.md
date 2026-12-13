# mn_thinking-v2 — HOW TO RETHINK A FILE

*SYANIN 1.007 · companion to ru_13 · **written to be readable by an assistant that has never seen this repository***

This document is portable on purpose. It names no file, requires no tree, and
can be handed to any model, human or otherwise, alongside a single source
file and nothing else.

---

## 1 · THE ONE INVARIANT

**Same inputs, same outputs. The meaning of the file does not change.**

A V2 is not a better feature, a wider API, a fixed bug or a faster loop.
Those are ordinary work and they belong in V1. A V2 answers the *same*
question by a *different path*.

The test is mechanical:

- every export still exists, with the same name and the same shape
- every caller compiles untouched
- every gate that was green stays green
- given the same input, the same output — bit for bit where the domain allows

**If any of those move, it is not a V2. It is a new file wearing the name of
an old one, and it must be argued as a change, not smuggled in as a
rewrite.**

---

## 2 · THE THREE CLASSES — decide this first, always

| class | the question it answers | what it gets |
|---|---|---|
| **REFACTOR** | the same thinking, better arranged | a split, a fence, an extraction. **No bar.** Arrangement is not angle. |
| **RETHINK** | a second pass at the same problem | bars, then a clone. This document is about this class only. |
| **RECREATE** | the problem itself was understood wrong | archived whole, replaced by a new file with a new name. **No V2 — there is nothing to promote.** |

**Misfiling RECREATE as REFACTOR is the most expensive mistake available
here.** It means paying to rearrange a file that is already scheduled to
stop existing. Ask before anything else: *is this file answering the right
question at all?*

---

## 3 · WHAT COUNTS AS AN ANGLE

A bar is earned by a recorded pass that changed how the file gets from
question to answer. Not what the answer is.

Angles that have earned bars in practice, or plausibly could:

- **Iteration shape.** A loop becomes a table lookup. A recursion becomes a
  stack. Same result, different traversal.
- **Where the truth lives.** Two copies reconciled into one producer. A
  derived value stops being stored and starts being computed, or the reverse,
  measured.
- **Powers of two.** A modulo becomes a mask, a divide becomes a shift, a
  branch becomes an index. **Only where a measurement says it mattered** —
  otherwise this is decoration wearing an engineer's coat.
- **Comment architecture.** The prose reorganised so a reader on a small
  screen reaches the answer in one screenful instead of four. This is a real
  angle and it is chronically undervalued.
- **What the file refuses to do.** Often the strongest V2: the same behaviour
  with a capability removed, so a whole class of misuse stops being
  expressible.
- **Naming as addressing.** Identifiers that key persisted data are addresses,
  not labels. Making that visible in the file is an angle.

Angles that are **not** angles: renames, formatting, comment typos, repaying
a bug you introduced, adding a feature, tightening a loop nobody measured.

---

## 4 · THE PROCEDURE, FOR AN ASSISTANT WITH ONE FILE AND NO TREE

1. **Read for meaning, not for style.** Write, in one sentence, what question
   this file answers. If you cannot, say so and stop — you are not ready to
   rethink it and neither is anyone reading your output.
2. **List the exports and their shapes.** This is the contract. It is frozen.
3. **State the current path** from question to answer in three to six steps.
4. **Propose a different path.** Same contract, same result, different steps.
5. **State what your path costs.** Every angle costs something — memory,
   readability, a dependency, a lost affordance. **An angle presented as
   free has not been thought about.**
6. **Two answers, always.** *A · unconstrained* — the best version ignoring
   every house rule. *B · compliant* — the best version obeying them. Present
   both, recommend one, say why. This is not a formality; A is where the next
   rule change comes from.
7. **Reject your own proposal once, in writing, before offering it.** Then
   compare. The rejection is the comparison; without it there is only one
   candidate and no measurement.

---

## 5 · TOKEN DISCIPLINE IS PART OF CORRECTNESS

A rethink that costs more to read than the file costs to keep is a net loss,
and it is a loss that hides — nobody bills it.

- Do not restate the file back to whoever gave it to you.
- Do not explain what a for-loop is.
- Give the number, then the reason. Not the reason, then the number.
- If nothing changed, say *nothing changed* and stop. **Producing a diff to
  justify having been asked is the failure mode of this entire method.**

---

## 6 · WHY A FILE IS EVER "DONE"

It is not. **Completion is declared, not discovered.**

A meter fills at 22 bars because 22 was chosen, not because 22 is correct.
The number is arbitrary and it is honest about being arbitrary: its job is to
make *enough* a countable thing rather than a feeling, so that "we have
thought about this enough" becomes a claim someone can check.

**If the bars fill and the file still feels unfinished, the reasons written
in the sibling will say why. Read them before promoting. They are the only
record of what was actually understood, and they were written by people and
processes that no longer remember writing them.**

---

## 7 · THE THING NO ASSISTANT SHOULD PRETEND

An assistant reading this has no memory of the last pass over this file. It
did not grow between sessions. **The file grew; the reader reset.**

Everything that carries forward is an artifact on disk: the header, the
sibling reasons, the gates, this document. Write for the reader who has none
of your context and will have none of it again next time, because that reader
is the normal case and not the exception.
