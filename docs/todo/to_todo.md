# to_todo — THE WORK TREE

*Level 5 · the WORK view. The full 374-line tree is `SDocs/todo/to_todo.md`.*
*Where each item LIVES is `to_index.md` — on demand, not at boot.*

**PRIME GOAL — RESTATE IT. The old figure was derived from a model that measurement killed.**

**MEASURED GG439** (POCO, world 0.5, grid live, `avg 10 3 4`, full data in
`docs/wiki/wi_gravity-curve-2026-08-03.md`):

    physics.tick.gravity  =  3.06 us  x  particles      LINEAR, exponent 1.0028

| bodies | particles | gravity | frame |
|---:|---:|---:|---:|
| 100 | 5,730 | 17.5ms | 48.7ms |
| 120 | — | 23.3ms | **48.3ms · 20.7fps** (the only leg with a baked atlas) |
| 140 | 9,288 | 28.4ms | 67.6ms |

**Two points, two loads, 0.13% apart per particle. There is no quadratic term
and no wall — the grid works and the cost is a CONSTANT.**

**~~`frame_ms = 22.2 + 5.48 x substeps`, 160 planets at 30 constant reachable
today~~ — STRUCK GG439.** That model predicts ~25ms at 85 bodies and 1 substep;
measurement says **43.0ms**. Wrong by more than 2x, and it steered the agenda
for four sessions. At 120 with a baked atlas the frame is 48.3ms against a
33.3ms target. **Subtract gravity entirely and 160 still lands near 38ms.**
160 at 30 is not one optimisation away. Restate the goal from measurement.

**~~26.5ms (49%)~~** superseded: 23.3ms at 120 bodies, 32.6ms at 140.

**INDEX BY PARTICLES, NEVER BY BODIES.** `spawn N` draws random sizes:
57.3 particles/body at 100, **66.3 at 140 — a 15.8% drift**. Indexed by body,
that drift reads as a sharp algorithmic knee between 120 and 130, and GG439
spent two turns and a device A/B chasing one that does not exist. Every `ms-*`
recipe should record `particlesIntegrated` beside the body count.

---


---

## H.6 IS LAW HERE TOO — EVERY SECTION CARRIES A STAMP

*From PirateHorse 1.001, every `##` section in this file opens with:*

```
*written <YYYY-MM-DD> · <VERSION> · category: bug|perf|fidelity|gui|doc|idea*
```

**Why:** `W.3` sat here as open for FOUR SESSIONS after GG434 had already
answered it. A stamp does not close anything — it makes the question askable:
*written at 1.001, now at 1.006, has anything since then touched it?* **Without
the stamp there is no "since then".** Sections predating the version scheme are
marked `(pre-versioning)` rather than back-dated, because inventing a version
for them would be the only false thing in the file.

Full law: `docs/manuals/mn_history.md` H.6 and H.7.

## W.CUT.GG439b · THE ATLAS IS PART OF WARM — CLOSED

**`warm` certified the gravity grid and nothing else**, so a measurement could
open while every body was still baking its first billboard. `dotatlas.draw`
swung **six-fold** across the seven-load sweep — 6.03 · 9.22 · 9.57 · 4.94 ·
2.77 · 17.20 · 8.19 ms/frame — **with no relation to body count**, and
`render.drawAll.bodies` posted spreads of 113%, 118%, 147%, 188%. Three of
seven frame readings were unusable and the cause was the instrument.

**Three files:** `re_dot-atlas.js` gains `DotAtlas.bakes` (counted at the TOP of
`refresh()`, before the canvas exists, because `!cache.billboardCanvas` is the
only signal and the next block destroys it) plus `window._DotAtlas` as a read
door · `ai_gui.js` gains `_atlasState(quietMs = 700)` · `ai_ops.js` gains
`cmd_warm` phase two.

**A QUIET WINDOW, not a target count.** Nobody outside DotAtlas knows how many
first bakes are due — bodies die, spawn, and an off-screen body is never drawn
and so never baked — but everyone can see how long since the last one. `ok` is
TRUE when the handle is missing, so a reader without the door is told
*unknown*, never *cold*. **Every exit runs it**, including "grid already WARM"
and the SMALL refusal.

**Deliberately NOT wired to the fact graph:** an unsettled atlas costs render
accuracy, not physics, and failing the step would skip readings that are valid.

**CONFIRMED on device GG439:** `atlas SETTLED — 140 first bakes, none for
11.2s`, and `coverage` read `render.drawAll.bodies` at a clean **3.577**.

**STILL OPEN:** the gate closes the BOOT bake, not the cadence. `avg` recorded
**225 more `captureSprite` calls** inside its own window after `warm` reported
settled, and `render.drawAll` still posted 110% drift. Density changes, or
bodies entering view.

---


---

## WHERE THE ITEMS WENT

*split 2026-08-06 by `scripts/gen-todo-split.mjs`. One item, one file —
the filename IS the backlog, so a directory listing needs no opening.*

