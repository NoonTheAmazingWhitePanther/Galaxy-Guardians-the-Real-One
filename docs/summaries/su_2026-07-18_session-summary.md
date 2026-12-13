# su_2026-07-18 — The Floor, the Ring, and the Surface

*Session summary. Written at Noon's request.*

---

## What this session was actually about

It started as a TODO audit and turned into a floor hunt. The thread that ran
through all of it: **three separate places where a knob was lying**, and one
place where the engine was rebuilding every frame something it had just
thrown away.

---

## 1. The TODO audit

Marked off, verified against the tree rather than memory:

- **160-planet benchmark tier** — `TIERS` in `de_benchmark.js` is now every 10
  from 10→1000, so 160 is a canonical rung. The old 120→240 jump is gone.
- **Dormancy Stage 2** — built and wired, not just measured.
  `Dormancy.coastMultiplier()` is id-keyed, has a 4-tick wake margin off
  `FutureCache.frontierTick`, and `ph_tick.js:583` calls it once per body per
  tick with `bodyDt = dt × coastMult` and swept-collision arming.
- **Console pages** — `ma_console-pages.js` in place.
- **Statistics as the 3rd long-press face** — `de_router._statsMode`, GraphPages
  paging and swipe.
- **`js/modules/rendering/trails.js`** — the whole `js/modules/` tree is gone.

Confirmed still open: `cacheDirtySubsteps` is global, graphs are line-only (no
pie/box), Screen Memory is green-field (no `indexedDB` or `toBlob` anywhere),
Paint export doesn't exist, `cold/` doesn't exist.

---

## 2. Three knobs that lied

A sweep of all 97 registry entries against all 61 call sites found two
mismatches. A third was a unit collision that the sweep alone wouldn't catch.

**`dormancyStage2`** — registered `value: 1`, called with fallback `0`.
Because `ManualOverrides.get(key, auto)` returns the CALLER's fallback when
`isManual` is false, the registry value never reached the code. Intent flipped
ON on 07-11; the fallback didn't follow. **Every benchmark run between 07-11
and 07-18 measured Stage 2 OFF while the panel said ON.** Fixed.

**`queOpsBudget`** — the serious one. It is OPS PER FRAME everywhere (ladder
64→1024, profiles 256/128/32, `co_que-ops.js` uses it as `maxOpsPerFrame`),
but `co_render-pulse.js` spent it as MILLISECONDS. The `12` fallback held only
while the knob stayed AUTO. Manual, or any profile load, handed the clamp 128
*ms* of a 16.7ms frame — and the 15fps floor rebuilt itself. **The floor fix
from the previous session was only half-landed.** Now hard-proofed as
`QUEOPS_MS_CEILING`, a law constant, with the knob read removed entirely.

**`_ringBytes`** — reported `perBuf × trailDepth` regardless of what was
actually allocated. Fixed to report real buffers.

---

## 3. Headroom — the metric that replaces fps

At a locked beat fps saturates: 60 is 60, and improvement has nowhere to
appear. Added to `RenderPulse`:

    spareMs()      unclaimed ms after draw + physics + QueOps have bid
    spareAvg       EMA-smoothed (0.10)
    headroomPct    0 = saturated, 1 = idle

Learned in `endFrame()` from the real remainder, not a prediction. This is
what makes "100 full cycles → 160 full cycles at the same fps" measurable.
`renderReserveMs`, `queOpsCeilingMs`, `ceilingLawMs`, `spareMs`, `headroomPct`
are all on `debugInfo`.

---

## 4. The ring — the actual floor

`Accumulator.beginFrame` was **the only pass in `DrawAll` with no MsProbe and
no Gate.** Every "top 3 ms consumers" reading ever taken was blind to it. It
now runs under `render.accumulate`.

What it was doing: compositing up to `glowDepth` (max 16) FULL-SCREEN layers
per frame, each with a camera-reprojection transform — a *scaled* blit
whenever the camera moved at all. ~70MB of canvas at depth 16 on a 720×1600
device. And it cost the same with zero planets on screen, which is the exact
shape of a floor that doesn't move with planet count.

**It was also redundant.** Last frame's stage already contained the composite
of layers 1..N−1. The only reason it couldn't be reused is that `pow(age,1.4)`
is a power curve, and a power curve isn't incrementally composable. An
exponential decay is, exactly:

    stage = bg + accum·d + scene        (2 blits, any trail length)

**`mode: 'FEEDBACK'`** is now the default — 2 buffers, ping-pong (no copy),
exponential decay.

| | RING (was) | FEEDBACK (now) |
|---|---|---|
| buffers @ depth 16 | 16 (~70MB) | 2 (~8.8MB) |
| blits/frame | ≤17 | 2 |
| cost of long trails | linear in depth | free |

