# su_2026-08-04_0933 — GG441 · THE ANIMATION QUEUE AND THE SUN'S PHASE ATLASES

*Session GG441 · Level 6 · route: THE CUT, then THE CLOSE*

---

## THE HEADLINE

**The sun's four remaining live families now bake to phase atlases, and their
animation is a `+1` in a queue that computes nothing.** Noon's second QueOps
list exists: `AnimOps`.

**Nothing has run on a device.** Not this session's work, and not GG440's
either — the fidelity register still has never printed.

**And the most valuable thing here is not the bake.** It is a two-line key
mismatch in `re_sun-bake.js`'s callers that plausibly explains why the sun bake
was measured at −11.5fps and switched off.

---

## 1 · THE FIND — §43, TWICE, IN THE SAME FUNCTION PAIR

`sunBake` ships at 0 with a comment reading *"the bake has NEVER SUCCEEDED."*
Two call sites ask for the same bake:

```
drawSun        SunBake.ensure(sunCol, radius, _glow, _haloN)                 amb defaults to 1
drawSolarRays  SunBake.ensure(sunCol, radius, glow, halos, SunKnobs.ambient)
```

**The moment `sunAmbient` leaves 1, the keys differ and the bake thrashes** — a
full two-canvas rebake, twice per frame, forever, with no error and nothing on
screen to see. `sunAmbient` is `isManual: false`, so **the AUTO governor can move
it without anyone touching a slider.**

The other evidence in that comment is circular. `debugInfo` reported
`{state:'pending', rebakes:0}` — but `ensure()` only runs when the knob is on, so
with the knob at 0 `debugInfo` was reporting **the knob, not the bake.**

**FIXED. `sunBake` stays at 0.** The fix is reasoned from code and nothing has
run. `knob sunBake 1` → `fidelity anim` (row 9 catches rebake thrash) is the test.

---

## 2 · ANIMOPS — THE SECOND LIST

**`js/core/co_anim-ops.js`, 182 lines.** Noon: *"one is without a calculation at
all, just +1 for the frame."*

```
register(key, {frames, step, family})   setWarm(key, warm, frames)
tick()      phase += step; index = phase|0     index(key)     census
```

**Not part of QueOps on purpose.** QueOps budgets *measured milliseconds* — every
op timed, EMA per key, admission from the EMA. **Budgeting a `+1` costs more than
the `+1`,** and mixing them makes playback and computation indistinguishable in
the ledger.

### THE GUARANTEE IS A `throw`, NOT A COMMENT

`register()` **throws on any function-valued option.** O.6d's trap is that one
"mostly animation but sometimes recalculates" entry destroys the queue's whole
value, because a cost that is predictable *except sometimes* is not a predictable
cost. **A law that lives in a comment gets broken by the next person in a
hurry.** The self-test tries to break it and requires the throw.

### COLD AND WARM — WHAT NOON ASKED FOR

An entry registers **COLD** and becomes **WARM** only when its owner reports an
atlas ready. **COLD means the element is still computing live; WARM means it is
playing back.** `AnimOps.census.warmPct` is therefore a direct readout of how much
of the scene still pays construction cost every frame — the cold-vs-warm question
that could not be asked before.

A COLD entry still advances, so when its atlas lands mid-run the phase is already
correct and nothing jumps.

---

## 3 · THE SUN'S PHASE ATLASES

**`js/rendering/re_sun-atlas.js`, 366 lines.** Four families, each of which was
building a fresh gradient **and** a fresh path per element per frame:

| family | was | now |
|---|---|---|
| flares | `createLinearGradient` + 2 quadratics × N | 1 `drawImage` |
| god rays | gradient + 3-point path × N, under `save/globalAlpha/restore` | 1 `drawImage`, alpha baked in |
| rays | gradient + 4-point path × N | 1 `drawImage` |
| tentacles | gradient + quadratic stroke, per instance | 1 `drawImage`, rotate+scale+alpha |

