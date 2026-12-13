# SESSION SUMMARY — 2026-07-24
## THE AUDIT, closed 20/20 · THE CONNECTION MARK · §32–§34

---

## THE HEADLINE

**THE AUDIT is finished.** All twenty items walked, fourteen real bugs found
and fixed across twenty-one files. But the shape of the session mattered more
than the count: it started with the wrong kind of audit, was caught, and
restarted at the right depth. The findings that justified the whole exercise
— a benchmark measuring a dirty machine, a knob fighting its own snap,
keyboard panning silently half-shadowed — were all invisible to the first
method and only fell out of the second.

The audit also stopped being an event. It is now a **standing mark** on every
droplist entry.

---

## 1 · THE FALSE START, AND THE CORRECTION

The first pass ran ONE axis across all seventeen remaining items: *does the
name this entry calls actually exist?* It was the right first cut — that axis
is exactly where `fitView` died — and it was genuinely clean by the end: 145
modules, zero phantoms.

Then: **"This is the audit 3 steps at a time?"**

No. It wasn't. Items 1–3 had received a semantic walk — pack vs child, dialed
vs state, behaviour at each size. Seventeen items had received a grep. Both
produce ✓ marks and the marks look identical, which is the same disease the
audit exists to treat, one level up.

The ✓s were split honestly. Six had genuinely been walked (readings, UPDATES,
FACE LAW, refresh/batch/demand, ring inventory, cluster geometry). Five had
not (aims, painting, benchmark, fps-piano, the debug pack past `_dbgPending`).
Those five went back to unwalked and the audit restarted at three per sitting.

**The proof it mattered arrived immediately.** Benchmark had been marked clean
because all four DOM ids existed. They do. The bug is that `main.js`'s
`syncBenchVisibility()` writes the same four `.on` classes from
`DebugRouter.masterEnabled`, with `bench-info` on a *different* rule again.
Two owners, one class, five call sites. Every name resolves. Only the
semantic pass sees it.

---

## 2 · THE REGRESSION THAT PROVED THE POINT

Item 2 — zoom — was reported fixed on 07-22. **The fix was not in GG428.**
`in_droplist.js` still called `CameraModule.fitView?.()`, a name that exists
nowhere in 145 modules, and still wrote `cam.zoom` directly against a lerp
that undoes it, clamped to an invented `40` when `maxZoom` is `4`.

Re-applied. `frameBodies()` is now called **without** `?.` deliberately: if
that name ever dies again it must throw rather than hide.

---

## 3 · THE BUGS

**THE HONEST LONG (item 17).** The long-press timer discarded the return
value of `cycleMode`/`dialMode`. A non-mode entry returned `false`, was
ignored, **played the success pulse anyway**, and set `lpFired` — which
swallowed the tap on release. Painting, info, fps-piano, benchmark and nine
stat cells went dead under a slightly slow finger while animating success.
Now: no act → no pulse, no `lpFired`, the tap survives.

**Five phantom methods (item 20).** `restoreBakedLayout`, `toggleSnapGrid`,
`cycleGridDensity`, `minimizeAll`, `resetRatio` existed only in
`bu_button-definitions.js` and nowhere else. Repaired where a real equivalent
existed (`toggleGridSnap` was a pure transposition; `resetRatio` →
`ManualOverrides.reset('psOverall')`); the two with no equivalent now declare
themselves in §24 yellow rather than lying. `window._ConfigMenu` was never
assigned at all — three lies behind two `?.()` calls.

**THE ONE MASTER DOOR (item 6) — the serious one.** `masterEnabled` was
assigned RAW at three sites outside the router. A raw write flips the flag and
skips everything `toggleAll()` does after it — including `ConsoleView.sync()`,
which is **event-driven only** and owns a **150ms `setInterval`**. So a
benchmark started from the CONSOLE face left that timer refreshing DOM for the
entire run. *The benchmark set the flag specifically to get a clean machine
and then failed to get one.* `_cleanSlate()` had the identical hole under a
name promising the opposite. Fixed with an idempotent `setMaster()`.

**`graphBakeFrames` fighting its own snap (item 11).** Spec'd
`mode:"multiply"` — not a mode. `Governor._step()` implements exactly two,
`add` and `mult`, and everything else falls silently to additive. So it
stepped +2 through a value whose consumer snaps to `[30,60,120]`: ＋ moved 30
to 32, the snap put it straight back, **the knob looked completely dead while
behaving exactly as written.** Given `steps:[30,60,120]` — the same ladder the
GUI cell and the snap already use. `Governor` now warns on any mode it cannot
honor, with `Governor.MODES` declaring what is implemented.

**The only `type:"slider"` row in the tree is dead.** `de_panel.js` has
builder branches for nine row types; `slider` is not one.
`ControlType.SLIDER` is read at four sites and assigned at none. So
`MapOverlays.alpha` was never built, never rendered, never touchable, and the
harvest skips it too. Converted to a real `buttons` row.

