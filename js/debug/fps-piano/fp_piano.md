# fp_piano

## File

The public surface and the one render pass.

## Surface

`isOpen`, `virtualFps`, `screenHz`, `checkupHz`, `open()`, `close()`,
`toggle()`, `render(ctx)`, `handleDown`, `handleMove`, `handleUp`. Exported
named and default, and published as `window._FpsPiano`.

Four consumers depend on this and none of them changed:
`ui_canvas-satellites.js` imports the named export and calls all three pointer
handlers plus `render`; `de_button-rebind.js` and `dl_system.js` reach the
global.

## No bake

One screen-space window. No camera matrix, no second canvas, no `Bake.layer`,
no `drawImage`. A stale copy cannot survive a resize because there is no copy.

The `check-bake` gate previously carried a section asserting the opposite — that
the Piano blits a baked layer and that its signature excludes the per-frame
fields. Those five claims failed on every artifact because the behaviour they
described had been removed from the Piano and not from the gate. The section is
deleted rather than repaired: a gate that describes a design the code abandoned
is a false record, and repairing it would have meant reintroducing the bake.

## The signature guards rectangles, not pixels

`PS.rectSig` is a cache of **hit rectangles**, not of drawn output. It covers
canvas size, dpr, window box, scroll, both rates, pattern revision, checkup rate,
mode, AUTO state and all three automations. When it changes, the rectangles are
rebuilt; the pixels are painted from scratch every frame either way.

This is worth naming precisely because the old field was called `_sig` and sat
next to a gate that talked about baking, which made it easy to read as a bake
signature. It is not one.

## The guard that protects the board

`prepare()` treats a virtual-refresh change as a reading change:

    if (PS.screenHz !== sh) { PS.screenHz = sh; ... }
    if (maskRev moved || pattern length wrong) syncFromPulse();

`syncFromPulse()` discards the painted pattern. In the old structure the screen
rate was one of its trigger conditions — harmless while the rate was always the
measured 60, and destructive the moment the rate became a slider. Dragging the
slider would have wiped the board on the first pixel of travel.
