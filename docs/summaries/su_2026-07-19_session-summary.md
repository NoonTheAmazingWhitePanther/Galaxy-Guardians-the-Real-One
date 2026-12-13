# Session Summary — 2026-07-19
*(follows su_2026-07-18_2130 — "two walls, not one" / renderScale revival / 25fps)*

## The headline
The 25fps regime (code-bound, post-resolution-revival) got its full follow-through:
**resolution became a per-surface family with a dynamic governor**, the last
per-frame gradient constructions were baked away, and the HTML GUI grew three
new organs — the **Mode Map**, the **GUI Grid**, and the **GUI Editor (4th
debug face)** — under one philosophy: one page, fits the screen exactly, every
mode re-dresses it, HTML is the Common always.

## 1 · Resolution & bake pass
- **World/UI split** (`main.js` resize): main canvas at `base × guiScale`,
  Accumulator at `base × renderScale`. Only the world rides the ladder; panel
  text stays crisp. The flip is the upscale point (free-AA downscale above 1.0).
- **THE RESOLUTION GOVERNOR** (`js/core/governors/go_resolution-governor.js`):
  dynamic res, console-style. Drives `renderScale`'s AUTO rung — 0.7s sustained
  over 1.35× budget steps down, 3s under 0.85× climbs, ceiling 1.0, floor knob
  `resGovFloor` (0.5), 1.5s post-step hold. Manual knob = total authority.
  Budget target is ScreenGov's real Hz. Announces steps to the UpdateFeed.
- **DotAtlas density bakes** (`re_dot-atlas.js` / `-renderer.js`): billboards
  bake at `worldDpr × zoom × billboardScale` snapped to density rungs — refresh
  cost now quadratic in the ladder like the framebuffer; blit recovers world
  size via `bakeK`, so stale only ever means briefly soft, never wrong-sized.
  Density change respects the QueOps ledger (no pinch rebake storm).
- **BodyGlowBake** (`js/rendering/effects/ef_body-glow-bake.js`, NEW): the
  BURN BANK (16 quantized levels, clipped blit over the hull path) and the
  AURA CACHE (per-palette sprites, capped LRU). Hot bodies — which bypass all
  refresh cadence — no longer construct two radial gradients per body per
  frame. Live-gradient originals kept byte-exact as A/B fallback
  (`_BodyGlowBake.enabled`).
- **Accumulator clean-zone bake**: the per-frame sun-skirt gradient (in
  `beginFrame`, unconditional — part of the zero-planet floor) is a baked
  sprite keyed on background color.
- **Sun bake & nova px derive from world density** (`sunBakeScale` multiplier;
  nova AUTO = 96×worldDpr, manual `novaSpritePx` still wins).
- **The Resolution Family knobs** (`co_governor.js`): `renderScale`, `guiScale`,
  `billboardScale`, `sunBakeScale`, `resGovOn`, `resGovFloor` — all AUTO by
  default, all in the Knob Manual and knob-info. **RESOLUTIONS panel**
  (`pa_screenres.json`, rebuilt): every surface's density, the governor's live
  truth, sprite states, memory. Rule to know: GUI SCALE is the output surface —
  gui 0.5 caps everything regardless of world scale.

## 2 · Panels & instruments made honest
- **Planet Inspector** was ORPHANED (init/render called from nowhere — the
  magnifier never appeared) and DOM (§8 violation). Rebuilt as a canvas
  surface (`ui_planet-inspector.js`): centered live every frame, sized by
  `DEBUG_STATE.dpr`, fit-clamped, crop via offscreen snapshot, display-only.
- **FPS Piano** scaled by raw `devicePixelRatio` — desynced from the buffer at
  any GUI rung or dpr cap (the "off the screen" class of bug). Now
  `DEBUG_STATE.dpr`, uniform fit clamp, hit rects locked to the density they
  were built at.
- **`DebugRouter.clampAllToViewport()`**: every panel's drag handle guaranteed
  reachable; runs on resize and after PrefsStore restores (saves from a
  rotated session come home).