| section | items | folder |
|---|---:|---|
| C · THE EGRESS — the work must be able to leave the device | 4 | `docs/todo/C-egress-work-must-be/` |
| B · THE PERSON HOLDING THE PHONE | 2 | `docs/todo/B-person-holding-phone/` |
| G · GATES THAT ARE NOT AS GREEN AS THEY READ | 1 | `docs/todo/G-gates-green-they-read/` |
| R · THE RECORD — history segments, baked animation, and the corpus | 6 | `docs/todo/R-record-history-segments/` |
| E · THE ENERGY MISSION — the repository as a pollution instrument | 6 | `docs/todo/E-energy-mission/` |
| Z · PIXEL-PERFECT ATOMIC SIMULATION IN SUPER ZOOM | 3 | `docs/todo/Z-pixel-perfect-atomic/` |
| V · THE EXPLAINERS — clips, and why the scripts already exist | 4 | `docs/todo/V-explainers-clips-why/` |
| P · THE PROFILE IS THE PRODUCT | 5 | `docs/todo/P-profile-product/` |
| T · THE FRAME-SKIPPING TRACK AND WHAT SITS AROUND IT | 4 | `docs/todo/T-frame-skipping-track/` |
| S · THE TWO SPLITS THIS SESSION OWES | 2 | `docs/todo/S-two-splits-this-session/` |
| K · KNOBS — THE LAW THIS SESSION PAID FOR | 2 | `docs/todo/K-knobs-law-this-session/` |
| W.0 · CLOSED 2026-07-28 → see `to_done.md` | 1 | `docs/todo/W-findings/` |
| W.AUDIT · GG439 · THE GATE SWEEP — EIGHTEEN FINDINGS | 7 | `docs/todo/WAUDIT-gg439-gate-sweep/` |
| W.START · THE FOUR BRACKETS — BUILT, RUN, REMOVED. THE REPLACEMENT IS A DECISION. | 4 | `docs/todo/WSTART-four-brackets-built-run/` |
| W.VERIFY1 · WHAT A DOUBLE-CHECK PASS FOUND — 1.010 | 1 | `docs/todo/WVERIFY1-what-double-check-pass/` |
| W.LOGIN · ACCOUNTS — THE HALF THAT NEEDS A SERVER | 1 | `docs/todo/W-findings/` |
| W.PROFILE-PAGE · IT IS A CONSOLE SHEET, NOT YET A DEBUG PAGE | 1 | `docs/todo/W-findings/` |
| W.TPL-RESET · SIX TEMPLATES `reset` AND NEVER SPAWN — NOT FIXED | 1 | `docs/todo/W-findings/` |
| W.GUI-COST-GATE · A LEGITIMATE ZERO-BODY TEST THE GATE REFUSES — NOON TO RULE | 1 | `docs/todo/W-findings/` |
| W.VSYNC-NEGATIVE · THE FRAME SPLIT REPORTED A NEGATIVE GAP | 1 | `docs/todo/W-findings/` |
| W.REBASELINE · NINE KNOBS WERE STUCK MANUAL | 1 | `docs/todo/W-findings/` |
| W.MSPROBE-SILENT · MsProbe RECORDED NOTHING ON THE DEVICE — 1.013 | 3 | `docs/todo/WMSPROBESILENT-msprobe-recorded/` |
| W.FALSE-PASS · MY OWN TEST GREEN-TICKED AN EMPTY SET | 1 | `docs/todo/W-findings/` |
| W.PLAN-GRAMMAR · ~~"no step in this list did not establish it"~~ FIXED 1.014 | 1 | `docs/todo/W-findings/` |
| W.RAYS.CAUSE · IT WAS THE ATLAS KEY. THE COLOUR ANIMATES. | 2 | `docs/todo/WRAYSCAUSE-was-atlas-key-colour/` |
| W.RAYS · `sun.rays` IS 7.24ms — 56% OF ALL DRAWING. MY CAP KILLED THE ATLAS. | 3 | `docs/todo/WRAYS-sun-7-24ms-56-all/` |
| W.PRESENTER · 61% OF THE FRAME IS OUTSIDE EVERY TIMER WE OWN | 1 | `docs/todo/W-findings/` |
| W.CACHE-STALL · ONE 51.5ms STALL IN 60 SECONDS | 1 | `docs/todo/W-findings/` |
| W.SHELL · WHICH BROWSER IS THE DEFAULT — AND WHAT IT COSTS TO SWITCH | 3 | `docs/todo/WSHELL-which-browser-default/` |
| W.READ1 · THE FIRST DEVICE READINGS — PirateHorse 1.005, 140 bodies | 3 | `docs/todo/WREAD1-first-device-readings/` |
| W.COLL-BROAD · THE BODY BROAD PHASE IS O(N²) — MEASURED | 1 | `docs/todo/W-findings/` |
| W.SPRINGS-GAP · 1,830 SPRINGS UNSOLVED AT 140 BODIES | 1 | `docs/todo/W-findings/` |
| W.WEBVIEW · THE PREVIEW SHELL IS NOT A BROWSER | 1 | `docs/todo/WWEBVIEW-preview-shell-browser/` |
| W.PREFS · EVERYTHING A USER CHANGES MUST SURVIVE A REFRESH | 1 | `docs/todo/W-findings/` |
| W.GUI60 · GET TO 60fps AT ZERO PLANETS — THE MAJOR CUT (Noon, GG440) | 8 | `docs/todo/WGUI60-get-60fps-at-zero/` |
| W.INDEX-GHOST · `gen-index.mjs` REBUILDS AN ARCHIVED FILE — GG440 | 1 | `docs/todo/W-findings/` |
| W.CHECKUP · THE GLOBAL AUDIT — THE MAJOR NEXT WORK (Noon, GG440) | 6 | `docs/todo/WCHECKUP-global-audit-major-next/` |
| W.FIDELITY · THE REGISTER — DECLARED GG439, NOTHING BUILT YET | 8 | `docs/todo/WFIDELITY-register-declared-gg439/` |
| W.CUT.GG439 · SEVEN FREE NAMES — CLOSED | 1 | `docs/todo/W-findings/` |
| W.START.GG436 · ~~the four brackets~~ — MERGED INTO W.START, GG439 | 1 | `docs/todo/W-findings/` |
| W.SHAPE · THE PRIME — CLOSED GG438 | 1 | `docs/todo/W-findings/` |
| W.START.OLD · GG435's opener (superseded 2026-07-29) | 2 | `docs/todo/WSTARTOLD-gg435-s-opener/` |
| W.NEW · GG434 · BUILT, NEVER RUN | 4 | `docs/todo/WNEW-gg434-built-never-run/` |
| W.NEXT · THE PORT'S UNFINISHED HALF | 1 | `docs/todo/W-findings/` |
| W.PAGES · PAGES WITHIN PAGES (Noon 2026-07-28) | 1 | `docs/todo/W-findings/` |
| W.PARKED · TWO RESEARCH QUESTIONS (Noon 2026-07-28) | 1 | `docs/todo/W-findings/` |
| W.1 · OWED MEASUREMENTS — four of five closed GG435 | 1 | `docs/todo/W-findings/` |
| W.2 · READY TO CUT | 1 | `docs/todo/W-findings/` |
| W.CLOSED · MEASURED NULL — DO NOT RE-MEASURE (GG435) | 1 | `docs/todo/W-findings/` |
| W.3 · ~~THE CROSSING~~ — CLOSED. Answered GG434, struck GG439. | 1 | `docs/todo/W-findings/` |
| W.4 · AIMS — the decision that unblocks the rebuild | 1 | `docs/todo/W-findings/` |
| W.5 · THE LESS LAW — pages presented better | 1 | `docs/todo/W-findings/` |
| W.6 · FOUND, NOT FIXED | 1 | `docs/todo/W-findings/` |
| W.7 · OPEN BUILDS | 1 | `docs/todo/W-findings/` |
| W.8 · THE AI CONSOLE — owed | 3 | `docs/todo/W8-ai-console-owed/` |
| W.9 · RESEARCH — parked deliberately | 1 | `docs/todo/W-findings/` |
| W.10 · THE LEDGERS — new, and not yet built | 1 | `docs/todo/W-findings/` |
| W.SLEEP · THE PREDICTION-BACKED SCHEDULER (argued GG435, not built) | 1 | `docs/todo/W-findings/` |

**Sections above with no folder are LAWS, not backlogs.** They have no
items to explode and stay here on purpose.

---

## 1.004 — THE MASTER PANEL, AND A RESULT THAT FITS IN A CLIPBOARD (written 2026-08-21 · 1.004 · category: gui|measure|doc)

**`hello knobs` AND `grow idle` RAN ON THE POCO.** Nine artifacts of device debt
closed. The figures were not carried back, which is the fault `bytes` now exists
to prevent — a run that reports an adjective is a run that has to happen twice.

### THE FIVE FACES — RULED, NOT BUILT

Debug becomes an ordered book of five, not four booleans:

    1  CONSOLE      icon ~        (exists)
    2  MASTER       all knobs     (NEW)
    3  PANELS       (exists, currently the default face)
    4  GUI EDITOR   (exists)
    5  STATISTICS   (exists)

