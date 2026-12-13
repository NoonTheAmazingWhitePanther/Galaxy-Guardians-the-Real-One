# A syntax check is not a load check
*1.022 → 1.023 · ordinal 21023 · 2026-08-16 · FORCE-CLOSED, DOES NOT BOOT*

## Read this first

**The app does not launch.** Blank page, unstyled buttons, boot veil stuck, AI
console empty. This artifact was force-closed on Noon's instruction so the work
survives into a new thread. It is not a working build and must not be treated as
one.

**The first question next session is not what 1.023 broke. It is whether 1.022
ever booted.** 1.022 shipped the `∞` key and three removed Piano clamps across
five files, and nothing in the record shows any of it on a screen. The `rates`
sweep that ran in Chrome ran against the pre-close build.

## THE SWEEP WAS READING THE WRONG CLOCK

`rates` ran and reported 5Hz → 86.4fps, 15Hz → 90.0fps, `held x1:100%`.

That is not a throttle failure. `requestAnimationFrame` in `mn_loop` is
unconditional; `screenTargetFps` reaches `RenderPulse.setSlots` and gates
`shouldDraw()`. **The knob throttles drawing and never the callback.** Every
period in VsyncProbe's four rings is callback-to-callback — a clock the knob was
never going to move. The sweep measured the loop free-running at panel rate while
drawing at 5.

The table's `even` and `held` columns were describing different things, and I
built it that way. `x1:100%` at every rate below 24 was true, meaningless, and
read as a rate held perfectly.

A draw-interval ring now sits alongside. `drew(t)` is called from the draw branch
**unconditionally** — a counter that only exists when a probe is enabled is the
`SunGravMap` fault and ru_01's origin. Gated against known-truth cadences, three
runs: x1→90.0, x2→45.0, x3→30.0, x6→15.0, x9→10.0, x18→5.0, all one bucket;
alternating 1,2 → 60.0fps and **two** buckets, which is the judder the old column
could not have shown.

**The one real result from that run is the `js` column, and it stands.** 1.32ms
not drawing, 4.60ms drawing every beat: on an empty stage **drawing costs ~2.6ms
and everything else ~1.4ms.** The first clean separation of draw-from-rest this
project has. Callback rate falls from 90fps at 15Hz to 37.5fps at 90Hz, with the
crossover between 24 and 30.

## I BROKE THE BOOT, AND THE MECHANISM IS THE FINDING

A python edit computed a slice whose end index preceded its start. That yields
`''`. And `s.replace('', block, 1)` **prepends**. Thirty orphaned lines landed
above the imports of `ai_world.js`.

    ReferenceError: L is not defined at ai_world.js:5:18

Restored from the sealed 1.022 zip, redone with `str_replace`, which cannot do
that. **Slice arithmetic on source text has no floor under it.**

## AND node --check PASSED IT

`const dr = L.draws;` is valid syntax at module top level. It parses, it survives
an import graph, and it throws the instant it evaluates.

Every gate I leaned on this session was `node --input-type=module --check`. That
proves a file parses. **It does not prove a module loads.**

I wrote a load-shape gate to close the hole and **deleted it**: it allowed
`VariableDeclaration` at top level, so re-injecting the exact bug passed clean.
The check shared the blind spot of the bug it was written for. ru_06, caught by
its own mutation test before it shipped — which is the process working, one step
later than it should have.

## THE GATE THAT WOULD HAVE CAUGHT IT ALREADY EXISTED

`check-free-names-ast.mjs` crashed at the 1.022 close with
`ERR_MODULE_NOT_FOUND` and was filed alongside the seventeen hardcoded-path
gates. **It is not one of them.** It needs `acorn`, which is not in
`package.json`.

    clean                 464 files · 0 free names
    mutation injected     464 files · 1 free name    <- fires
    restored, 3 runs      0 / 0 / 0

**It would have caught this at the 1.022 close if it had reported the missing
package instead of dying on it.** Its own message says exactly what it is for: a
free variable is a ReferenceError with a delay on it.

ru_05 already says a gate must be reachable before its result means anything.
This is that rule earning its place.

## 22 GATES CRASH RATHER THAN RUN

Counted at this close. `check-hello` dies on `ENOENT 'ai_hello.js'` — a bare
relative path. `check-bake`, `check-boot-graph`, `check-dropped-imports`,
`check-animops` and eighteen more.

**V.1 is no longer a tidiness item. It is why a boot-breaking bug shipped.**

## What was ruled out, and by what

    syntax               node --check, all touched files
    free names           check-free-names-ast, 464 files, 0
    imports/exports      repo-wide named-import resolution, 0 real breaks
    co_version.js        valid, serial 23
    index.html           no version-stamped or absolute asset paths
    styles.css, main.js  present at the paths index.html names

Not ruled out: the five Piano files from 1.022, a stale ES module cache, and
anything behind the 22 crashing gates.

## What would settle it in one step

The devtools error text. When a line number was supplied once this session, the
cause was found and fixed in a single move.
