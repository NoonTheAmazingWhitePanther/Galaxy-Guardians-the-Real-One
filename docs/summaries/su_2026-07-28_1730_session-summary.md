# GG434 — THE CROSSING, THE SEPARATION, AND THREE DEAD SYSTEMS

**Session 6 · 2026-07-28 · nineteen files · nothing ran**

---

## S.0 — THE READING that opened it

The boot cost was measured with a real tokenizer (`@anthropic-ai/tokenizer`,
the published BPE, run offline) rather than a byte estimator.

| claim in the repo | where | real |
|---|---|---:|
| ~12,200 | readme + su S.1 | **13,634** |
| 3,724 | su_index 22.00 | not the boot read at all |
| 27,788 (old rules) | su_index | **29,472** |

3,724 is roughly the rules subset (`nr_00` + `nr_01` + ladder = 3,615)
mislabelled as the whole boot read. The real cut is 29,472 → 13,634 = **54%**,
not 87%. `to_done.md` already carried one REVERSED for a boot-cost figure
reported without its arithmetic; this was the same failure in a second place.

Reading this zip cost **20,625 tokens** — 15,685 of file content, 4,940 of
directory listings — against a repository of **1,207,113 tokens** across 415
text files. 1.71%.

---

## S.1 — THE README, two boot doors closed

The header said read `tokenRouter.txt`; the Repo-shape section said read
`rules.md`. Two doors, disagreeing, in one file. The "Latest:" block named the
newest session by hand and was three sessions stale.

Fixed: one door, the measured boot cost, counts re-measured (144 modules /
45,339 lines, was 147), the dead `rules.md §11` reference repointed at
`nr_01` O.10, and the stale list replaced by a pointer to the registry — with
the reason written into the file, so the next person inherits a decision.

Added: **THE 15Hz THESIS** (Noon's e-paper / solar / calculator argument, as
its own section above the education section, because it *is* that section's
economics), THE PANEL PORT, pages-within-pages, and evolution as a parked
research question. Old file archived per O.9.

---

## S.2 — THE CROSSING, resolved: it was never a crossing

The question open since GG432 — panels moving canvas→HTML while buttons move
HTML→canvas — assumed one axis. There are two.

A BUTTON is a hit-target with a label; its home is wherever the layout lives,
so it goes to the grid. A PANEL is a live drawing, already baked and measured,
and rewriting 1,300 lines of `de_panel.js` as DOM would pay reflow for what
currently costs one blit.

**So the panel does not move. THE SURFACE MOVES UNDER IT.**

> **HTML owns WHERE. Canvas owns WHAT. Neither crosses.**

`js/ui/maps/ma_panel-port.js` — a `<canvas>` hosted in an HTML grid cell,
claimed exactly the way `de_work-wheel.js` already claims one. The same
`renderPanel()` draws the panels. A ported panel is flagged `_ported` and the
sky skips it on **both** draw paths (live loop and PanelTrail), so it is never
in two places. Release and every panel goes home.

Two things were reused rather than written: the wheel's `claim()` precedent,
and `in_ui.js::_panelViewFit()`, whose fit arithmetic was already correct and
only had its target hard-coded to the window.

**A bug was shipped and fixed inside the same session:** `setOpen(false)` did
not release the port, so closing the editor left panels flagged `_ported` with
a hidden canvas — they would have silently vanished. No crash, no console.

Still open: `PanelPort` is a singleton (two ports = the second steals the
first), there is no membership picker, and its scale/arrange/fit are methods
rather than registered knobs.

---

## S.3 — THE SEPARATION, declared in both files

> **QueOps does not cache. FutureCache does.**

FutureCache owns its depth, its budget, its invalidation. QueOps decides the
ORDER work happens in relative to render and update, inserts what the frame can
afford, and removes what deferral made pointless.

The tangle was one line: `pump()`'s `fits()` read `&& QueOps.remaining() > 0`.
A second gate on a sufficient first one — and worse, on a ledger measuring a
different number.

**THE TEST, written into `co_que-ops.js`:** if a change to that file changes how
far ahead the cache reaches, the separation has been broken again.

---

## S.4 — ONE FRAME, ONE BUDGET (the highest-value line of the session)

`_tick()` set `_frame.budgetMs = maxFrameTimeMs` — the hardcoded legacy 14ms —
**even while FIT MODE was admitting against the beat minus the pad (~15.01ms).**
`FutureCache.pump()` meters ghost ticks with `QueOps.remaining()`, which reads
that field.

Two frame budgets inside one frame, disagreeing every tick, for as long as fit
mode has existed. A `pulseHz` change moved one and not the other. One line.

---

## S.5 — THE MS-ONLY GATE and THE DEFERRAL POLICY

Two budgets gated one frame: a measured ms fit, and a count of **declared**
costs. `op.cost` is a wish; the wish was refusing work the beat could afford.
`queOpsGateMode` defaults to MS ONLY; the count still reports, it just stops
voting. Deferrals now separate `opsDeferredByClock` from `opsDeferredByCount`.

