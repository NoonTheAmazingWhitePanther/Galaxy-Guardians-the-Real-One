# su_2026-07-15 — The Big Refactor + four new systems

The session that reflashed the tree and added the loading/measuring layer.

## Four systems built

**The Paster** — `boot/bo_paster.js`. The Paste of Existence. Nothing comes
into being all at once: panel construction (two canvases + a parsed control
tree each, ×22) is spread across frames instead of one blocking lump, so the
canvas keeps painting through boot. Its real value is the **cost ledger** —
admit one panel, hold, measure the true rAF frame period, admit the next.
Every panel leaves a price: frame-ms before it existed, after, delta. Staging
does not make 22 drawn panels cheaper than 22 drawn panels; it makes the 2–3
panels that actually eat the frame impossible to hide. WASM/Workers slots
reserved at the tail of the same conveyor.

**Panel Trail** — `debug/de_panel-trail.js`. One composite offscreen surface
holding the whole panel layer with the view transform baked in, blitted in ONE
draw call. Panels re-stamp only when their key changes (pos/size/state/scroll
or data going dirty on the refresh clock). Nothing changed → nothing drawn.
Text redraws at ms-times, not frame-times. Overlap handled honestly (clear the
union of old∪new rect, restamp intersecting panels in z-order).

**Panel Pages** — `debug/maps/ma_panel-pages.js`. The panel surface is a book
of seven pages: RENDERING, PHYSICS, INPUT, UPDATES, CYCLES, CONFIGURATIONS,
PANEL SETTINGS. Each panel declares its page in its own json. Only the current
page is laid out/stamped/hit-tested/fed data. Swipe (fast horizontal flick on
empty space) turns the page. Pinned panels obey the page inside debug, ignore
it on the glass (TuningLayer). This is the first **debug map**; console pages
are next (see TODO).

**The Work Wheel** — `debug/de_work-wheel.js`. Two wheels, same size, same
place, under the debug button. One steps one atlas frame per RENDERED frame;
the other steps by wall-clock at the law's hz. Born together on frame zero
(round, not floor). In step → one wheel. A dropped/late/doubled frame → the
marker splits. Seeing one = one; seeing two = wrong. Plus the **Averaged
Maximum (RGV)**: the highest rate the device actually reaches and SUSTAINS
(median frame rate, p90 within spread, held for holdSec) — not the screen's
nominal Hz. When it lands a rung above the law the wheel buzzes; tap → the
Captain's card grows in from the left; HOLD the ⚙️ → new atlas baked at the new
maximum. Atlases are grids (not rows — 480 in a row busts the texture limit),
baked on demand, cached.

## Bugs found and fixed (pre-existing, not ours)

- **PULSE panel rendered completely blank.** Every `data.*` binding resolved to
  `''` because `_resolveValue` sent dotted paths to `resolveVariable` (which
  reads segment 0 as a governor module). Fixed: `data.*` now walks the panel's
  own data namespace first. PULSE is the only panel that binds dotted data
  paths — it had been blank the whole time; a blank panel and a zeroed panel
  look the same.
- **Burn Map was triple-broken and invisible.** SUN/BurningSystem/BurnMap were
  never registered; `BurnMap.debugVisible/debugOpacity` never existed while
  `debugDraw()` was never called; `SUN.x.toFixed(0)` / `SUN.burnZoneRadius`
  were dead bindings. Implanted: registered, `drawOverlay` wired into the
  world-space pass, bindings repaired, added to the manifest.
- **`mode: "toggle"` does not exist** — fell through to an unbounded add.
  Painting ON/OFF and Show Heat Map both drifted an integer that stayed truthy,
  so OFF looked dead. Bounded 0..1.

## The refactor

`js/modules/` dissolved. Full lowercase folder names, two-char file prefixes
(`co_`, `ph_`, `re_`, `de_`, `pa_`, `ma_`, …). `governor.js` → core (it's the
31-importer knob kernel, not a debug module). Maps split into
`maps/static/` + `maps/dynamic/` (rules §11). `nova` → effects (an explosion is
perception). Heat in its own tree. `paint/`, `boot/`, `shading/` created.
`manifest.json` → `this_manifest.json` (the router), panels → `pa_*.json`.
**Nothing deleted** — 13 dead modules carried to correct homes.

Executed by `tools/move.mjs` (computes plan, rewrites every import from both
ends, renames manifest+panels, fixes the runtime fetch baseUrl) gated by
`tools/map.mjs --verify`. Result: **117 modules, 0 dangling imports**, verified
four ways (graph, parse, disk-resolver, manifest-on-disk). 105 header
self-paths corrected.

## New docs

- `rules.md §11` — the Map Law (static/dynamic/kinematic; blend on read, never
  merge on write).
- `docs/thoughts/th_map-texture-stages.md` — maps as 8-layer textures, blending
  as CPU shading, absoluting caching.
- TODOs added: paint app + image export, screen-memory/OCR, temperatures tree
  (cold/dry/wet), console pages, CPU shading pipeline, map classification.

## Still open

- Classify every map static/dynamic/kinematic; sun-grav & burn may each split
  into static base + dynamic delta.
- MsProbe grav/spring/coll/cache split on the POCO still an unrun gate.
- Run the whole refactored build on the POCO; watch the Paster ledger + wheel.