**Element count stops mattering** for the first three: sixteen rays and four rays
are the same blit against a different atlas.

**Tentacles: the first attempt was half-right and Noon corrected it mid-session.**

The first version baked one tentacle SHAPE across 16 sway buckets and stamped it
per instance. That killed the gradient and the path — **and left the entire
stochastic system running**: a `Math.random()` spawn roll every frame, a phase
advance and life decay per instance, an array `splice` on death, and one
`drawImage` per living tentacle. **The expensive part was gone and the restless
part was not**, so the family could never actually be at rest.

Noon: *"since it is declared as random tentacles, if we run it for a few seconds
and bake it as a sequence it be repeating the same over and over again which
fits AnimOps."* **The randomness only ever needed to happen once.**

`sun/su_tentacle-loop.js` records a 96-tick loop at bake time from a **seeded**
population, and the live system is now skipped **entirely** — the early return
sits above the spawn roll, which is load-bearing and is asserted during the edit.
Tentacles became a phase atlas like the other three: ONE blit.

**The loop is exact, not crossfaded.** Every tentacle's age is taken modulo the
loop, so a tentacle born at tick 80 of 96 simply continues at tick 0. The picture
is a pure function of `tick % LOOP`, which makes frame 0 and frame LOOP **the
same frame by construction** — there is no seam to hide, and no ghosting.

**Its one price:** a life must fit inside the loop or a tentacle would still be
alive when reborn. Decay is clamped so the longest life is exactly 96 ticks, so
**the slowest tentacles die sooner than they used to.** Real, visible, stated.

This closes the `TODO` at `re_sun.js:37` more completely than that TODO asked
for — it proposed stamping one rotated tentacle, which is the version that was
tried first and found wanting.

### TWO THINGS THAT MADE THE FRAME COUNTS USABLE

**Every family caps the device multiplier at 1.** At dpr 2 the multiplier
quadruples bytes per frame, and since frames come from one shared budget it
collapsed flares/rays/godRays to **four frames each** — a visible stutter bought
with invisible sharpness. These are soft low-alpha gradient fills; upscaling a
gradient is nearly lossless. **Temporal resolution beats spatial here.**

**Symmetry is free frames.** A ring of N identical elements is unchanged by
rotating it 2π/N, so the atlas only covers 2π/N — and the last frame lands
exactly where the first began, making the loop *exact* rather than approximately
closed. Rays get **16 frames that behave like 128**; god rays 15 that behave like
45. Flares are deliberately excluded: their flicker carries a different phase per
element, so rotating the ring does not reproduce it and claiming symmetry would
bake a visible jump.

```
flares     16f @160px    effective 16
godRays    15f @96px     effective 45
rays       16f @160px    effective 128
tentacles  34f @128px    over a 96-tick loop, step 0.354
                          TOTAL 6080KB of the 6144KB budget
```

### FRAMES ARE DERIVED FROM A BYTE BUDGET

`sunAtlasKB` (default 3072) splits across families by cost weight; frames fall
out of `share / (px² × 4)`, clamped [4, 48]. **Declaring "32 frames" would spend
8.4MB at 256px and 2.1MB at 128px with no line of code saying so** — on the device
where the phosphor accumulator went from 74MB to 8.8MB for exactly this reason.

### WHY LOW RESOLUTION IS FREE HERE

God rays span radius × 18 at `globalAlpha 0.025`. Full-resolution baking would be
~2160px square per frame. **But a soft gradient wedge at 2.5% alpha has no
high-frequency content** — there is nothing in it for resolution to preserve. It
bakes at 128px and scales up. Tentacles are the exception (bright thin core) and
get the highest density on the smallest span.

### ONE HONEST LOSS, WRITTEN INTO THE CODE

The ray fan originally mixed **four time constants that do not share a period**
(rotation, angular wobble, pulse, width). A finite atlas cannot reproduce all
four. They are folded onto one phase, so **the fan's beat becomes periodic where
it used to drift.** That is a real visual difference, it is the price of the
atlas, and it is written at the bake site rather than discovered later.