**MODES ARE CURRENTLY BOOLEANS, NOT A LIST.** `_consoleMode`, `_statsMode`,
`_guiEditMode` in `dr_modes.js`. Inserting MASTER at position 2 means making
modes an ordered enumeration, and **the moment they are ordered, the order is an
address** (`ru_11`). Anything persisting "which face was I on" by INDEX shifts
silently when a face is inserted. Persist the ID. Ruled BEFORE the enum is
written, not after.

`PAGES` in `ma_panel-pages.js` is safe to reorder — panels declare `config.page`
by id and `pageOf()` looks it up by id, so array position is not load-bearing
there. Verified this session.

### NORMAL / ADVANCED — ON BOTH CONSOLE AND MASTER

- **Normal**: category titles, one slider each. The category governor is the
  master and holds the aspect ratio between its members even when one grows past
  its own scope — a scale utility over the data, not a value editor.
- **Advanced**: what exists today. Every knob manual, aspects still preserved
  unless free-form is ticked.
- Rendering, input and execution differ in both faces. Not one switch.

### THE SCALE STRIP — SPEC

Row 1 — six buttons, three live and three dark:

    INC   + N / - N
    MUL   x N
    POW   ^ N
    SIN   COS   TAN        dark, reserved

Row 2 — ALPHA slider, smooth interpolation on/off and by how much.

Row 3 — STRENGTH. 1 bottom · 1000 middle · 1000000 max, always x 0.0001.
Row 4 — RANDOM. Same shape, own variable.

**CLAMPING — THREE THINGS, BOTH ENDS.** Close at
`NormalScale x IncMax` / `x MulMax` / `x PowMax`, and the mirror at the low end.
Nothing leaves bounds.

**POW IS THE DANGEROUS ONE.** `x^N` on a knob whose range crosses 1 inverts
direction, and on a range crossing 0 it produces NaN or a complex root. The clamp
alone does not save it — a NaN clamps to a bound and looks deliberate. Pow needs
its own domain guard, named separately from the clamp.

### SELECTION MODE

Select knobs, group them, manipulate with or without the ratio. Reuses the
existing selection surface rather than growing a second one.

### BYTES — BUILT THIS SESSION

`K1` state · `T1` test ledger · `D1` delta. Radix-36, checksummed, sparse — only
manual knobs are carried, because 182 defaults would bury the six that were set.

- **An index is an address.** Every string carries a 4-char fingerprint of the
  knob catalogue. Insert one knob anywhere but the end and every index after it
  shifts; a foreign string is REFUSED rather than decoded into plausible numbers
  on the wrong knobs. Proven: same catalogue → identical fp, one knob inserted →
  both `n` and `fp` differ.
- **NEVER RUN is a value, carried as 0.** An omitted test reads exactly like a
  list nobody wrote, which is how `hello knobs` stayed invisible for nine
  artifacts.
- OWED: `_bytesMark()` is not yet called by `hello`, `grow`, `prime`, `floor` or
  `clip`. Until it is, `T1` reports every tracked test as NEVER RUN, correctly
  and uselessly. **Wire the five call sites.**

### OWED — CARRIED FROM 1.003

- `PrefsStore.apply()` drops unknown keys silently. After promotion a `dyn_` pref
  whose `_dynamics.js` has not loaded vanishes into `_fixed`. Boot order becomes
  load-bearing. **Ruled before the constants `--apply`.**
- 12 debug getters make more than one pass; `hi_todo.js:164` makes eight.
- 128 wiki sections UNWRITTEN. 82 examples are a seed, not yet good teaching.
- One pre-existing free name, `ai_clip.js:160`.
- `check-mem-probe.mjs` is now redundant and once gave false comfort. Same
  ruling as R.9 owes on `check-maprule-surface`.

## 1.003 — SIX MODULES NOBODY ADMITTED, AND A BINDING THAT RAN EIGHTEEN TIMES (written 2026-08-21 · 1.003 · category: gate|measure|doc)

### CLOSED THIS SESSION

- **Six modules bound by panel JSON and registered by nobody.** `MemProbe`,
  `AtlasLedger`, `AnimOps`, `_PulseAdapt`, `_Red`, `_AutoM1`. Registered in
  `dr_shell.js` with their addresses verbatim — `_Red` keeps its underscore
  because that is the string in `pa_pulse.json` (`ru_11`).
  `check-panel-bindings.mjs`: 627 bound paths, 55 names, 3 clean runs, 4/4.
- **262 redundant getter invocations per panel refresh.** Read scope in
  `gv_registry.js`, opened and closed per paint in a `finally`. Intermediates
  memoised, leaf never. `check-read-waste.mjs`, 3 clean, 5/5.
- **`he_burning-system` walked `state.bodies` three times for three counts.**
  One pass, and the counts are now mutually consistent.
- **54 literal `\u2014` escapes printed on screen by `help`.** Fixed at the
  source in `ai_util.js` and `ma_ai-examples.js`, not unescaped in the reader.
- **`cmd_pianos` and `cmd_todo` were typeable and absent from `VERBS`.** Both
  now in the table, both flagged as having been invisible until 1.003.

### OWED — THE DEVICE, STILL

- `hello knobs` has been first on this list for **nine artifacts**. Everything
  below is unverified until it runs.
- `grow idle` is now the floor test. Physics off, input off, AnimOps playback
  only. **A slow idle invalidates every result under it** and the report says so
  rather than tuning around it.
- Battery + wake-lock API probe. The whole overnight battery plan rests on
  `navigator.getBattery` and `navigator.wakeLock` existing in Spck WebView, and
  neither is known to. Two one-line checks before any of it is built.

### OWED — BEFORE THE CONSTANTS `--apply`

- **`PrefsStore.apply()` drops unknown keys silently**, counting them in
  `_fixed` without naming them. After promotion, a `dyn_` pref whose
  `_dynamics.js` has not been imported vanishes on load. **Boot order becomes
  load-bearing.** Either force the dynamics imports before `PrefsStore.load()`
  or defer unknown keys instead of dropping them. Ruled on BEFORE `--apply`.
- 37 folders hold literal constants; **40 hold none** — a blanket "every folder
  gets the pair" would ship 80 empty files. 186 declarations, 148 new files.
- `js/` root holds only `main.js` and has no prefix. One hand ruling.
- The 255 cap never fires; densest folder is 68. It is a split trigger, and the
  generator honours it with `export *`, never a bare import.

### OWED — CARRIED

- **12 debug getters make more than one pass to answer.** `hi_todo.js:164`
  makes **eight**. The read scope reduces the number of CALLS to them, not the
  cost of each. Named, not fixed.
- One pre-existing free name, `js/debug/ai/ai_clip.js:160`. Not from this
  session's work.
- `check-mem-probe.mjs` is now a redundant gate that once gave false comfort.
  R.9 owes the same ruling on `check-maprule-surface`; this is the same
  question and probably the same answer.
- **128 wiki sections marked UNWRITTEN**, 67% of the console wiki. Moderate
  needs a `when` field in `ma_ai-examples.js`; Expert needs what a command
  measures and what will fool it, and no generator can supply either.
- **The 82 examples are a seed** derived from `use:` strings. Gate-clean, not
  yet good teaching. One file, one editorial pass.

## 1.019 — THE PALETTE RULINGS (written 2026-08-14 · 1.019 · category: gui|doc)

