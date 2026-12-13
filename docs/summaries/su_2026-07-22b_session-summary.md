# SESSION SUMMARY — 2026-07-22b
## The USER Statistics system, end to end · PRIME 2 re-aimed · §27–§30

---

## THE HEADLINE

A statistics system that did not exist at the start of the session now runs
the whole way through: **pick any measured source from a dropdown → build an
equation → get a live, draggable, editable graph → bake it → export it to a
sheet.** Thirteen fixed sparklines that used to be a hard-coded table in a
draw function became ordinary readings on their own pages.

And PRIME 2 was **re-aimed by evidence**: the field-map hypothesis did not
survive an audit of the code. That is the more valuable result of the two.

---

## 1 · THE PROBE (§27, §27.1)

`MsProbe` gained `enabled` + the `msProbeOn` knob — debug as a STATE, not a
build. Off, every door short-circuits to a direct call.

Then the internals were rewritten as **THE LIST**: the hot path does
`buf[i++] = ms` and one compare, nothing more. At 60 samples a single
`_calc()` walk produces sum/avg/min/max/**PACKS**(tens)/**CROWD**, publishes
a snapshot and restarts. Partial reads compute on demand. API unchanged.

**The amendment:** hot loops never timestamp per iteration — accumulate raw
deltas and `record()` once per label (the `ph_tick` pattern). Iterations are
COUNTED, not timed.

`main.js` gained a `frame.js` root probe and brackets for every previously
unprobed section.

---

## 2 · THE STATISTICS SYSTEM

**`de_stats-lab.js`** — the data engine. A row is an equation: source A, an
op (`value` / `ratio` / `per` / `delta` / `product` / `percent`), optional
source B, a unit, an optional group. Sources are MsProbe labels (with a
reducer: last/avg/min/max/crowd/sum) or registered engine readouts.
Definitions persist; numbers are always live. *"For every 10 planets, 36
solar flares end their sequences"* is one row.

**`de_stat-charts.js`** — four pure renderers: line, columns, rows, pie.
Prefers §27.1's PACKS as the bar/slice set.

**`de_graph-panel.js`** — `GraphPanel extends Panel`. Inheriting rather than
paralleling meant drag, zoom, pin, minimise, marquee and group-sizing all
arrived free.

**`de_graph-bake.js` (§28)** — harvests a graph's animation into a strip
atlas; playback is one `drawImage`. Lazy: fills in QueOps slices behind a
progress veil, then loops. Two independent resolution factors (the graph's
own harvest px; the atlas renderer's playback scale). Frames cycle 30/60/120
— loop seconds = frames ÷ fps. MEMORY LAW caps frames to fit
`graphBakeCapMB` (verified: 120×256 → capped to 64 @ 16MB).

**`de_stats-export.js`** — the statistics leave the tab. **TSV, not JSON** —
nobody diffs JSON on a phone, but TSV pastes into Sheets as real columns.
Three tables: STAMP (device + run), READINGS, PROBES (timing AND
distribution). The device stamp is COLUMNS, not prose, so a POCO export and a
desktop export line up in one sheet. That is what turns *"the POCO votes"*
from a memory into a measurement. Delivery borrowed wholesale from
`ExportConfig` (copy → download → share sheet, WebView-safe).

**`de_stats-editor.js`** — the visual editor. HTML, deliberately: a native
`<select>` gives a full-screen Android wheel with momentum and correct touch
targets in one tag; rebuilding it on canvas would be hundreds of lines and
worse. Seven dropdowns, fields appear only when they apply, opens on the
SELECTED graph. The editor computes nothing — preview reads back through
`describe()` + `read()`, so it cannot disagree with the graph behind it.

**THE MIGRATION** — 13 fixed sparklines → readings on their original pages
(rendering 3, physics 3, cycles 3, updates 4). Three things make it a
migration and not a re-implementation:
- **History is inherited, not restarted.** Engine sources can hand over a
  ring they already keep, so a migrated graph arrives populated (verified: 40
  samples immediately) and nothing is sampled twice. The passthrough is
  narrow — plain `value` rows only; composed rows have no pre-existing
  history by definition and correctly refuse it.
- **Rows carry a page.** Panels follow their row's page if it changes.
- **Seeded once; deleting wins.** A deleted reading is not resurrected.

**THE TAP** — chart cycling became a tap. The seam already existed:
`_dragStarted` only flips past 4px, so on pointer-up a drag that never
started IS a tap. No new timer, no new hit type, structurally impossible to
fire mid-drag. Graphs also drag from anywhere now (a chart body has no
scrollable content, and a 28px strip is a fiddly grab on a phone).

---

## 3 · PRIME 2 — RE-AIMED BY AUDIT

**The field-map hypothesis did not survive.** Both grids are already guarded
at zero load: the gravity field early-outs at `n === 0` and sleeps below 80
bodies; the sun map builds 8 rows/tick then returns early forever. Neither
can be the zero-planet cost.

**What IS load-independent is FILL** — a clear, a full-screen composite and a
full-screen flip, every frame, before a planet exists. The second wall, not a
new one.

**The cheap decisive test (unrun):** at 0 planets, `trailEnabled` 0. Jumps →
the accumulator pipeline. Doesn't → the cost is below it.

**Corrections made to my own claims during the audit**, recorded because the
process matters more than the conclusions: I first read `_deposit`'s cell
sweep as unguarded (it is guarded, one branch above); I implied
`ManualOverrides.get` was a Map lookup (it is a property access — all 118
call sites are noise); and I called the stats-face deletion "five minutes"
when it is ~10 sites across 5 files, one of which changes a navigation mode.

---

## 4 · THE IDEMPOTENT WRITE

Noon's law: *if the read is the same, the write after it is waste.*

**The refinement the audit produced: guard by what a write INVALIDATES, not
by what it costs.** Guarding a scalar store costs as much as the store.
Guarding a write that CASCADES — dirty flag → repaint, version bump → cache
void, resize → realloc — is worth everything.

**Found and fixed, and it was mine from this same session:** baked graphs
marked `_dataDirty` every frame while the atlas only advances at
`graphBakeFps`. On 60Hz with 30fps playback, half the repaints redrew a
pixel-identical image — paying full fill for a picture that already existed,
which defeats the entire point of baking. **50% of baked repaints gone.**

---

## 5 · THE NEW LAWS

- **§27 THE PROBE LAW** + **§27.1 THE LIST**
- **§28 THE BAKE LAW** — bake once, coast later; a bake is a recording not a
  reading; the budget is global; **the super-skip** (don't clear, don't
  redraw, when the atlas frame hasn't moved); the skip needs undisturbed
  ground; don't bake what is already free (the DOM).
- **§29 TESSELLATION BY ZOOM** — 2D, no depth, so only zoom decides
  resolution. Presentation clusters, physics never does. **The downscale IS
  the fog** — never spend fill to hide detail you chose not to draw.
- **§30 ONE GRID** — every dynamic map the same rows and columns, so they
  stop being grids that align and become CHANNELS of one grid. Bounds were
  already law; PITCH was the problem (six of them: 46.875/96/128/192/250/400).
  Static maps keep their own pitch — the sun map is built once and never
  swept. **And then tessellation is free**, because there is no lattice to
  rent.

---

## THE STANDING PRIORITY

**§30 ONE GRID is next. Everything else waits.** Then §29 falls out of it
almost for free.