---

## 3b · GG441b SHIPPED AT 7fps. THE CAUSE WAS §43, AGAIN, BY ME.

**Measured on the POCO: ~50fps → 7fps.** Two independent faults, and the first
one is the same fault this session had already found, written up, and fixed
elsewhere.

### FAULT ONE — THREE CALLERS, THREE DIFFERENT KEYS

```
drawSun              ensure(col, r, { flares, godRays, rays })              <- no tentacles
drawSolarTentacles   ensure(col, r, { flares, godRays, rays, tentacles })
drawSolarRays        ensure(col, r, { flares, godRays, rays: numRays })     <- no tentacles
```

The key interpolates `${k.tentacles}`, so two sites wrote **`undefined`** and one
wrote `6`. **The atlas rebaked two or three times every frame** — 81 frames of
gradients and paths per rebake.

**This is precisely the fault documented in §1 of this summary**, found in
`re_sun-bake.js` (`drawSun` omitting `amb`), written up as §43 THE SAME LEVER
TWICE — and then reproduced three call sites later by the same hand that wrote
it up. The lesson is not "be careful."

**FIX:** `ensureFromKnobs()` is the only door and callers pass one shared
`_sunCounts()` expression. **There is nothing left to assemble differently.**

**PLUS A GUARD IN CODE:** a second rebake within 4ms trips a thrash counter; at
three it **disables the atlas, falls back to the live path, and reports both
colliding keys** in `debugInfo`. Self-test row 8c reads it. This class of bug
can no longer cost more than one frame.

### FAULT TWO — A SPARSE RING IN A HUGE BOX

Not a typo. A design error, and one my own research file had already named.

**The halo bake works because a halo IS a full disc** — the sprite is dense and
the blit covers what the gradient covered. **A ray fan is sparse.** God rays reach
radius × 18, so the sprite box is 36 radii across — **~4.7 million destination
pixels at radius 60, to carry three thin wedges totalling maybe half a million.**
The blit pays for the emptiness, every frame, forever.

`rs_02` CORRECTION 1.01 states the test: *"does this reduce pixels touched, cost
per pixel, surfaces composited, or presents performed?"* **The atlas cut gradient
builds and multiplied pixels touched by roughly nine.** I wrote the checklist and
did not run it on my own code.

**FIX — `sunAtlasMaxPx`, a RASTERIZER cap, not a memory one.** A family whose
sprite box exceeds it stays on the live path and reports **COLD** in the census,
which is what COLD has always meant. Derived, not per-family knobs:

```
radius 40   flares atlas · rays atlas   · tentacles atlas · godRays LIVE
radius 60   flares atlas · rays atlas   · tentacles atlas · godRays LIVE
radius 80   flares atlas · rays LIVE    · tentacles atlas · godRays LIVE
```

**God rays are never atlased at any usable sun size.** That is the correct
answer and the cap finds it without anyone hard-coding it.

### AND THE GATE CAUGHT A THIRD ONE BEFORE IT SHIPPED

Splitting the ring painters into `sun/su_ring-frames.js` left `PI2` unimported.
`check-free-names-ast` found all three uses. **A free variable is a
ReferenceError with a delay on it** — valid syntax, survives the parse, survives
the import graph, throws on first execution. That gate paid for itself again.

---

## 3c · SHARE WITH CLAUDE — `ai_share.js`, 272 lines

Noon: *"we must have Export and Share options automated for that export txt."*
A `→ CLAUDE` button, first in the console bar, and `share [all|brief|now]`.
**Every measurement recipe now ends with `share brief`**, so a run finishes with
the button lit and one thing left to tap.

**Three parts of the request are not possible and are documented in the file
header rather than worked around:**

**The sheet cannot be locked to Claude.** No web API exposes, filters or names
share targets — a page that could choose its target could exfiltrate silently,
so every browser forbids it. What was built instead: **our** confirm panel,
console-styled, naming the file and its size. Android promotes recent targets,
so after the first send Claude is the first slot.