**No `to_todo.md` was written at the 1.018 close.** That was stated in 1.018's
ZIPSTAMP rather than papered over, and this section is the repair. Two sessions
of CSS work produced rulings and none of them had a home until now.

Five rulings, all mine to make, none of them blocking anything else:

1. **`cf_config-overlay.ACCENT_COLOR` and `cf_config-index`'s SAFE_FALLBACK**
   still spell `130,210,255`. The first feeds `--accent-color`, which
   `01b_window.css` says in writing is a separate ruling with a much wider blast
   radius — it dresses bars, pads and satellites, not windows. The second is the
   fallback that exists so a corrupt config cannot crash boot, and a fallback
   that imports is not a fallback. Both are NAMED EXEMPTIONS in
   `check-canvas-ink` and print on every run, so they cannot rot quietly.

2. **The Piano's two strokes.** `INK.frame` 0.70 and `INK.edge` 0.72 both stroke
   the same rect, one at the fill and one at the end. Merge, or keep both and
   say why.

3. **The menubar's remaining literals** — the unbind red `255,107,107`, the bind
   green `127,255,170`, and the four inks already there since 1.018. None has a
   token. Inventing one declares an alignment nobody ruled on.

4. **KeyHealth's four colours.** `in_key-health.js` owns them; the DOM rows
   publish them as properties rather than copying them into the sheet. Should
   they become tokens, or stay JS-owned because the canvas keyboard reads the
   same table?

5. **The six UNALIGNED INK colours** and the fifty-four painted outside INK in
   the Piano folder. `fp_board.md` says the key-box strokes ARE the reading —
   red deferred, blue drawn, black unused — so most of those are semantic and
   belong outside a palette. Which are not?

---

## 1.020 — THE PANEL IS 90Hz, AND THREE FILES HAVE NEVER RUN (written 2026-08-14 · 1.020 · category: measure)

**FIRST DEVICE READING SINCE 1.016.** `prime` on the POCO in Chrome returned:

    empty world · p95 22.30ms · avg 13.05ms · late 38.9% · MISS
    PANEL 90Hz — ceiling 11.11ms

Three facts came out of one three-second run.

**1. THE PANEL IS 90Hz.** Not 60. Every "60fps" written in this project before
today was a number the project invented about a device it had not asked. The
PRIME GOAL above and every target in this file are stated against a refresh
rate that does not exist here.

**2. 60fps ON THIS DEVICE IS JUDDER, NOT A TARGET.** 90/60 is not an integer, so
60 needs alternating one-beat and two-beat frames. It averages 16.67ms, graphs
as a clean 60, and stutters on the thumb. The honest rates here are 90, 45, 30.
`WGUI60 — get 60fps at zero` is asking for a rate this glass cannot hold evenly.
**That bracket needs restating or retiring.**

**3. THE RUN WAS VOID AND THE INSTRUMENT WAS LYING.** `screenTargetFps` held the
engine at 30 against 90Hz glass — every rung missed for a reason that was not
load. `prime` now refuses rather than printing a number. And `p95 22.30ms` is
not "twice too slow": it is 2 × 11.11, ONE MISSED REFRESH, exactly. `late 38.9%`
scored 11.3ms frames — on-time beats with jitter — as failures. Reconstructing
the run as 82% single and 18% doubled reproduces `avg 13.05ms`; on that data the
millisecond rule says ~100% late and the beat rule says 18%. **Roughly 2×
inflation on jitter alone.** Every ms-against-a-ceiling verdict written before
today is suspect for the same reason.

### OWED — THE FILES THAT HAVE NEVER RUN

`prime`, `hello`, `he_raw`, `he_sweep` — ~730 lines, wired, gated, **unrun**.
They join `co_post-buffer.js` (43 PASS, unwired since 1.018) and `BootVeil.report()`
(owed since 1.016). Nothing here is a result until the glass says so.

    hello knobs     FIRST. Prints every hand-set knob and the size of
                    gg-user-prefs. It is the diagnosis of why Chrome looked
                    worse than Spck, and it stops existing the moment hello
                    resets. It has been asked for and not yet returned.

    hello           archives, resets, proves the reset, raw profile, ceiling,
                    sweep. Expect the ceiling to be ZERO at 90Hz full raw.
                    That is an answer, not a broken run.

### THE CHROME/SPCK DIFFERENCE WAS NEVER A BROWSER DIFFERENCE

`localStorage['gg-user-prefs']` persists every hand-set knob — `co_prefs-store.js:59`
collects anything `isManual` not from a machine. Two browsers, two stores, two
different-looking engines running identical code. 182 knobs and no record of how
many sat manual. The 30fps override was one of them, written by
`fps-piano/fp_screen.js`, the only writer of that knob.

### RAW PROFILE COVERAGE — 11 OF ~182

`he_raw.js` classifies eleven knobs, each justified from that knob's own comment
in `gv_knobs.js`. The other ~171 sit at code defaults **which may themselves be
optimisations**. The report prints the unclassified count rather than claiming
completeness. Widening the list is real work and wants the knob docs open;
doing it by pattern-matching on names would produce a longer list and a worse one.

### SWEEP NOISE FLOOR IS DECLARED, NOT MEASURED

`he_sweep.js` inherits 0.40ms from `cmd_sweep`. It should be established from the
reference's own spread across the run. Declared floors are how a real effect gets
filed as weather and a weather pattern gets filed as an effect.

### GATE HOUSEKEEPING CARRIED FORWARD

`check-menubar-surface.mjs` still CRASHES rather than fails — it reads
`/tmp/orig_menubar_src.js` from a session that ended. It must not be counted among
the gates until fixed or archived. Joins `check-knobmanual-surface.mjs` and
`check-dropped-imports.mjs` awaiting a ruling.

### THE PIANO DOM MIGRATION WAS ASKED FOR AND REFUSED AGAIN

Asked for at 1.020 close. Refused on the grounds this file already wrote at
1.019 (see below): not scoped, AimsCast and `ru_01` unresolved, 1,771 lines
across 14 modules. Additionally: `fp_screen.js` is the only writer of
`screenTargetFps`, the knob that voided the first prime run — rewriting it
mid-investigation destroys the evidence.

## 1.019 — THE PIANO DOM MIGRATION IS NOT SCOPED (written 2026-08-14 · 1.019 · category: gui)

Stage 3 of the window unification was carried as "Piano chrome to DOM" for two
sessions as though it were the next step of a styling migration. **It is a
rewrite**, and three things have to be ruled before a line is written:

- **AimsCast → native touch.** §8: HTML is always native touch, canvas is always
  AimsCast. Moving the chrome moves the Piano's controls off AIMS. That is a
  behavioural change wearing a styling change's clothes.
- **`ru_01`.** The Piano is an instrument watching the frame pipeline and its
  chrome repaints every frame. Removing that cost is the POINT and it is also
  the instrument changing the experiment. Which reading wins?
- **`fp_rects.js` exists to stop geometry being written twice.** Splitting
  painter and pointer across two models is the thing that file was built to
  prevent.

Scope if it goes ahead: `fp_header` 105 + `fp_doc` 169 rewritten as DOM builders,
`fp_layout` 138 becomes CSS, `fp_rects` 183 shrinks to the board, `fp_input` 145
splits. ~600 lines and one new sheet. The live beat board stays canvas.

