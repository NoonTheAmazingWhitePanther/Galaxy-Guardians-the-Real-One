# Session Summary — 2026-07-21

*The bake episode. Two field guards landed for PRIME 2, the GUI Editor was
made manageable and reverted to a permanent 1×1 debug, the console was fixed,
and then a long sweep pulled every remaining live-drawn UI + backdrop surface
onto the bake discipline: baked slider/knob atlases, baked flashes, and a
fully dialable multi-layer baked starfield.*

---

## PRIME 2 — the field ledger got its guards

- **The paint side of the ledger.** PAINT-law renters (clear-and-repaint)
  do their work outside `refresh()`, so the Field Ledger was blind to them.
  Added `Renter.notePaint(ms, ops)`; burnMap brackets its repaint, LooseFields
  counts its splats, and BodyFields brackets the whole deposit pass (PlaneFields
  marks included — one bracket, said in the comment). New `paint/t` + `pOps`
  columns in `ledgerText()`; `stats.fieldMs` now includes paint; new
  `stats.top` names the ledger's would-be top row **live** — POCO eyes without
  devtools, shown on the FIELDS panel as "top renter".
- **The unchanged-source guard** (`ma_burn-map.js`, §22.1's paint-law cousin):
  a static sun repaints **once**, not every tick. While any nova/supernova
  lives, every tick repaints (life fades per tick); calm, the signature (sun
  x/y/burnRadius + renter geometry version) holds the guard. One calm repaint
  after a hot burst erases the last nova frame, then it holds. Same dirty-flag
  guard on LooseFields and PlaneFields (and PlaneFields' grid is now never even
  allocated until the first body marks it).
- **The Field Ladder** — eight `fieldRes*` knobs (0.25–4, × `mapRuleRes`), one
  per non-gravity renter, wired through a `resKnob` contract field and applied
  in `refreshAll`. Gravity keeps its own `gravGridCols` dial. Rows on the FIELDS
  panel; harvested by the KNOBS tab. **Defaults unchanged on purpose (§22.2):
  the ladder is turned from the sorted table on the POCO, not from suspicion.**

## The GUI Editor — made manageable, debug back to 1×1

- **DEBUG is permanently 1×1 again.** The 2×2 was messy. Default is `w:1`;
  `_syncDebug` ignores any width; `_resize` refuses debug; stale 2×2 saves heal
  on load and on the enforcement read. Debug still moves everywhere at once, it
  just can't grow.
- **The hidden-mode trap removed.** After a drag, the editor used to silently
  arm "sizing" — the next touch resized instead of moved. Gone. Now: **tap
  fires, long-press-drag moves, everything else lives on the ring.** A move ends
  as a move.
- **Live drop feedback** — during a move the widget rings **green** where it
  will land, **red** where it's blocked and will snap back.
- **⤢ RESIZE satellite** — explicit, fits-aware size cycling (1→2→4→1, skipping
  sizes that don't fit); only appears when another size fits. Replaces the old
  hidden drag-to-size.
- Earlier ring additions this session: **📌 PIN / 📍 UNPIN** (stamp a widget at
  its exact cell on every page; never clobbers, skips occupied/overlapping
  pages, reports the honest count) and **🧷 KEEP → ✕** (pin the ring open; acts
  re-anchor it, an outside tap can't close it; resets on remove/split/flip/
  cancel/close).
- **THE RESERVATION** — the control bar was renting grid airspace at
  `bottom+58px` (the FIT LAW computes rows down to the bottom bar's rect, so the
  last row was legal grid the editor sat on). Moved the bar onto the bottom
  bar's rect (dead space in editor mode — root z90 covers #ui z50); the verbatim
  export sentence went to the top strip (pure text, pointer-events none); 🥷
  export / 📥 import joined the bar. **THE DODGE**: the bar fades via the one
  Fade Law tween while a drag is in flight.

## The console — THE TWO THRONES, abolished

The console's DOM visibility ran on ConsoleView's **private** `_consoleMode`
flag, while every living gesture path (droplist, materializer, the §20.2
pending-dial fix) drove only the **router's** flag — and under the One Way law
the base debug-btn (the only thing that set both) is faded from boot. So every
road to CONSOLE hid the panels and drew nothing. Fix (§17): ConsoleView's three
face flags became read-only getters onto the router; `toggleMode` drives the
router's setters; `setConsoleMode`/`toggleAll` call `window._ConsoleView.sync()`.
One home, every door.

## The FPS Piano — dead button fixed

The droplist entry reached `window.FpsPiano` (real handle is `_FpsPiano`) and
called `isOpen?.()` (it's a getter, not a method). Both missed, so the button
was fully dead. Fixed to the real surface. Render + hit-test were always wired.

## THE BAKE SWEEP — every live UI/backdrop surface → drawImage

New shared baker **`de_slider-atlas.js`**, boot-baked once, re-bakes on density
or its scale knob:

- **Horizontal atlas → console (DOM) sliders.** Track wears the baked line;
  thumb wears the knob atlas and moves by `transform` + `background-position-y`
  only (compositor, **zero reflow**). This killed the ~15fps drop when panels
  finished loading (the per-row rAF tweens wrote width/left every frame).
- **Vertical atlas → panel master slider.** The ~30 vector ops/frame collapsed
  to two drawImages (line + baked knob frame) + text.
- **Rotary atlas → rounded knobs** (`de_controls.js` KNOB type). 120-frame
  sweep matching the old `-π/2 + frac·1.5π` exactly; one drawImage + a live
  tint ring for drag/hover. (The WorkWheel already proved this pattern.)
- **120-frame law**: `i = round(frac × 119)` — the position is the frame; the
  value stays continuous underneath.
- **Baked flashes** (`re_effects.js`): the fill/white flashes were a fresh
  `createRadialGradient` + arc per flash per frame — now one white soft-dot
  master, tinted per color via `source-in` and cached, drawn with globalAlpha.
  The `ring` kind stays live (its stroke tracks zoom). `core` still never
  renders — it never did; a perf pass must not add a visual.
- **Dead `drawNebula` deleted** — two full-screen gradients per call, nothing
  called it.
- **Baked starfield** — 95 stars were 95 drawImage + 95 globalAlpha + 95
  Math.sin per frame. Now baked to phase frames; live draw is one drawImage per
  layer. Then made **fully dialable** via a new **STARFIELD panel** (min/max
  size, count, twinkle speed, frames, images, scroll) and finally converted to
  **one grid-packed atlas per layer** (`cols = ceil(√frames)`, WorkWheel-style):
  independent per layer, packed within (288 → 6 textures at max), grid-wrapped
  so 48f×3× is 8400×5460 — under the mobile 16k cap the linear strip (57,600px)
  would have blown.

## The resolution family grew

New dials, all on RESOLUTIONS → baked surfaces, each re-baking only its own
surface: **SLIDER ATLAS ×**, **KNOB ATLAS ×** (split from the slider because
they're different atlas principles), **STAR FIELD ×** (+ the full STARFIELD
panel's shape/animation/parallax knobs). Knob-info regen ran each time.

## The loading veil

Reverted the earlier +1.5s experiment to a single unified motion: veil-out and
button-in both **2000ms**, same frame, so the reveal is one breath (buttons rise
through the thinning curtain since the veil sits above at z200).

## Numbers that anchor the bake sweep

- console sliders: per-row rAF reflow tweens → 0 reflow (transform only)
- panel master slider: ~30 vector ops/frame → 2 drawImages + text
- rounded knobs: ~5 vector ops each → 1 drawImage + tint ring
- flashes: 1 gradient-build per flash per frame → 1 drawImage (tinted, cached)
- starfield: 95 draws/frame → 1 per layer; 288 → 6 textures at max config

## Already-baked (audited, no work needed)

Sun (`re_sun-bake`), planet glow (`ef_body-glow-bake`), stars-sprites, novas
(240-frame atlas via QueOps), debug panels (offscreen chrome cache), dots
(DotAtlas). The rendering layer was already far more baked than the raw
arc-count suggested — those counts were bake-time ops, which is exactly where
vector drawing belongs.

## Standing next

**PRIME 2 walk on the POCO** — read the FIELD LEDGER's sorted table (now with
paint/t and the live top-renter), then ladder the field resolutions from
measurement. And **task 3 of the render sweep: the soft-body planet fill**
(`re_bodies.js`) — the gradient could bake but it's clipped to a deforming
hull, so it's delicate; open it as its own focused pass and let the POCO vote
on the A/B. PRIME 1's last step (POCO walk of every mode in LIVE) still stands.
