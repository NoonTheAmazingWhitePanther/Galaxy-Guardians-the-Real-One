# SuperHorsePirate 1.005 — THE MAPS SHARD

*2026-08-09 · a thin close on one shard*

## WHAT WAS DONE

`ma` — 20 modules across five folders (`js/core/maps/`,
`js/physics/maps/`, `js/input/maps/static/`, `js/heat/maps/dynamic/`,
`js/debug/maps/`, `js/ui/maps/`). **156 → 136.**

The maps family was the right one to take after `de`, because it is the
only shard whose modules live under six different parents — a reader
meeting `ma_burn-map.js` and `ma_panel-pages.js` in the same prefix has
no way to know one is a physics renter and the other is a UI page model
until the role line says so.

Three of these roles carry a fact that was only in prose:

- `ma_aims.js` — **the pixel-bitmap engine is no longer in the live input
  path.** The profiles are. It is kept because `_aim.x/y`, the one
  authoritative aim position every profile writes to, lives in the same
  object. Anyone reading the file cold would assume it runs.
- `ma_field-grid.js` — a generic lattice and NOT a gravity grid. Gravity
  is merely the first tenant.
- `ma_panel-port.js` — the Crossing resolved: a button is a hit-target and
  belongs to the layout, a panel is a live drawing and belongs to the
  canvas. Never one axis.

### REMAINING

136, all inside split folders: `ai` 21 · `ge` 13 · `dr` 9 · `ww` 8 ·
`fc` 7 · `cv` 6 · `cf` 6 · `mn` 6 · `qo` 6, then a tail of five and
under. Nine modules repo-wide have no `.md` sibling.

`gen-brain.mjs` prints the count every run — the loop reads its own
position off the artifact.

## GATES AT 1.005

```
check-boot-graph       6/6 entry graphs evaluate               x2
check-free-names-ast   418 files · 0 free · 0 parse failures   x2
check-anchors          63 rows · 63 resolve · 0 BROKEN         x1
check-red               48 PASS · 0 FAIL                       x1
check-lane-adapt        35 PASS · 0 FAIL                       x1
check-animops           28 PASS · 0 FAIL                       x1
check-auto-m1           20 PASS · 0 FAIL                       x1
check-carry            241 PASS · 0 FAIL                       x1
check-post              27 PASS · 0 FAIL                       x1
check-the-check        543 PASS · 0 FAIL                       x1
check-bake              13 PASS ·  5 FAIL                      x2
ESM parse, 20 changed files                                    x1
```

One run is not a result. `check-auto-m1` is green at x1 and recorded as a
coin at x30 (G.1).

## UNCHANGED FROM 1.004, AND STILL OWED

- **`check-bake` 13/5 — the piano ruling is still yours.** Second
  consecutive artifact carrying it. The gate asserts a bake the rewritten
  piano does not have.
- `de_fps-piano.js` 804 lines, in no todo.
- `ph_tick.js` is 671, not the 976 S.1 quotes. `co_render-pulse.js` is
  241 — under the limit. Verify S.2 before working it.
- **Nothing in era 2 has touched hardware. Seven artifacts.**
- No prime goal exists.
- The todo has not been updated for two sessions, on instruction.