---

## 1.019 — WIRE THE PALETTE TO SOMETHING WITH A FINGER (written 2026-08-14 · 1.019 · category: gui|idea)

`ink` works from the console and that is one surface. The palette is meant to be
manipulated, which means a swatch strip or a satellite, not typing. Not scoped —
the console verb was the door, this would be the handle on the door.

Also open: the accent is ONE token. Gloss, edge weight and the body/well
backgrounds are still fixed. A real palette editor wants at least the three root
triplets `01b_window.css` declares, and the canvas mirror currently holds one.

---

## 1.019 — TWENTY FILES CHANGED APPEARANCE UNSEEN (written 2026-08-14 · 1.019 · category: perf|gui)

Not a task, a standing condition, and it is the largest one on this page.
**Nothing in 1.017, 1.018 or 1.019 has been on a screen.** Fourteen windows
across two sessions, then every canvas panel, control, slider, dropdown, knob,
checkbox, colour picker, the panel master, the router's selection chrome, the
debug renderer, the selection tool, the AIMS overlay and the dormancy witness
in this one. Every figure in all three is Node or arithmetic.

`ink` is the fastest way to close this: open the console, type `ink`, and the
twenty migrated files prove themselves on a real screen for the first time.

---

## 1.011 — RULINGS OWED (written 2026-08-11 · 1.011 · category: doc|perf)

*CARRIED to 1.012 unchanged. Nothing in 1.012 touched any of the five.*

Five decisions Claude declined to make. Each blocks work behind it.

1. **`ResolutionGov`'s signal axis.** `budgetMs` now reads `effectiveHz` and is
   correct. The *signal* is still rAF callback spacing, not painted-frame work.
   Honest source is `RenderPulse._renderCost` vs `interval`, but importing
   RenderPulse into a module the `co_governor` barrel re-exports risks a cycle.
   Options: pass `shouldDraw()` into `tick()`, or hand it `_renderCost` from the
   frame step.
2. **`anim.tick` placement.** Advancing only on presented frames measured
   equally correct and saves the tick on skipped callbacks. `check-animops` §9
   forbids it — *"the gate that matters most"*. Gate held; ruling open.
3. **"Halve the Hz if it does not fit"** contradicts both existing byte budgets,
   which cut pixels and refuse to cut frames. Neither was changed. Does the
   ceiling get to touch H, or does resolution always give way?
4. **The 18 uncounted allocators.** `check-atlas-census` names them. Each is
   either a persistent bake (wire it) or per-frame scratch (join `EXEMPT` with a
   stated reason). `ui_bake.js` first — `Bake.layer` is used engine-wide.
5. **The atlas ceiling.** `atlasCeilingMB` 96 is DECLARED. No safe probe exists
   that does not cross `re_pixel-verse`'s no-`getImageData` law. **The POCO has
   to vote.**

## 1.011 — OWED PROSE (written 2026-08-11 · 1.011 · category: doc)

Eleven `js/**.md` siblings are **stale, not missing**: `co_render-pulse`,
`mn_loop`, `re_renderer`, `re_accumulator`, `gv_screen`, `gv_render`,
`de_fps-counter`, `co_anim-ops`, `re_sun-atlas`, `re_dot-atlas`,
`re_dot-atlas-renderer`. They describe `pulseHz` as the rate mechanism and
`realFps` as the frame rate; 1.011 made both false.

**Do not fix this with `gen-comment-split.mjs --write` across the tree.** It
builds a `.md` from the prose currently in the `.js`; these files accumulate
over sessions. Run at 1.011 it produced siblings shorter than canonical in 413
of 414 cases and stripped the source comments. See `ru_09`.

**CARRIED to 1.012, and grown.** 1.012 rewrote `re_renderer` and
`re_accumulator` again (partial rect, blit alpha) — both were already on this
list. Add `co_governor`/`gv_knobs` for the two new knobs.

## 1.012 — THE PIANO HAD NO SIBLINGS AT ALL (written 2026-08-12 · 1.012 · category: doc)

**`js/debug/fps-piano/` — 14 modules, 0 siblings in this repo.** Not stale.
Absent. The 1.011 prose item counted eleven STALE files and never noticed a
whole folder had none.

The whole of 1.011 and 1.012 was spent inside that folder. Every
recommendation about the Piano in both sessions was made past `@role` with no
intent file, which `ru_09` calls a finding and neither session raised.

Fourteen written at 1.012 close. **The item stays open** because they were
written from the code by the same hand that had just changed it — that is a
description of what the code does, not a record of what it was for. Noon has
never confirmed a single one.

**The full audit, run for the first time at 1.012 — 23 of 453 modules have no
sibling in this repo.** Nobody had counted before; the 1.011 item said eleven
were stale and implied that was the whole debt.

Fourteen written (fps-piano). **Twenty-three still absent, most from the 1.010 split
sessions — the split wrote parts and never wrote their intent:**

| folder | missing | when |
|---|---|---|
| `js/physics/tick/` | 9 | the 1.010 `ph_tick` split |
| `js/input/debug/down/` | 9 | the 1.010 `id_down` split |
| `js/debug/maps/ai-templates/` | 4 | `tp_*`, older |
| `js/core/` | 1 | `co_atlas-ledger.js`, new at 1.011 |

`split-file.mjs` does not write siblings for the parts it creates. **That is
the actual bug** — the debt is generated, not accumulated, and it will
regenerate at the next split. Either the splitter writes a stub sibling per
part, or the split ledger records the debt where someone will see it.

## 1.012 — THE GENERATOR THAT ATE THE KNOBS (written 2026-08-12 · 1.012 · category: bug)

`gen-knob-info.mjs` rebuilt `de_knob-info.js` from the **2** inline comments
`gv_knobs.js` carries. The file holds **167**. 163 descriptions destroyed;
restored from the upload zip.

The generated file's own header says never edit by hand — so the only
surviving copy of 163 lines is the one you are told not to touch and which the
generator offers to overwrite. **The source of truth and the generator's
source are not the same thing.**

`ru_09` now carries THE GENERATOR LAW. Two open moves, both under `ru_03`
(archive, never delete):

- backfill 165 comments into `gv_knobs.js`, making the generator honest, or
- archive `gen-knob-info.mjs` and declare `de_knob-info.js` hand-maintained.

Second dead tool found the same way: **`scripts/check-knobmanual-surface.mjs`
reads `/tmp/orig_km_src.js` and throws ENOENT.** A one-shot split-equivalence
artifact. It has never failed because it has never run. Archive or rewrite.

## 1.012 — THE DIRTY MAP (written 2026-08-12 · 1.012 · category: perf|idea)

Scoped, not started. Its own session — it needs Dormancy, the renderer and the
Map Rule read properly.

- **The source of truth already exists.** `co_dormancy.js` classifies bodies
  cold and publishes `wakeTick`. A region whose bodies are all cold will not
  change. A second movement tracker would be the fault `in_hotkey-map.js` was
  written to kill.
- **The starfield keys on the camera, not the frame.** Static in world space.
  Still camera → costs nothing; moving camera → everything is dirty anyway.
