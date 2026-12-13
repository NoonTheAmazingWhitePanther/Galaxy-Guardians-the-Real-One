# THE 255 LAW — measured before it is argued

*section `B255 · ONE BYTE PER FILE, ONE BYTE PER MAP (SYANIN 1.007)` · opened 2026-08-22 · evidence class RULE, not GATE*

**The proposal.** 400 becomes 255. A line index is one byte, 0 to 254. Every
`.js` over 255 lines becomes a folder. A router `.js` carries the imports.
The map of files takes a second byte: byte one is the file index inside the
folder, byte two is the line index inside the file. Two bytes address any
line in the engine.

**This is an addressing scheme, not a style rule.** That is what makes it
worth taking seriously and what makes it dangerous. ru_11 — an address is not
a label. If the two-byte address ever keys anything persisted, renaming or
reordering a file inside a folder silently reindexes every address that
points into it, with no error and every gate green.

---

## THE NUMBERS, TODAY

| | |
|---|---|
| files in `js/` | 498 |
| over 255 today | **34** |
| between 253 and 255 (the stamp pushes them over) | 2 |
| folders already under `js/` | 84 |
| largest real router/barrel | **108** (`js/config/cf_config-index.js`) |
| next largest routers | 89, 49, 29, 28, 27, 26, 25 |

**34 files, not 2.** The 400 law has two breaches. The 255 law has
thirty-four, and seventeen of them sit between 255 and 300 — close enough
that a single added feature crosses them and far enough from any natural seam
that splitting is arbitrary.

---

## THE ROUTER WORRY IS MEASURED AND IT IS SMALLER THAN IT LOOKED

The open fear was: *even routers can grow above 255, which makes it a bit
weird.* Measured, no router in this repo is close. The largest is 108 lines
and it is an index of the entire config surface. `de_router.js` is 27.

**A router only grows with the number of files it routes.** For a router to
reach 255 lines under the object-descriptor shape used here, its folder would
need roughly two hundred members — at which point the folder is the problem,
not the router. The recursion is real in principle and does not bite at this
scale.

**This weakens the objection but does not close it.** A folder that big would
be a legitimate V2 finding, not a crash.

---

## THE OBJECTION THAT ACTUALLY BITES

*Some functions have the right not to be divided.*

Longest single body measured: **`buildLines` in `js/debug/panel/pn_build.js`
— one method, roughly 362 lines.** Second: `js/debug/ai/ai_shell.js` at 243.

Under a 255 law, `pn_build.js` **cannot comply without cutting a function in
half.** Under the 400 law it merely reads as NEAR. That single file is the
whole argument between the two caps, and it is also the file this repository
has already agreed not to touch until the POCO screen has been read.

**So the 255 law cannot be ruled on until `pn_build.js` has been seen on the
device.** That is not a delay tactic. It is the only file that distinguishes
the two proposals, and it is EYE class.

---

## THE FOURTH CLASS THE 255 LAW WOULD CREATE

Under 400, a file over cap is either REFACTOR or FENCED. Under 255, a third
outcome appears: **files that are the right size for a human and the wrong
size for a byte.** Seventeen files sit at 255–300. Splitting them produces
two files of 140 lines each that are read together every single time. That is
not decomposition; it is a tax paid in navigation.

**Open question, unruled:** is the byte boundary worth seventeen arbitrary
seams? The answer is not obviously no. A hard, uniform, machine-natural limit
has value that per-file judgement does not, and *"just some files may be good
enough"* is exactly the exception that erodes a law until it stops being one.

---

## WHY THIS IS NOT DECIDED TODAY

**V2 thinking on this subject is not complete, and nothing declared when it
would be.** That is the honest state. The bars in ru_13 exist to answer
exactly this: the 255 law becomes rulable when the files it would govern have
accumulated enough recorded passes to say what they actually want.

Until then it is a RULE-class item and it stays open.

---

## verdict

*Filled at close, then rename this file so it ends in .done.md*
