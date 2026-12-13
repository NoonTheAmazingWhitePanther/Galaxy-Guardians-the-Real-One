# ru_13 — THE FILE DECLARES ITS THINKING, AND THINKING VERSIONS SEPARATELY FROM CODE

*declared SYANIN 1.007, ordinal 41007, era 4 · enforced by `scripts/stamp-thinking.mjs`*

---

## THE LAW

Every `.js` in `js/` carries, as its first lines, a declaration of **which
thinking wrote it** — not which version shipped it.

```
// File thinking V1
// Re edited : 2026-08-22T09:41Z V1.007 N3
// Great Growth Defined : [██████░░░░░░░░░░░░░░░░] 6/22
```

**Line 1 is an address, ru_11.** Written once. Never edited by anything. A V1
file that improves is still a V1 file, because improvement is not promotion.
The only thing that changes line 1 is a clone, and a clone is a different
file.

**Line 2 counts re-edits.** Absent until the first one. `V?` is read from
`js/core/co_version.js` at run time, never from a filename and never from a
zip stamp.

**Line 3 is the meter.** 22 bars, painted empty at birth.

---

## AS OF 1.007, EVERY FILE IN THE REPOSITORY IS V1

498 files. This is declared, not discovered. Some of them are plainly better
thought out than others and it does not matter: **V1 is not a quality claim.
It is a provenance claim.** It says *this file was written by the thinking
that was available the first time this problem was understood.*

That is the honest description of all 498. Nothing here has yet been written
twice on purpose.

---

## WHAT FILLS A BAR

**One bar is one recorded pass that changed the angle.** A typo is not
growth. A rename is not growth. Fixing a bug you introduced is not growth —
it is repayment.

A bar costs a written reason of 24 characters or more, appended to the file's
`.md` sibling under `## thinking`. The header holds the count; the sibling
holds the reasons; the script refuses to proceed when the two disagree.

**Two witnesses, ru_06.** A meter that is its own only witness is a number a
tired hand can type at the end of a long session.

---

## WHAT FULL MEANS — CLONE, NEVER MERGE

22/22 rewrites nothing. It makes the file **eligible**.

1. Read all 22 reasons.
2. Copy the V1 file to `archive/`, unchanged, header intact. **ru_03 —
   orphanage, never deletion.** The V1 file is the record of what was
   understood then, and destroying it destroys the only evidence that the V2
   is better.
3. Write the file fresh from those reasons. Same path, same exports, same
   behaviour.
4. Line 1 becomes `// File thinking V2`. The meter repaints empty.
5. **The gates decide whether it is the same file.** Not the diff, and not a
   reading. `check-free-names-ast.mjs`, `check-the-check.mjs`,
   `check-siblings.mjs`, `check-line-cap.mjs`, and whatever surface gate owns
   that subsystem.

**Clones without merge.** A merge blends two thinkings into one file that
belongs to neither, and then nobody can say what the V2 actually changed.
Pixel-perfect painting: the new layer replaces the old layer whole, and the
old layer is still in the file.

`stamp-thinking.mjs --promote` prints this recipe and writes nothing. **A
script that can silently replace a file is a script that can silently lose
one.**

---

## V3 IS NOT SPECIFIED, AND THAT IS THE POINT

V2 proceeds exactly as V1 did — declare, edit, fill, promote. What V3 looks
like cannot be written down today, because the reasons that would fill a V2
meter have not been written yet.

**A law that specified V3 in advance would be a law that had already decided
V2 was going to fail.**

---

## THE BENCHMARK CLASS — NOT EVERY FILE WANTS A V2

`js/debug/de_benchmark.js` is 521 lines and slated for recreation, not
refactor. It taught this distinction, and the distinction is now law:

| class | what it needs | what it gets |
|---|---|---|
| **REFACTOR** | the same thinking, better arranged | a split, a fence, a constants extraction. Meter untouched — arrangement is not angle. |
| **RETHINK** | a second pass at the same problem | bars, then a V2 clone. |
| **RECREATE** | the problem itself was understood wrong | archive whole, write a new file with a new name. **No V2. There is nothing to promote — the V1 answered a question that turned out not to be the question.** |

The third class is the one this repository keeps mistaking for the first. A
file scheduled for recreation must never be split, refactored, or given
bars — that is paying to move furniture already sold.

---

## THE COST, STATED

The stamp is 2 to 3 lines per file. Across 498 files that is roughly 1,200
lines the repository did not have, and it pushes every file 2 lines closer to
the 400 cap. `ai_world.js` becomes 539, not 537.

**Open question for a ruling — RULE class, not work:** does
`check-line-cap.mjs` discount the thinking header from its count? Arguments
both ways. Not decided here.

---

## WHAT THIS LAW DOES NOT CLAIM

It does not claim the AI gets better between sessions. It does not. **The
files accumulate; the assistant does not.** What carries forward is the
knowledge bundle, the summaries, the gates and these headers — artifacts, on
disk, that a fresh session reads.

That is the entire mechanism. The bars are how a repository remembers having
thought about something, precisely because nothing else in the loop
remembers.