Also: `MIN_LAYER_ALPHA` 0.005 → 0.02 (the oldest layers of a depth-16 ring sit
near 0.009 — under one 8-bit step, a full-screen blit each); a pure-pan fast
path that integer-snaps the translation so the compositor takes a straight
blit instead of bilinear-resampling; and `setTrailDepth` no longer reallocates
(it was called every time `TrailGov.glowDepth` moved).

**Why this doesn't reopen the stamp hole:** the classic feedback bug is
`destination-out` fading, where 8-bit rounding leaves permanent residue. This
paints the opaque bg first and composites the prior frame OVER it, so every
pixel contracts toward bg — `v ← bg·(1−d) + v·d`, whose only fixed point is
bg. Nothing is ever cleared; old content is outvoted.

**The honest cost:** the ring resampled each layer once, under its own camera.
Feedback reprojects an already-reprojected buffer, so sustained panning
compounds the softness. Self-heals when the camera settles. `RING` stays one
knob away (`accumMode`) for A/B and for the chain's Raw rung.

---

## 5. The debug surface

**Panels read; the console manipulates.** 125 nudge rows dropped across 21
panels. The discriminator is `=` in the middle slot, because button rows
dispatch by POSITION — so `('▶','=','−')`, `('⚙','=','−')`, `('🧾','=','−')`
were all the same `multiply/idle/divide` widget in costume. Kept: `('ON','OFF')`
and the palette row, plus every `profileButtons` / `resetButton` / `toggle`.

The console reads raw panel JSON, so it is untouched — and adding a `buttons`
line to a panel JSON now means *invisible in the panel, live in the console*.
That is the new idiom for exposing a knob.

**Subject memos** (`de_memos.js`) — a 📌 on every console subject header opens
a notepad. Autosave only: 600ms after the last keystroke (matching the
ManualOverrides coalescing window), plus flush on blur, on collapse, and on
`pagehide`/`visibilitychange`.

**One button size, one spacing law.** Satellites 22 → 24 to match the Tetris
fan, and both fan radii now derived: `radius = (BLOB + GAP) / (2·sin(spread/2))`.
The old `1.05×` gave 6px at BLOB 22 and would have squeezed to ~4px at 24.
Both fans now hold exactly 6px at any size.

**The update stack.** The AUTOMATE button took the spot under the FPS bar, so
updates moved to the left edge beneath the debug button and became a stack
instead of a one-at-a-time toast: slides in from the left, everything standing
drops a row, lines dim as they descend, the one past the last row fades out.
Capacity derived (`rows = height / lineH`), with `updStackMax` as a cap.
`UpdateFeed` is now registered in `GovernorRegistry`; new `pa_updates.json`
panel; five new knobs with full manual entries.

---

## 6. Open

- **The repeat bug** — "after I clean a screen or change the speed it
  calculates some steps and repeats them." Not reproduced from static reading.
  Ruled out: `resetGame()` clears all three caches; `playNext()` deletes the
  entry and advances the playhead in the same breath, so it cannot serve a
  tick twice; speed changes correctly don't invalidate (all three speed knobs
  scale the banking RATE at `main.js:778`, not `dt`). **Next:** watch
  `playheadTick` vs `frontierTick` and hits/misses on the CACHE panel during a
  clear, and A/B `accumMode` to rule the new phosphor path in or out.
- **The render chain** (Raw · Equalized · Compressed) — designed, not built.
  Threshold · ratio · attack · release · knee · makeup · limiter, with the
  compressor reading smoothed headroom and a separate brickwall limiter
  reading raw `spareMs()`.
- **The brush engine** — `docs/todo/to_brush-engine.md`, 8 gated stages.
  Stage 0 (probe) done; Stage 0's *reading* is what decides everything after.

---

## 7. Files in this drop

    js/core/co_dormancy.js          Stage 2 default fixed
    js/core/co_render-pulse.js      hard ceiling + headroom meter
    js/core/co_governor.js          accumMode + 5 update knobs, UpdateFeed accessor
    js/rendering/re_accumulator.js  FEEDBACK mode — the ring fix
    js/rendering/re_renderer.js     render.accumulate probe + mode sync
    js/debug/de_panel.js            nudge rows dropped
    js/debug/de_console-view.js     memo hook
    js/debug/de_memos.js            NEW — subject memos
    js/debug/de_router.js           UpdateFeed registered
    js/debug/de_sat-blobs.js        BLOB 24 + derived radius
    js/debug/de_tetris-fan.js       derived radius
    js/debug/de_knob-info.js        6 new entries
    js/debug/de_knob-manual.js      6 new entries
    js/debug/panels/pa_trails.json  Accum Mode
    js/debug/panels/pa_updates.json NEW
    js/debug/panels/this_manifest.json
    js/ui/ui_update-feed.js         rewritten as the stack
    rules.md                        §14 Beat Laws, §15 Surface Contract
    to_todo.md                      audited
    docs/todo/to_brush-engine.md    NEW

**No deletions.** Every file above is an add or an overwrite in place.

**Restart the server** — `de_router.js` and three core modules changed, and
the ES-module URL cache at :7700 will otherwise serve stale copies.