- **The honest ceiling.** In a gravity sim with live bodies almost nothing is
  ever clean. It pays where Dormancy already pays and pays nothing at 160 live
  bodies. Worth having; not the 160-planet answer.
- "One draw call for a segment that is animation-only" is the Bake Law applied
  per region rather than per widget. That is the interesting part.

## 1.012 — ALPHA PLAY × PARTIAL REFRESH (written 2026-08-12 · 1.012 · category: bug)

`AlphaPlay.framesToFull` assumes a blit every frame. With `partialRegions` > 1
a region is only blitted on its own beat, so the true figure is
`N × framesToFull` screen beats. The readout does not say so. Named in
`re_alpha-play.md`, unresolved.

## 1.011 — THE DEVICE PASS (written 2026-08-11 · 1.011 · category: perf)

*CARRIED to 1.012 and grown — see the additions at the end.*

Nothing in 1.011 touched hardware. The whole artifact is Node and arithmetic.
Three readings would settle most of it:

- **Paint rate.** Set the Piano's top line to 30 and 15. Does `paintFps` read
  30.0 and 15.0? Does `Presented` match `Expected`?
- **The billboard ladder.** 160 planets at the default camera, dpr 2.
  `dotAtlas` bytes in the census — arithmetic says 1.29MB against 2.53MB before.
- **Packing, decided or dropped.** 160 planets, pinch across rungs, watch
  `dotatlas.captureSprite` ms. The reallocation storm is gone (14,080 → 1,568
  allocations in simulation). If the cost collapses, packing is chasing the
  remainder and should be dropped. If a floor remains, that floor is the
  source-bind cost and packing is justified.

**Added at 1.012, same category, same reason — none of it has run:**

- **Partial refresh.** `partialRegions` 4, 160 planets. Does the fill floor
  drop ~4×? Clipping stops the rasterizer, NOT the per-body loop, so a drop
  well under 4× says the time is in the loop and the whole idea is smaller
  than it looks.
- **8Hz and 5Hz.** What does the far corner look like at 4 regions? At 5Hz a
  one-second baked loop plays in 5 frames — flipbook or acceptable?
- **Alpha Play.** Does the jitter read as a trail or as tearing? No
  arithmetic answers this one.
- **Low-Hz power.** Still an unverified hypothesis, three sessions running.
  Say "plausible", not "true".

---

## 1.021 — WHAT THE VERSION FAULT LEFT BEHIND (written 2026-08-16 · 1.021 · category: gates, records)

### V.1 · EIGHTEEN SCRIPTS HOLD PATHS THAT ROT

`check-gate-paths.mjs` ships RED. **18 of 78 files, 92 sites.** Every
`check-*-surface.mjs` plus `split-file.mjs`. They read `/home/claude/gg/…`,
`/tmp/orig_*.mjs`, and one read a version-stamped repo directory.

They do not fail. **They crash**, which in a run of twenty gates reads as a
broken environment rather than a finding, so they get skipped rather than
fixed. Every one of them has been dead for an unknown number of artifacts while
appearing on gate lists as though it guarded something.

Two of the eighteen were already named in the record and carried for three
artifacts as "check-menubar-surface and two others." The real number is six
times that.

*What would settle it:* each one rewritten repo-relative from
`import.meta.url`, run, and its true PASS/FAIL recorded. Some of them will turn
out to guard nothing and should be archived rather than repaired — `ru_03`.
`check-prime-wired.mjs` was done this session as the worked example.
*Blocked on:* nothing. It is a session of work, not a decision.

### V.2 · THIRTEEN README ARCHIVES WERE NEVER WRITTEN

`docs/archive/readme/` stops at `readme_SuperHorsePirate_1_006.md`. Versions
**1.007 through 1.019 have no archived readme.**

The cause is the silent skip `bump-version.mjs` documents in its own header:
`readme.md` moved to the docs repo under `ru_07`, bump runs in the work repo,
`existsSync(README)` is false every time. It prints NOT ARCHIVED now — but the
warning was added *after* the thirteen were already missed.

The whole argument for keeping every old readme was Control-Z readable by
anything without opening a repository. Thirteen versions of that are gone.

*What would settle it:* they may be recoverable from the versioned zips if
those still exist. Worth one hour of looking before declaring the gap
permanent. 1.020's was archived by hand this session.
*Blocked on:* whether the old zips survive. Noon's call, and only Noon knows.

### V.3 · THE BUMP SHOULD ARCHIVE THE READMES IT CANNOT SEE

`bump-version.mjs` warns and continues, which is correct — refusing to count
would be worse. But the warning has now been printed at every bump since 1.007
and the gap grew to thirteen anyway. **A warning nobody acts on is a log line.**

*What would settle it:* either bump takes a `--docs <root>` argument and
archives across, or the close sequence gains an explicit hand step and `ru_05`
names it. The second is smaller and honest; the first is the one that cannot be
forgotten.

### V.4 · `--solo` IS UNTESTED IN ANGER

`check-constellation.mjs` refuses to run against one repo without `--solo`, so
that a skipped pairing check is a sentence someone typed. It has only ever been
run against the pair. The first work-only checkout that runs it will find out
whether the refusal is helpful or merely in the way.

### V.5 · GATE SCRIPTS HAVE NO SIBLINGS AND MAY NOT NEED THEM

No `.mjs` in `scripts/` carries a `.md` sibling — not the three written this
session, not the seventy-five before them. `ru_09` scopes the Sibling Law to
`js/**` and says siblings are generated by `gen-comment-split.mjs` from prose
blocks in the `.js`, which has never been pointed at `scripts/`.

So this is either correct by design or a 78-file gap, and the rule as written
does not say which. **A law that cannot answer whether something is in scope is
half a law.**

*What would settle it:* one ruling from Noon, written into `ru_09`. The three
new gates carry their reasoning in full header comments in the meantime, which
is the sibling's job done in the wrong place.

---

## 1.022 — THE INSTRUMENT WAS IN THE EXPERIMENT

### W.1 · NOTHING BUILT THIS SESSION HAS BEEN RUN

`rates` has never been executed once. The `∞` key has never been pressed. Both
shipped gated only against synthetic streams in Node, which is arithmetic and
not a result.

*What would settle it:* `rates` in Chrome, `rates` in Spck, and one press of `∞`
followed by `bands raw`. Roughly four minutes of device time.
*Do first, before anything below.*

### W.2 · 60-VERSUS-90 RESTS ON ONE RUN EACH

The panel read 60Hz in Android WebView and 90Hz in Chrome, miss 0.06ms and
0.05ms, 0 of 120 rows either way. That is a clean result and it is **one run per
shell**. The project rule is that one run is not a result.

*What would settle it:* a second idle `bands raw` in each shell. If both repeat,
the WebView-presents-at-60 finding is measured rather than observed once.

### W.3 · EVERY LIST-RUN READING IN THE RECORD IS SUSPECT

The console costs ~160ms in the frame that draws its report — 35% of all our
JavaScript across a 120-frame window. Any `bands`, `probe`, `avg`, `coverage` or
`floor` run inside a queued TODO LIST has been measuring the printer alongside
the subject.