## 3 · The Selection Laws (final form)
1st — works only while TOGGLED ON (tap toggles; long-press cycles mode,
unchanged). 2nd — never in Individual (`pointer`): `.active = enabled &&
mode !== 'pointer'`, and the priority-chain gates in `in_input.js` /
`in_debug.js` use `.active`, so Individual-mode taps are normal play. 3rd —
toggling ON resets every other button EXCEPT AIMS (debug via its own
toggleAll path, painting, THE AUTOMATIC, a live benchmark) — ON edge only.
*Honest note: a press-and-hold modifier was wrongly built first and fully
reverted; no trace remains.*

## 4 · The GUI Mode Map (`js/ui/maps/ma_html-gui-mode.js`, NEW)
Thirteen modes (NORMAL, STARTUP, LOADING, BENCHMARK, CONSOLE, STATISTICS,
PANEL, PANEL_EDITING, PANEL_CONNECTIONS, PAINTING, SELECTION, RESET,
FACTORY_DEFAULTS + GUI_EDIT added later same day), each self-contained:
hide-lists and per-element text/emoji, font size, color, scale, animation,
attrs, and per-mode ℹ️ description overrides. Inline-only writes with
byte-exact snapshots — index.html is never lied to. `signal()` holds modes
without engine flags yet; `flash()` for transients. `tick()` is flag-reads
until a mode changes. Bindings per Noon: **Debug (any) hides the painter**;
**STATISTICS hides pan pad / AIMS / painter** (selection stays).
- **INFORMATION MODE**: real `#info-btn` in index.html + styles.css (right
  column, row 6), obstacle-registered, `.active` CSS state. Toggled on:
  anything tapped is explained in a centered panel INSTEAD of activating; tap
  elsewhere closes; ℹ️ always works. Column-resident: hides wherever the
  column hides.

## 5 · The GUI Grid (`#gg-grid` in index.html + styles.css)
Full-screen placement table: `--pad-size` cells, `--grid-gap`,
`--grid-cols/rows` computed exactly in resize(). **THE LAW: the table is
always off** (`pointer-events:none`); presented widgets re-enable their own
scope; hidden = `display:none` = invisible AND inactive in one switch. The
five right-column widgets migrated in at their exact old positions
(rows 2–6, `grid-column:-2`). **Column anchor fix**: tracks pack RIGHT
(`justify-content:end`) so the last column is flush at `right:var(--safe)`
— the live buttons and the grid map agree by construction (the editor
measures from the same edge). Mode map gained row/col placement — the ℹ️
CLIMBS into vacated slots (row 5 in PANEL, row 4 under selection in STATS).

## 6 · THE GUI EDITOR — the 4th debug face (`ma_html-gui-editor.js`, NEW)
Long-press debug: panels → console → statistics → **GUI EDITOR** → panels.
Family-pattern face (snapshot panel hide/restore, master slider stands down,
debug-off closes it; router reaches it via window to keep layer order).
Eleven titled pages (Debug Panels/Console/Statistics, Normal Global,
Painting, Selection Square/Free form/Individual, InAims Pad/Joystick/
Classic Offset), swiped like the other pages, visible grid per page.
- Empty cell: tap nothing; long-press **InsertAButton** → the DropList.
- Widget: tap fires the real function + toggle visuals (honest state);
  long-touch drags with overlap rejection; release enters **SIZING** —
  powers of two per side (1×1→2×2→4×4), tap elsewhere seals.
- **THE CLUSTER LAW**: all cells one button, each its own hit pad; PRIME =
  middle if it exists else top-left; other pads dispatch prime + compass
  iteration, outer rings stronger (distance IS the manual change). Pan pad
  is the founding example (prime = don't move).
- **`in_droplist.js`** (NEW): the registry — pan, zoom, selection, painting,
  debug, information, fps-piano. Adding a widget = adding an entry.
- Persistence: localStorage `gg-gui-layouts-v1`, saved on every change.
- **STAGED, stated plainly**: materializing saved layouts as live widgets
  inside each real mode (outside the editor). Data model + dispatch door
  built for it; the runtime placement pass is next-session work.

## 7 · Small fixes
- Warmup greeting: **Yes / Skip**, 5-second window, auto-closes (timeout →
  null → same path as Skip; one path, not two).

## Collaboration notes
- Every JS validated `node --input-type=module --check`; JSON via Python;
  behavior tests run headless per system (12 selection, 28 mode-map, 26
  editor/cluster, 14 grid-binding, plus governor hysteresis & anchor math).
- All rendering A/B switches preserved (SunBake, BodyGlowBake).