**The OS sheet cannot be skinned.** It is drawn in another process.

**A recipe cannot send by itself.** `navigator.share()` needs **transient user
activation**; a recipe finishing on a timer has none and the call throws. **So
the verb ARMS and the button FIRES** — and the verb behaves identically whether
typed or run from a recipe, because otherwise a transcript would lie about what
happened.

**THE TRAP MOST LIKELY TO BITE:** `navigator.share` only *exists* on HTTPS or
`localhost`. On `http://192.168.x.x:7700` **the API is undefined and nothing
says why** — "the button does nothing" would look like our bug. Detected, named
in the panel, and fallen back through clipboard → download.

**`share brief`** keeps lines carrying a verdict, a number, or the command that
produced one, and drops progress lines and separators. On a long run that is
roughly a third of the bytes, which matters when the channel is a phone.

---

## 3d · TEST TEMPLATES AND THE **MORE** BUTTON

Noon: *"templates of testing for each and every section... able to perform
large tests and to add them one after another... where human click is needed
the overseer layer be swapping for human interaction at the end."*

**15 templates across 4 sections. 33 preconditions, 32 eye items, ~69 minutes
if all are queued.**

| section | templates |
|---|---|
| RENDER | sun · starfield · resolution · render path |
| PHYSICS | fidelity · gravity near ring · collisions · the three undeclared knobs |
| GUI | GUI cost · knob wiring · orientation |
| SYSTEM | skip ladder · memory · the whole frame · boot state |

### A TEMPLATE IS A RECIPE THAT KNOWS WHAT IT CANNOT ANSWER

Three fields a recipe never carried:

**`needs`** — preconditions, printed **before** the run and deduped across a
queue. A long run is exactly where a precondition gets forgotten, and this
project has paid for that: *a cold gravity grid reports 100% exact, truthfully
and uselessly.*

**`eye`** — what no command can decide, printed **after** the run as numbered
open questions. **This is the overseer's socket.** Today a human answers them;
when the screen-recording layer lands it answers them from a picture and
**nothing else about a template changes.** That is the whole of Noon's *"where
human click is needed the overseer layer be swapping."*

**`minutes`** — an honest estimate, so a queue can price itself before it
spends a hot device's budget.

### THE QUEUE ADDS THREE THINGS

Chosen scripts are concatenated and handed to the **same `_runList`** a pasted
plan uses — no second runner, and STOP still works. What it adds:

1. **Preconditions first, deduped, all of them.**
2. **`rest 120` between templates once the run passes 10 minutes.** Heat is the
   binding budget here; a fourth template on a cooked device measures the
   device. The queue says where it inserted them.
3. **Eye items collected at the end**, tagged with the template that owns them.

**One run, one artefact.** Templates carry no `share` line at all — inside a
queue each would arm the button and only the last would survive — so the queue
appends it once. **The gate enforces that**, along with every verb and knob
reference and the rule that **no template may have an empty `eye` array**.

### `scripts/check-templates-surface.mjs`

**A template referencing a renamed verb fails halfway through a nine-minute run
on a hot device** — the most expensive possible moment to find a typo, and every
reading before the failure is then on conditions nobody can reconstruct.

### THE HONEST LIMIT, STATED IN THE BARREL

`th_2026-08-03_the-global-checkup.md` argues to build `gen-surface.mjs` first
and **refuse to build the runner first**. This is not that runner and does not
claim to be: it is a hand-written library of tests this project already knew it
wanted, with **no completeness claim of any kind**. The seeded-from-static-
analysis version, which can say what it does *not* cover, is still W.CHECKUP.

**A template says what IT cannot decide; only the static pass can say what
NOBODY is deciding.**

---

## 3e · THE VERSION, AND THE HISTORY BANK

**`PirateHorse 1.001`.** The first declared version, and the end of session ids
as build names.