This is not a bug to fix. It is a **provenance problem in the archive**: it
reaches back across every figure ever taken from a multi-command run, and there
is no marker on any of them saying which way they were run.

*What would settle it:* a decision about scope. Either the transcripts carry
enough detail to sort them, or every list-run figure is downgraded to indicative.
Noon's call — and possibly `_report` should refuse to render mid-measurement.

### W.4 · THE EMA IS STILL THE SOURCE FOR THREE CONSUMERS

`bands` now headlines the ring mean, but `verdict`, `ai_stats` and `ec_report`
still read `VsyncProbe.lagMs/jsMs/gapMs/periodMs` — the same exponential means
shown to disagree with themselves by 36 points across half an hour, and to run
~20% low on a skewed distribution.

Deliberately not changed at 1.022: rewiring three consumers mid-measurement is
the fault ru_01 names.

*What would settle it:* a ruling on whether those three move to ring means, and
whether the EMA fields survive at all once nothing headlines them.

### W.5 · `idle` MAY BE LANDING IN THE WRONG ROW

`_pingContention` posts at `exit(N)` and the reply writes to `_i-1` **whenever it
arrives**, which under load is a later frame. `idle` is the sole source of the
`ours` versus `theirs` split, so that split may be reading rows it does not
belong to.

Found by reading, not by measurement. Left untouched on purpose — repairing an
instrument mid-measurement is exactly the fault ru_01 names — and `bands raw`
prints the caveat on every run in the meantime.

*What would settle it:* capture the ring index at post time and carry it in the
message, then re-read `ours/theirs`. Small change, but it invalidates the split
in every reading taken before it.

### W.6 · `ScreenGov.COMMON` DOES NOT KNOW THE NEW PANELS

`COMMON` is `[60, 75, 90, 120, 144, 165, 240]`. A 480, 500, 540, 600, 720 or
1300Hz panel matches nothing in it and falls through to the
`raw >= MIN_PANEL` path — which works, but it means a real and shipping standard
is being handled by the fallback written for unusual panels.

Not changed at 1.022 because widening `COMMON` widens what may be adopted as a
panel fact, and narrowing that was the entire 1.021 oscillation fix.

*What would settle it:* Noon's ruling on which rates are real enough to name.

### W.7 · `js/debug/ai/` HAS ONE SIBLING FOR TWENTY-FIVE MODULES

`ai_world.md` was written this session because the new anchors needed somewhere
to resolve. It is the **only** `.md` in that directory. `ai_util.js`,
`ai_ops.js`, `ai_stats.js`, `ai_prime.js` and twenty others have none.

Named per ru_09 as a finding, not a blocker. It is also the largest single block
of sibling debt in the repository and it sits on the console — the part of the
app most likely to be read by someone new.

### W.8 · V.1 CONFIRMED ITSELF ON THE WAY OUT

Run at close: `check-free-names-ast.mjs` died on `ERR_MODULE_NOT_FOUND` and
`check-dropped-imports.mjs` died on a hardcoded
`archive/2026/2026-08-02_presplit`. Both **crashed rather than failed**, which is
V.1's exact charge, now with two more named instances.

A gate that crashes is worse than a gate that fails, because a crash in a close
sequence reads as an environment problem and gets stepped over.

### W.9 · `WGUI60` IS RETIRED BY ARITHMETIC

Recorded here so the retirement has a reason attached rather than a decision.

A rate divides a panel evenly iff `panel / rate` is a whole number. `90/60` is
1.5, so 60fps on this glass **must** alternate one beat and two — which is
exactly the ×1 63 / ×2 57 histogram measured all session. The bracket asked for a
rate the panel cannot hold, and no amount of optimisation reaches it.

The replacement targets are the even divisors common to 60, 90 and 120:
**5, 6, 10, 15, 30.** They need no ruling about which panel the person holding
the phone happens to own, and they contain the e-paper rates.

### W.10 · THE HONEST BUDGET IS 7.7ms AND IT REPLACES A STRUCK MODEL

Measured clean in Chrome on an empty stage: period 25.65ms, of which `js` is
3.88ms and **85% is outside our code** — `gap` alone, after our exit, is 65%.

A 30fps target allows 33.33ms. The empty stage takes 25.65 of it. **7.7ms remain
for all physics and all drawing of every planet.** At the measured 3.06µs per
particle that is roughly 40 bodies, and that assumes rendering them is free.

The struck model promised 160 at 30. This is the honest replacement and it is
now the number the prime goal has to argue with.

*What would settle it:* whether that 65% `gap` is reducible at all. Nothing in
the record says what the compositor is doing with 16.71ms of an empty frame.

---

## 1.000 — FOUR CLOCKS, NONE ON GLASS (written 2026-08-18 · FLYING GREEN 1.000 · category: measure, gates, gui)

### F.0 · NOTHING BUILT THIS SESSION HAS BEEN ON A SCREEN

Four Pianos, two gates, a tab strip, a console verb. Every gate green, every
harness run under Node, **zero pixels drawn.**

`HEAD_TOP` shifts the Hz slider, AUTO, the infinity key and 22 rate chips down
20px in one edit, and only glass can confirm they still line up with their
hitboxes.

*First move:* open the Piano, press a rate chip, confirm it sets the rate it
shows. If the chips are off by 20px, that edit is why.

*Second:* `pianos`. Then move the draw knob and re-read — a rate that FOLLOWS
the draw clock is coupled.

### F.1 · W.15 IS STILL UNRUN

`rates` on the POCO. The draw column must read ~5fps at a 5Hz request; 1.022
read 86.4. `call` staying at panel rate is expected and is not a failure.
Carried from 1.023 unchanged. Skipped by instruction this session.

### F.2 · SLIDING EXISTS AND HAS NEVER BEEN CHECKED TO RUN

`StateCache.getInterpolationData(alpha)` + `TweenRenderer.applyTween`, driven by
`alpha = F._coastSteps`. **State interpolation, not pixel blending** — cheaper
than a buffer blend, no ghosting, no second surface.

Both exits are silent: null interp under two snapshots, and `alpha <= 0.001`.
Either draws a correct picture that was never slid. The Texture Piano now
separates them. `tween 0%` with `interp 100%` means the sim drains fully every
frame and the tween is a no-op with a cost.

### F.3 · `bump-version.mjs --era` RENAMES HISTORY

It rewrote every `VERSION_NAME` occurrence in `co_version.js`, including era 2's
lineage entry — relabelling SuperHorsePirate as FLYING GREEN. The lineage is the
record of what things were *called*; renaming it is the one thing it exists to
prevent.

Corrected by hand this close. **Not fixed in the script.** The next `--era` will
do it again.

### F.4 · THE EMOJI HAS NOT BEEN THROUGH A FILESYSTEM

`VERSION_NAME` is `FLYING GREEN🍀🥷` by ruling. It survives `JSON.stringify`
and both constellation passes. It has **not** been through a zip filename, a git
path, or an Android file manager — four places to mangle a codepoint, and a
constellation name mismatch would read as a version fault.

*What would settle it:* one zip round-trip on the POCO.

### F.5 · TWO `user` PAGES — FIXED, AND IT HID A WRONG TODO