`deferCount` was written twice and read never — the queue recorded its own
starvation and ignored it. It looked meaningless because it counted the wrong
thing: the due gate incremented it for ops waiting on their own `dueAt`, which
is the system working. Only PRESSURE deferrals now count (clock, fit, subject
cap). Two rules follow: **promote** at `queOpsAgeBoost`, **age out** at
`queOpsMaxDefers`. Priority 0 is never promoted and never aged out.

Two hardcoded splices (500/450 per frame, 3000/2560 per enqueue) deleted the
queue tail with no counter and no warning — work vanished while every stat read
healthy, inside a scheduler that promises *delayed, never dropped*. Now knobbed,
counted, warned once by name, and priority 0 is never a candidate.

---

## S.6 — THE GHOST VIEW

`bufferedAhead` says "twelve". It cannot say whether they are the right twelve,
and it has never once suggested a budget change.

`js/debug/de_ghost-view.js` draws `peekAt(playhead + n)` straight from the
packed `pdata` — **no `_materialize()`**, which would allocate the whole body
graph (§42, the instrument may not consume what it measures). Fade increases
with distance so it reads as a prediction, not a second world. Five knobs; an
optional leading-edge box answers *how far ahead am I seeing* in one glance
instead of arithmetic about time scale.

---

## S.7 — THE PHYSICS TRIAD: three dead systems in one file

**The substep count was dead.** `physicsSubsteps` has a knob, three profile
presets (16/6/2), a `PhysicsGov.substeps` getter, a panel label, and is fed live
by `feedChaos()` so it can climb 4→16 during collision-heavy moments. Nothing
ever wrote any of it into `config.SUBSTEPS`. An earlier session fixed the
FEEDING of the chaos signal and never wired the CONSUMER — the whole adaptive
fidelity chain has been running into a wall. Now wired, live path only, so
FutureCache's deliberate dirty-ghost override survives.

**Damping compounded per substep.** Real drag was `DAMPING^SUBSTEPS`. At the
shipped default of exactly 1.0 that is 1.0, which is why it survived. At 0.99
with 8 substeps it is 0.923 — eight times too strong — *and it moved whenever
the substep count moved*, making an accuracy knob silently edit the physics.
Fixed with the nth root: bit-identical at 1.0, correct everywhere else. This
interaction is now doubly live, because the substep count was just wired to a
chaos-driven climb.

**The gravity path mix.** The todo asked for four MsProbe brackets inside
`applyGravity`. That was the wrong instrument: the function runs 30,000+ times a
frame and four wrappers would cost more than the paths. What was missing was
never timing — `physics.tick.gravity` already says gravity took 6ms — but WHICH
of the four roads the particles took to spend it. Five plain module locals,
`++` per particle, flushed into `PhysicsCounter` **once per tick**: five calls
instead of 150,000. `gravLegacy` is the number to watch.

---

## S.8 — THE CHECK LIST (the TODO trigger)

A session ends with a list of things built and never run. That list lives in a
`.md`, on another screen, in another app, on a phone where switching apps loses
the running simulation. So the checking does not happen, or it happens from
memory — and memory is exactly what reported 12,200 for a 13,634-token boot.

`js/debug/de_check-list.js` + `js/debug/checks/ck_run-checks.json`. A droplist
trigger opens a rectangle of framed rows; a tick strikes the row through. HTML,
not canvas, and deliberately — text plus hit targets is what the DOM is for, and
THE CROSSING settled that buttons live in the grid.

The `version` string resets every tick when it changes: **a tick against a
previous build is not evidence about this one.**

---

## S.9 — THE COUNT

Nineteen files. Twelve new knobs, **zero orphans** — registry entry and panel
row for every one, verified by script rather than by memory. Every `.js` passes
`node --input-type=module --check`; every panel JSON validates; every import
path resolves on disk.

**Nothing ran.** Twenty-five items are loaded into the check list.

The three reverts that matter: `queOpsMaxDefers 0` · `physicsSubstepsLive 0` ·
`cacheQueGate 1`.

---

## S.10 — SEND TO AI BOT

The check list now builds a runnable plan and hands it to the AI console.

**21 of 25 items carry a real command plan; 4 are EYE ONLY on purpose.** No
command proves a panel is visible in a cell, that a ghost trail has no kink,
that a knob responds to a thumb. Those four are listed, badged, and deliberately
left out of the plan — because a green tick that means nothing is worse than no
tick at all.

The blocker was that `js <expr>` can only report what is reachable from
`window`, and `QueOps`, `FutureCache`, `PhysicsCounter`, `MsProbe` and `config`
were not. **A check that cannot be READ cannot be automated.** Five lines.

It does not auto-fire. The console's own law is that a pasted list must be
visible before it runs, and an automation that skips the read step is an
automation that runs the wrong plan quietly.

`markAuto(id, pass, note)` is implemented and **nothing calls it yet** — the
console cannot yet tie output back to a check id. Declared as W.START.1 so the
shape is fixed before anything depends on it. An auto-tick renders as
`TICKED BY BOT`, so the two kinds of evidence never blur.