**Why the version arrived with the history feature and not before it:** Noon,
*"date hour test name and id of a test is not enough."* Exactly right. **Two
runs of the same template are only comparable if you know what changed between
them**, and the only honest answer to *what changed* is a build number. Without
it a history bank is a pile of numbers that all look like disagreements.

`scripts/bump-version.mjs` reads the serial and adds one — never typed, never
guessed. **This session shipped GG441, GG441b, GG441c and GG441d**: four
artefacts under a scheme where the next name was invented by hand each time.

*(Noon's wording said "4 zeros" and his example said `1.000`, three digits. The
example won — it is what a reader copies. `VERSION_PAD` is one constant.)*

### THE BANK — `js/debug/history/hi_store.js`

Every template run records **date · hour · version · id · title · section ·
duration · bodies · the noise floor that was live · four metrics · transcript
size · its unanswered eye questions.**

Five sorts, Noon's five: **date · size · version · duration · better** — where
"better" groups same-template runs, because *"better than others the same"*
means the same test, not different tests with similar numbers.

**The template runner had to change to make this possible.** Each template is
now **its own list**, and the boundary is where the row is written. A single
concatenated plan records one giant row per queue — a log file, not a bank.

### THE VERDICT REFUSES TO ANSWER, MOST OF THE TIME

**WORKED / BROKE only when the change exceeds 2× the noise floor stored *with
that run*.** Everything else is **UNKNOWN**.

**Why this strict:** `gravGridNear` has been measured twice — ranges of 2.02
against a floor of 12.19, then 4.88 against 12.37. **Both were noise wearing a
number and both were nearly written down as findings.**

**UNKNOWN does not mean "the same."** It means unresolvable at this device's
current resolution, and reading it as "no change" is how a real regression
ships. The floor travels *with* the row: one measured an hour ago on a cold
device does not certify a reading taken on a hot one.

### RETENTION — REDUCE, DON'T DELETE

Dev 30 days, user 7 raisable to 30. Past the window a row keeps its identity and
loses its numbers. **A stub still appears in every listing**, so a gap in the
record stays visible rather than becoming silence — same reasoning as O.9.

Noon's reason for the clock is the interesting one: *"the Claude AI reading
don't see it and ignores it. Keeping the token count safe."* **A bank that grows
without bound eventually costs more to read than it is worth, and the moment
that happens is invisible until it already has.**

**The bank is `localStorage` and is the only copy.** Which is why the 30-day
reminder is part of the feature: the button turns red, `history export` arms the
whole bank for `→ CLAUDE`, and sending it resets the clock.

### THE ARCHIVED README

`docs/archive/readme/readme_PirateHorse_1_000.md`. Every bump archives the
outgoing readme before stamping the new one, **named by version** so it answers
*which build said this*.

Noon: *"very high Control-Z that is readable by the AI and not just laying
somewhere in the old version that is needed to be extracted."* **A git history
is readable only by opening a repository; an archived markdown file is readable
by anything that can read a file, including a model with no tools.**

**Full law: `docs/manuals/mn_history.md`, H.1–H.5.**

---

## 3f · THE FRAME, THE KEYBOARD, AND TWO NEW LAWS

### O.6f — OPENING A SURFACE IS NOT ASKING TO TYPE

The console focused its prompt 60ms after opening, so **Android raised the
keyboard every single time the console appeared** — covering half the screen
before the user had decided whether they wanted to type.

Noon made it general, and it is now a law for every surface: **a field is
focused when the user taps it, never because a panel containing it became
visible.** The autofocus reads as helpfulness and is the opposite — it assumes
the reason for opening was to *type*, and the reason is usually to *read*.

Nothing else changed. The three keyboards all drive a real `<input>` and always
did; that is O.6e's dividend and it never depended on who focused the field.

### O.6g — EVERY GUI CHANGE IS A USER PREFERENCE AND IS SAVED

**Position stored as a fraction of the viewport, size in pixels, both clamped
on restore.** A phone rotates: a saved `left: 480px` sensible in landscape puts
the window off-screen in portrait, so **the user's own preference becomes the
thing that loses their console.** Fractions survive it; the clamp catches the
rest.