`ma_graph-pages.js` appended `{ id: 'user' }` unconditionally after
`ma_panel-pages.js` had gained one. Statistics showed `10/11 USER` and
`11/11 USER` rendering identical graphs. Concatenation is now a union by id.

**W.PAGES is wrong because of it.** It cites `ma_html-gui-editor.js` with
eleven ids; the debug book is `ma_panel-pages.js` with **ten**. The eleven was
`GRAPH_PAGES` counting the duplicate. The sub-page design stands but must name
which book it applies to — the panel book and the GUI Editor are not the same
change.

*Rule candidate:* a derived list must not assume what the base list does not
contain.

### F.6 · SIX NEW `.mjs` AND V.5 IS STILL OPEN

`check-piano-clocks.mjs` and `check-piano-core.mjs` join the pile with no `.md`
siblings. Both need `acorn`, still undeclared in `package.json` — W.11 now has
three instances and two of them were added this session. They will crash rather
than fail on a clean checkout.

### F.7 · THE ASK-CHANNEL IS DESIGNED, NOT BUILT

Four handles — `yes` · `no` · `maybe` · `skip` — and all four pass. The machine
owns the question, the human owns the answer; a bad result traces to the answer,
never to the question. `skip` is a stored value, not an absence. Question text
is versioned. A completed list is a replayable fixture.

*Ruling owed:* where answers persist — knobs, a new ledger, or `docs/decisions/`.

---

## 1.023 — FORCE-CLOSED, DOES NOT BOOT

### W.0 · THE APP DOES NOT LAUNCH. THIS IS THE ONLY ITEM UNTIL IT DOES.

Blank page. Unstyled HTML buttons. Boot veil percentages never advance. Version
corner never fills. AI console empty.

**THE FIRST QUESTION IS NOT WHAT 1.023 BROKE. IT IS WHETHER 1.022 EVER BOOTED.**

1.022 shipped the `∞` key and three removed Piano clamps across `fp_screen.js`,
`fp_header.js`, `fp_rects.js`, `fp_actions.js` and `fp_const.js`, and there is
**no evidence any of it has been on a screen**. The `rates` sweep that ran in
Chrome ran against the pre-close build. If 1.022 never booted, the fault is in
the Piano files and the three 1.023 files are innocent.

Ruled out, with the check that ruled it:

    syntax               node --input-type=module --check, all touched files
    free names           check-free-names-ast — 464 files, 0, mutation-tested
    imports/exports      repo-wide named-import resolution, 0 real breaks
    co_version.js        valid, serial 23
    index.html           no version-stamped or absolute asset paths
    styles.css, main.js  present at the paths index.html names

Not ruled out: the five Piano files, a stale ES module cache in the browser, and
anything behind the 22 gates that crash.

*What would settle it in one step:* **the devtools error text.** One line number
solved the last one in a single move.

*Cheap first move:* hard reload with cache disabled. A genuinely broken
`ai_world.js` was served from that exact URL and ES modules cache hard.

*Second move, if that fails:* check out 1.021 clean and boot it. If 1.021 boots
and 1.022 does not, the bisect is five files wide.

### W.11 · `acorn` IS NOT IN package.json, AND THAT COST A BOOT

`check-free-names-ast.mjs` was filed at the 1.022 close alongside the seventeen
hardcoded-path gates. **It does not belong there.** It is not a path fault. It
needs `acorn`, the package is not declared, and it dies with
`ERR_MODULE_NOT_FOUND` instead of saying so.

    clean                 464 files · 0 free name(s)
    mutation injected     464 files · 1 free name    <- fires
    restored, 3 runs      0 / 0 / 0

It fires on the exact bug that broke this boot. **It would have caught it at the
1.022 close.** ru_05 already says a gate must be reachable before its result
means anything — this is that rule with a price tag attached.

*What would settle it:* declare `acorn` in `package.json`, and make every gate
that imports a package fail with a named message rather than a stack trace.

### W.12 · A SYNTAX CHECK IS NOT A LOAD CHECK

`const dr = L.draws;` is valid syntax at module top level. It parses, it survives
an import graph, and it throws the first time it evaluates.

**Every gate used this session leaned on `node --input-type=module --check`.**
That proves a file parses and nothing more. The 1.022 close signed off nine files
on it.

A load-shape gate written to close the hole was **deleted**: it allowed
`VariableDeclaration` at top level, so re-injecting the exact bug passed clean.
The check shared the blind spot of the bug it was written for — ru_06, caught by
its own mutation test.

The correct check is free-name scope analysis, which is W.11.

*Possible rule text:* a file is not verified by a parse. Name the check that
proves it loads, or say it is unverified.

### W.13 · SLICE ARITHMETIC ON SOURCE TEXT HAS NO FLOOR

The boot break was a python edit computing `s[a:b]` where `b < a`. That yields
`''`. And `s.replace('', block, 1)` **prepends**. Thirty orphaned lines landed
above the imports.

This is the second time a python edit has corrupted a file at the top — the 1.022
`ReferenceError: L is not defined` had the same shape and the same cause.

*Standing correction, already applied:* edits to source are `str_replace` against
a unique anchor. It cannot silently match nothing and cannot prepend.

### W.14 · 22 GATES CRASH RATHER THAN RUN — V.1 IS NOW LOAD-BEARING

Counted at this close: `check-hello` (ENOENT `ai_hello.js`), `check-bake`,
`check-boot-graph`, `check-dropped-imports`, `check-animops`,
`check-aims-surface`, `check-menubar-surface` and sixteen more.

V.1 has been tracked as tidiness across three artifacts. **It is not tidiness. It
is why a boot-breaking bug shipped**, and the gate that would have caught it was
one of the ones that crashed.

*Reclassify.* This is now the second item after W.0.

### W.15 · THE SWEEP READ THE WRONG CLOCK, AND THE FIX IS UNTESTED

`requestAnimationFrame` in `mn_loop` is unconditional; `screenTargetFps` reaches
`RenderPulse.setSlots` and gates `shouldDraw()`. **The knob throttles drawing and
never the callback.** A 5Hz request reported 86.4fps because the loop free-ran at
panel rate while drawing at 5.

Fixed by a draw-interval ring, `drew(t)` called unconditionally from the draw
branch. Gated against known-truth cadences, three runs, all correct — **and never
executed on a device, because the app does not boot.**

A second bug in the same verb was found on review and never ran: `measure()`
returned `draws` and neither `legs.push` carried it, so `nat.draws` was undefined
and would have thrown on the headline. Fixed.

### W.16 · THE ONE RESULT THAT SURVIVES

From the Chrome sweep, the `js` column is measured on the callback clock and is
unaffected by the clock error:

    not drawing        1.32 – 1.67ms
    drawing every beat 3.71 – 4.60ms

**Drawing an empty stage costs ~2.6ms. Everything else costs ~1.4ms.** The first
clean separation of draw-from-rest this project has had.

Callback rate falls from 90fps at 15Hz to 37.5fps at 90Hz, and the crossover sits
between 24 and 30 — the device cannot present an empty world faster than ~37fps
once it draws every beat.

*Still unmeasured:* whether the 65% of an empty frame spent in `gap` — after our
exit, compositor and GPU — is reducible at all.
