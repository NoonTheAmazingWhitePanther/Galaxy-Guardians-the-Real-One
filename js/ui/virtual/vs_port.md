# vs_port — THE VIRTUAL SCREEN PORT

## file
Up to three preview windows showing the last render at a size it was not drawn
for. Same claim contract as `PianoPort` and `FlowPort` — one contract in this
project, not three.

## untouchable
No handler, no hit-test, no state it can write. A preview that could be
interacted with is a second live surface, and then *which one is the real screen*
has two answers. It has one.

The gate asserts this by **stripping comments first**. The first version of that
claim searched for the string `pointer-events` and failed on this file's own
header explaining the property — a gate reading prose as code, same class as the
1.018 fault.

## ru_01
It copies a canvas that was already drawn; it does not cause a draw. Repaints at
`VS_HZ = 4`, and is probed by the loop so its cost lands in the Flow graph like
everything else. **Three preview windows are not free and the graph will say how
much.**

## source
The canvas is **handed in** via `setSource`. This module never looks one up by
id — that would be a second opinion about which canvas is the screen, and the
loop already has one (`ru_08`).

## paint
Two nested fits, and conflating them is the easy mistake: the window draws a
phone-shaped rectangle, and the question being previewed is what the layout does
**inside** that rectangle.

The label states what is shown and what it cost — `CROP −40%`, `FIT 81 seams ⚠`,
`SCALE`, `BARS`.

## unverified
Nothing here has run on the POCO. The geometry is gated; the appearance is not.
`gm_tick`'s canvas rebuild (W.14) will affect this the same way it affects the
Flow graph.