**THE HOTKEY COLLISION (item 20) — the largest find.** `_onDown` asks
`ButtonRegistry.dispatchHotkey()` first and returns the instant it consumes a
key — *before the key is added to `held`*. A button hotkey therefore does not
win a tie against an `InKeyboard` binding; it makes that binding
**unreachable**, hold-bindings included, silently. Three collisions: `a`
(pan left), `d` (pan right), `r` (camera reset). **W and S pan; A and D do
nothing.** And `dispatchHotkey` compares raw `e.key`, so `'A'` never matches
hotkey `'a'` — shift+A fast-pans left while plain `a` is dead. That asymmetry
is why it survived: it reads as a flaky key, not a namespace collision. A
collision audit now names all three at boot. **The binding choice is Noon's.**

**Asymmetric escaping (item 14).** The UPDATE branch escaped `<` on its lines;
the reading branch escaped nothing, and both write `innerHTML`. Live, not
theoretical — `pa_burnmap.json` harvests a reading named `Hot bodies (>0.5)`.
Both branches now share one escape, and `&` was added to each.

**Stale dialed wish (item 6).** `_dbgPending` outlived the reality that
superseded it. `syncDebugDial()` mirrors the live face into the wish each tick
while debug is engaged, so whichever door closes debug, the dial already holds
what was actually last open.

---

## 4 · THE CONNECTION MARK — the audit made permanent

Noon's decree: **a droplist entry that is not connected gets an ✗; a good one
gets a ✓.**

`InDroplist.connected(id)` returns **three** states, not two — `true` ✓,
`false` ✗, and `null` `?` for *no probe declared*. The third matters: treating
"unverified" as "fine" is precisely the assumption that let `fitView` live for
weeks. It shows amber, never green.

All 21 entries carry a probe. A probe names the door and asks for it; it never
fires the act. Mode children inherit the pack's verdict through `family`. In
the picker: ✗ rows dim to 55% and lead their tooltip with the reason.

---

## 5 · BENCHMARK & AUTOMATE — stood down by decree

The benchmark cell is **bypassed** (`probe: () => false`) with the ownership
conflict written into the entry, so the next reader gets the why and not just
the mark.

**THE AUTOMATIC is deactivated.** Its tick was never built — the button
engaged a flag nothing read. `#auto-btn` now reads **"Benchmark Not
Available"**, keeping its id on purpose so `BENCH_CLUSTER`,
`syncBenchVisibility()` and the droplist state proxy all still find it and
nothing silently breaks around the change. `role="button"` dropped,
`pointer-events:none`, dashed border, `.engaged` neutered so a stray class
write cannot turn it green. `AutoTuner` itself untouched — still driving THE
WEIRD dice.

---

## 6 · WHAT WAS VERIFIED CLEAN

Not every walk finds a bug, and saying so is part of the job.

**fps-piano** — chased two traps, both closed: stale `_rects` after `toggle()`
are unreachable behind the `_open` guard, and the GUI cell cannot double-fire
with the piano's outside-tap close because widgets `stopPropagation()` before
canvas handlers see anything.

**Readings** — 224 unique paths across 37 modules, every module registered,
every path's first property statically resolved against its own module source.
**Zero unresolvable.** The `window.Sim` registration ordering trap was checked
and is safe (`||= {}` captures a stable object; reads are lazy).

**Knob mechanics** — `_govs` is one hand per knob, reused. Display truth reads
the store, not the instance flag — the thing that actually rots in designs
like this.

**Refresh/batch/demand** — the epoch lock re-anchors and drops the missed beat
after a stall rather than trying to catch up. No death spiral.

**Painting** — a second writer exists (`GovernorRegistry` + a `planetbrush.json`
row) and it is legitimate: module-path variables get a bare get/set with no
`isManual` and no per-frame re-assert.

---

## 7 · DECISIONS TAKEN, DECISIONS LEFT

**Taken:** benchmark bypassed · AUTOMATIC deactivated · the Connection Mark is
law · §24 green left narrow.

**Left, all recorded in `to_todo.md`:** the three shadowed hotkeys · the
even-span compass one-liner · benchmark popup ownership · whether §24 green
goes broad (and if so, at the state owners, never at dispatch — one door
producing green while another stays silent is worse than an empty channel).

---

## 8 · THE LATENT ONE

`setStatsMode` and `setGuiEditMode` **do not stand each other down.** They are
exclusive only because `_dbgFace()` calls them in the right order. If both
flags ever went true, `GuiModeMap.resolve()` checks gui-edit first while the
modes array puts statistics first — the face would show 📊 during GUI_EDIT.
Worse, both setters snapshot panel visibility on entry; the second would
capture the first's all-false and exiting would restore nothing. Unreachable
today. Entirely dependent on one function's discipline.

---

## THE STATE AT CLOSE

**145 modules · 0 dangling imports · 21 files changed · all 35 panel JSONs
parse.** Audit closed 20/20. Rules gained §32–§34.