**Save on release, apply on move** — the trap is written into the law, because
saving on every pointer move writes to `localStorage` sixty times a second.

### THE FRAME — `ai_frame.js`

Drag by the title strip, size from a corner grip, remembered. **Default is a
true centre on both axes** — the middle of the slab at the middle of the screen,
computed from the measured size rather than expressed as a transform.

**The percentage-plus-transform origin had to go.** A dragged element needs
`left`/`top` in real pixels: mixing a percentage origin with a translate means
every drag has to undo the transform first, and the two disagree the moment the
viewport changes.

**And `max-height` had to go with it.** Once the frame carries an explicit
height, a `max-height` silently wins and the grip appears to do nothing above
62vh — the most confusing possible failure.

### TWO TOOLBAR ROWS

Row one is the **title** and the drag handle. Row two is the **tools**, and it
scrolls horizontally so it can keep growing.

Not cosmetic: on a 360px phone the single row was already at seven controls, and
**each new feature made every existing button narrower** — the row was quietly
becoming un-tappable one button at a time.

`W.PREFS` added to the todo: the audit of every other surface that should
survive a reload, with **twelve rows and eight of them unverified.**

---

## 3g · THE TODO BANK — todos that know which build they were written on

Noon: *"all the Todo files also contains the date and version stamp and
category."* Declared as **H.6** and **H.7**.

```
history todo                     grouped by the version each was WRITTEN on
history todo open                hide the checked
history todo add <cat> <text>    bug · perf · fidelity · gui · doc · idea
history todo <id>                tick / untick
```

**Ticking records the version it closed AT**, not just that it closed. *"Open at
1.001, closed at 1.006"* is a fact you can go and check; "closed" on its own is
a claim.

### THE NUMBER THIS EXISTS FOR IS **CARRY**

Open items written on a build older than the current one. **A growing carry says
a backlog is not being worked, and it is invisible without the version stamp.**

The receipt: **`W.3` sat in `to_todo.md` as open for four sessions** after GG434
had already answered it, and was caught only because Noon said *"I think it is
done already."* A stamp would not have closed it — it would have made the
question askable.

### TWO HOMES, NOT COMPETITORS

`to_todo.md` is the considered backlog. The bank is **the other kind**: what you
notice *during* a run, on a phone, with a hot device and a report on screen —
the most common way a real finding evaporates here, because it is seen at the
exact moment when writing it down properly is hardest.

**`to_todo.md` sections now carry stamps too.** Sections predating the version
scheme are marked `(pre-versioning)` rather than back-dated — inventing a
version for them would be the only false thing in the file.

---

## 4 · A CORRECTION TO GG440'S OWN CLAIM

GG440's `to_todo` and `rs_02` both listed **the ambient glow as unbaked**, citing
`re_sun.js:339`. **It is baked.** Line 339 is the *fallback* inside
`if (!(SunBake.ensure(…) && SunBake.drawAmbient(ctx)))`. **Claude read a fallback
as a live path.** The other three families were correctly identified. Corrected in
the todo and in `rs_02`.

---

## 5 · O.6b HONOURED — TWO NEW KNOBS, ONE NEW TEST

`sunAtlas` and `sunAtlasKB` ship with `fidelity anim` (`fidelity/fi_anim.js`) and
two recipes. Nine rows, three verdicts.

The rows worth naming: **row 5 tries to register a function and requires the
throw** — O.6d enforced structurally. **Row 6 is the cold/warm census.** **Row 9
catches rebake thrash**, which is the fault found in §1, so the same class of bug
cannot ship silently again.

```
run anim-check          reset · probe · test · A/B sunAtlas 0 vs 1 · avg each leg
run sun-count-curve     curve sunTentacles 0 6 12 18 · curve sunRays 0 4 8 16
```

**`sun-count-curve` is the claim.** Run it at `sunAtlas 0`, then at `1`. **The
difference between the two slopes is the whole argument** — flat at 1 means count
stopped mattering.

