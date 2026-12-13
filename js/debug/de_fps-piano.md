# FPS Piano — router

## File

`js/debug/de_fps-piano.js` is a barrel. It holds no state, adds no behaviour and
contains two re-export lines. The module lives in `js/debug/fps-piano/`.

The path and the export surface are unchanged, so the four existing consumers
did not move: `ui_canvas-satellites.js` imports `{ FpsPiano }` and calls
`render`, `handleDown`, `handleMove` and `handleUp`; `de_button-rebind.js` and
`dl_system.js` reach `window._FpsPiano`.

## What the Piano is

One screen-space window, drawn live in a single pass. No camera matrix, no
second canvas, no baked layer. Sixty keys are one second of presentation. You
paint which of those sixty frames get drawn, and the board shows you what the
engine did with that instruction.

Two independent rates meet here. **Simulation rate** decides how finely a second
can be described — it adds slots inside each key. **Virtual screen rate** decides
how many of those sixty keys a display could actually present. The header owns
the second; the board owns the first.

## The parts

| File | Holds |
|---|---|
| `fp_const.js` | Every fixed number, both rate ladders, geometry, slop |
| `fp_state.js` | `PS`, the one mutable record; window bounds; viewport cache |
| `fp_paint.js` | Rounded rects, easings, fade envelope, ink table, chips |
| `fp_screen.js` | The `screenTargetFps` knob — real against virtual rate |
| `fp_temporal.js` | Keys, slots, the pattern, both directions to `RenderPulse` |
| `fp_layout.js` | Reflow: board shape, button grids, section columns |
| `fp_rects.js` | Hitboxes, and the geometry the painter shares with the pointer |
| `fp_stats.js` | Key classification and the STATISTICS numbers |
| `fp_actions.js` | Action → effect, and action → lit |
| `fp_header.js` | Three sticky rows: identity, slider, Hz knob |
| `fp_board.js` | The sixty keys and the simulation strip |
| `fp_doc.js` | The scrolling surface below the board |
| `fp_input.js` | One down / move / up trio |
| `fp_piano.js` | The public object and the render pass |

## Reading order

Start at `fp_const.md` for the vocabulary, then `fp_temporal.md` for what a key
and a slot actually are — nothing else makes sense before that. `fp_screen.md`
explains the virtual refresh rate and why the knob it writes did not exist until
now. `fp_piano.md` has the render pass and the guard that keeps the slider from
erasing the board.

## Dependency direction

    const ──┬─▶ state ──┬─▶ temporal ──┬─▶ stats ──┐
            │           │              │           │
            ├─▶ paint   ├─▶ screen ────┤           ├─▶ header
            │           └─▶ layout ──▶ rects ──────┼─▶ board
            │                                      ├─▶ doc
            └────────────────────── actions ───────┴─▶ input ──▶ piano

Acyclic and verified. `fp_const.js` and `fp_paint.js` import nothing.

## Laws

- Sixty keys is a constant. It is not derived from the screen rate.
- The painter and the pointer read the same geometry functions. Never two copies.
- `syncFromPulse()` discards the painted pattern, so only a genuine pulse-mask
  move may call it. A rate change may not.
- Draw from `docX` / `docY`; hit-test from `x` / `y`. The translate has already
  applied the scroll.
- Nothing here bakes. There is no cached bitmap to go stale.
