# fp_tabs.js — the tab strip

Four Pianos on one window.

## file
**Four boards do not cost four boards.** Only the active tab is laid out,
stamped, hit-tested or drawn — the property `PanelPages.shows()` already relies
on for the debug panel book. A tab that is not showing costs one comparison in a
switch.

The three reader tabs cost less than the FPS tab even when active. FPS owns a
slider, an AUTO latch, an ∞ key and 22 rate chips, all needing geometry on every
signature change. The readers own nothing settable: four labelled rows over
rings that were being filled anyway.

**`ru_01` applies to this window more than any other.** The Piano is an
instrument that draws itself inside the frame it measures. Three more tabs do
not change that as long as exactly one board draws.

No Piano is imported here. Each publishes a door on `window` at module load —
the convention `ai_world` already uses for `VsyncProbe` — so this window does
not pull the debug graph into its own import chain, and a missing Piano is a
dash on a row rather than a boot failure in the Piano window.

## tabgeom
Equal widths across the panel. Four tabs at 360 CSS px is 83 each; at 320 it is
73, still a thumb target.

## rows
`rowsFor(id)` asks each Piano for a plain object and renders it. A tab with no
door is drawn **dim with a trailing dot, not hidden** — a hidden tab reads as a
feature never built rather than an instrument that failed to register.

## drawreader
Four rows, clipped to the body. Footer names the window: last 120 samples.
