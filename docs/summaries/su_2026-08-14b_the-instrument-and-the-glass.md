# The instrument, and the glass
*1.019 → 1.020 · ordinal 21020 · 2026-08-14*

## Where it started
Not with code. With a transport problem: Noon could not get the AI console's
output off the phone, and asked whether a QR code rendered in the app and
screenshotted here would decode to the same bytes.

It would. That was measured rather than asserted — a console-style payload
encoded, resampled to screenshot resolution, decoded, SHA compared. Identical.
The first decoder tried, OpenCV, passed a 1,200-byte code and failed a 600-byte
one at 12.7 px/module; non-monotonic, which is a fragile detector and not a
capacity wall. zbar was clean to version 40 at 2,900 bytes.

None of which mattered, because **the door already existed**. `ai_say.js:61` is
`cmd_export()` — Blob, object URL, the whole transcript as `.txt` — and the
console shell has had an EXPORT button on it the entire time. Eight blob
download sites across the repo. Spck has no download manager; Chrome does.

Two hundred lines of QR encoder, avoided by reading the file that was already
open. The session's first result was that it did not need its first task.

## The old numbers, and the ruling
Noon ruled: archive the GG439 physics figures, start fresh, one prime test.

The case against was made once and lost cleanly. 1.017, 1.018 and 1.019 touched
no physics — they were CSS, palette and console-surface sessions — so
`gravity = 3.06µs × particles, exponent 1.0028` had not rotted; it is a property
of the algorithm, not of a stylesheet. And the old figures were never lost in
the first place: they are written in `wi_gravity-curve-2026-08-03.md` and in
`to_todo.md`, which is to say they were in the docs repo the whole time nobody
could get them off the phone.

Ruled anyway, and taken. ARCHIVE, per `ru_03`. Not deleted.

## `prime` — the ballot the device never got
`de_benchmark.js` line 2 has said *"BEST PREFERENCES … fenced from the split:
slated for recreation, not refactor"* for some time. Noon's "one prime test, and
I do not care if the phone runs an hour" is that recreation.

Built to answer one question: how much load does this device carry at its own
refresh. Returns to base every rung. Bisects between the rung that held and the
one that missed. Re-measures the winner, because one run is not a result.

**The anchor is the part that earns the hour.** A ladder walked in order under a
warming SoC returns a clean, monotonic, entirely false ranking in which later is
always worse — an hour of that data ranks the heatsink. One fixed rung re-runs
every four trials; the rise in its p95 is the throttle and nothing else. ×1.25
voids the run.

**The empty world is measured first.** If the device misses its refresh with
nothing in it, the cost is chrome, and no amount of particle-hunting finds it.
That early exit is why Noon expected an hour and got three seconds.

One bug was caught in review before it shipped: the ceiling read
`ScreenGov.effectiveHz`, which is `min(panel, screenTargetFps)` — and
`screenTargetFps` is a knob. An auto-tuner holding that lever could lower the
target until every rung passed and report a triumph. The panel is a fact about
glass; the target is an opinion. `ru_06` in a new costume.

## The file that did nothing
`ai_prime.js` was delivered unwired, with the two registration edits described
in prose. Noon: *"If it's not connected and wired what is it for. I don't get
it."*

Correct, and it is the fault this project keeps repeating — `co_post-buffer.js`
built and gated at 43 PASS and unwired since 1.018; `queOpsPostLane`; `ai_mask`'s
ADAPT/M1/RED. Reachable from code, reachable from no thumb.

Both edits were in files already loaded. `check-prime-wired.mjs` now gates the
wiring rather than the test: import present, name in `PARTS`, verb in `VERBS`,
`cmd_` matching, no duplicate key across parts. Two mutations fire. The second is
the one worth having — dropped from `PARTS` while the import stays is the silent
version: file loads, nothing complains, the verb simply does not exist.

## What the glass said
First device run, and it was worth more than an hour of soaking.

**The panel is 90Hz.** Nobody knew. Every "60fps" in this project's history was a
number this project invented about a device it had not asked.