---

## 6 · THE SPLITS THE GATE FORCED

Two files crossed 400 during the work and were split rather than trimmed:

| file | was | now | split to |
|---|---:|---:|---|
| `re_sun.js` | 401 | 375 | `sun/su_knobs.js` (43) |
| `ai_fidelity.js` | 412 | 324 | `fidelity/fi_anim.js` (106) |

`SunKnobs` had **no consumer outside `re_sun.js`**, so the move was free and the
re-export keeps the path identical.

---

## 7 · GATES

```
split-ledger            0 waiting · 5 fenced · exit 0    (378 modules)
ESM parse               378 / 378
JSON validate            38 / 38
check-free-names-ast    378 files · 0 free names
check-free-names        378 files · 0 findings
check-dropped-imports   173 files · 0 findings
check-boot-graph        6 / 6 entry graphs evaluate
check-anchors           63 rows · 63 resolve · 0 broken (29 refreshed)
audit                   2 failures — both pre-existing
recipes audit           32 recipes · every verb and knob reference resolves
```

The two audit failures are unchanged from GG439e: `fieldLatticeN` has no panel
row, and `de_status-badges.js` / `dr_util.js` are unreachable. **`sunAtlas` and
`sunAtlasKB` did briefly appear as knob-without-row failures and now have rows in
`pa_sun.json`** — O.6 caught them, which is the gate working.

---

## 8 · FILES TOUCHED

| file | lines | |
|---|---:|---|
| `js/core/co_anim-ops.js` | 182 | **NEW** — the second queue |
| `js/rendering/re_sun-atlas.js` | 366 | **NEW** — four phase atlases |
| `js/rendering/sun/su_knobs.js` | 43 | **NEW** — split from `re_sun.js` |
| `js/debug/ai/fidelity/fi_anim.js` | 106 | **NEW** — the self-test |
| `js/debug/panels/pa_animops.json` | — | **NEW** — the panel |
| `js/rendering/re_sun.js` | 375 | atlas routing ×4, §43 fix, knobs split out |
| `js/debug/ai/ai_fidelity.js` | 324 | `anim` sub-command, split |
| `js/core/governor/gv_knobs.js` | — | `sunAtlas`, `sunAtlasKB` |
| `js/main/mn_frame-steps.js` | — | `animopsTick` |
| `js/main/mn_loop.js` | — | `MsProbe.call('anim.tick', …)` |
| `js/debug/router/dr_data.js` | — | `case 'animops'` |
| `js/core/ms-probe/ms_maps.js` | — | `anim` namespace + anchors |
| `js/debug/panels/pa_sun.json` | — | two knob rows |
| `js/debug/ai/ai_util.js` | — | verb signature |
| `js/debug/maps/ai-recipes/rc_core.js` | — | two recipes |

**Docs:** `nr_01` (O.6c BAKE LAW · O.6d TWO QUEUES · O.6e SURFACE TEST) ·
`to_todo.md` (W.GUI60, T1 closed) · `docs/research/` created with `rs_index`,
`rs_01`, `rs_02` · this summary · `su_index` · `docs/coll/`.

---

## 9 · WHAT THE NEXT CONVERSATION MUST NOT REPEAT

**Do not read any of this as measured.** GG440's counters have not run either.
Two sessions of instrument-building are now stacked with zero device readings
behind them, and that is the largest risk on the board.

**Do not turn `sunBake` on because the fix looks right.** Run `fidelity anim` and
read row 9.

**Do not move `sunFlares` / `sunRays` / `sunGodRays` between the two legs of an
A/B.** Count is in the atlas key, so changing it rebakes, and the reading becomes
a bake cost instead of a draw cost. `anim-check` is written to avoid this;
anything hand-typed must too.

**Do not start W.GUI60 anywhere but T0.** The GUI still has no draw-call counter,
and `AnimOps` does not give it one — it counts index advances, not draws.