**Which makes 60 the wrong target.** 90/60 is not an integer, so 60fps here needs
alternating one-beat and two-beat frames: it averages 16.67ms, graphs as a clean
60, and stutters on the thumb. The honest rates are 90, 45, 30.

**And the verdict was void anyway.** `screenTargetFps` held the engine at 30
against 90Hz glass. Every rung missed for a reason that was not load, and the
report printed THE ANSWER: NONE as though that meant something. It now refuses.

**The instrument was also lying about its own units.** `p95 22.30ms` against an
11.11ms ceiling is not "twice too slow" — it is 2 × 11.11, one missed refresh,
exactly. And `late 38.9%` was inflated by scoring 11.3ms frames as failures when
they are on-time beats with jitter on them.

Reconstructing the run as 82% single beats and 18% doubled reproduces the
reported `avg 13.05ms`. On that data the millisecond rule says ~100% late; the
beat rule says 18%. **The old instrument inflated failure roughly 2× on jitter
alone.** `check-prime-beats.mjs` asserts both rules against the real numbers and
re-derives the beat arithmetic in a different shape, per `ru_06`.

## `hello` — the raw test
Noon: *"reset all defaults … the raw test, not the user test … the Chrome version
looks bad VS the spck, that is because it was changed manually many times."*

**It was not Chrome.** `localStorage['gg-user-prefs']` persists every hand-set
knob — `co_prefs-store.js:59` collects anything `isManual` that did not come from
a machine. Two browsers, two stores, two different-looking engines running
identical code. The 30fps override that voided the prime run was one entry, and
there are 182 knobs with no record of how many others were sitting manual.

The ask contained a contradiction that was named rather than papered over:
"reset all defaults" and "everything on top of everything" pull opposite ways.
Factory ships *with* optimisations on. Raw means driving knobs to their most
expensive positions, which is itself a pile of overrides. They are different
configurations answering different questions.

Three stages, all built, on Noon's ruling of all-three-now.

**Stage 1 archives before it wipes, and reads the archive back byte-identical
before releasing a single knob.** If the copy did not land, nothing is touched.
`resetAllVariables()` flips memory only and the prefs autosave is an 800ms race,
so the key is cleared explicitly — then every knob is read back, and any survivor
stops the run by name. A benchmark on a half-reset engine reports a factory
number for a hand-tuned machine, and nothing about the output looks wrong.

**Stage 2's honesty is the unclassified count.** Eleven knobs of ~182, each
justified from that knob's own comment in `gv_knobs.js` rather than from what its
name suggests. The report says plainly that it is NOT everything, and that the
rest sit at code defaults which may themselves be optimisations. A floor that is
honest rather than a maximum that is asserted.

**Stage 3 sweeps at the ceiling, not at zero.** A knob governing work
proportional to particles shows nothing on an empty stage — which is how live
wiring gets filed as dead, and `cmd_sweep` has always swept at whatever happened
to be on screen. Verdict in milliseconds for size and beats for meaning: a 3ms
win that removes no dropped refresh changed a number, not the picture.

## What was refused
The Piano DOM migration, asked for at close.

`to_todo.md:204`, written at 1.019, already says it: THE PIANO DOM MIGRATION IS
NOT SCOPED. Two blockers, neither resolved — the chrome move takes the Piano's
controls off AimsCast, and `ru_01`, because the Piano is an instrument watching
the frame pipeline and rebuilding its surface changes what it observes. 1,771
lines across 14 modules, 7 drawing chrome.

And the sequencing was wrong twice: `fps-piano/fp_screen.js` is the only writer
of `screenTargetFps`, the knob that voided the prime run, so rewriting it
mid-investigation destroys the evidence — while `prime`, `hello`, `he_raw` and
`he_sweep`, some 730 lines, have never run on the POCO.

## What is true at close
Three verbs exist that did not. One device reading exists that did not, and it
overturned an assumption every prior session was built on. Four files are wired,
gated, and unrun.

The instrument was wrong about its units and was corrected by the first device
report it ever produced. That is the whole argument for asking the glass.
