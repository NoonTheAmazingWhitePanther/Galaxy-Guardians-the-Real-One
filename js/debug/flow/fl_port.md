# fl_port — THE FLOW PORT

## file
Claims a canvas from the editor grid and paints the frame as boxes and routes.
Same shape as `PianoPort`, deliberately: **one claim contract in this project,
not two.**

## the instrument admits it
`ru_01` has caught this project four times — `MsProbe` enabling a dead gravity
path, the console printing into the ring measuring it. A graph repainting per
frame next to the draw would have been the fifth. Two defences, neither optional:

1. **`FLOW_HZ`** — four repaints a second, not sixty. The snapshot walks every
   probe label: cheap four times a second, ruinous per frame. Fast enough that a
   change is visible while your hand is on the knob; slow enough to be a rounding
   error in the frame it judges. Raising it requires a written reason and a POCO
   measurement, not a preference.
2. **`debug.flowGraph`** — the loop probes this render, so **its own cost appears
   as a box in the graph it is drawing.** An instrument that cannot see itself is
   the exact fault this page was built to find.

Closed page, no instrument: `render()` returns on its first line when nothing is
hosted, so the whole feature costs one `Map` size check per frame and takes no
reading at all.

## sections
`graph` (boxes and routes, min 3×3) and `verdict` (one sentence, min 2×1).
Separate because the sentence is legible at 2×1 and the graph is not — and a page
that can only show the picture forces the user to read a diagram when what they
wanted was the answer.

Registered in `dl_system.js`. `check-widget-ids` caught both **UNREGISTERED** on
the first run after they were placed — the same gate that caught
`piano-frames`/`piano-fps`. A layout naming an unregistered id draws an empty cell
and reports nothing.

No `hold`. The Piano sections long-press back to the Piano page; the Flow context
is entered by button and has one page, so a long-press would take you to the page
you are on. This project has a ruling about half a control.

## claim
Identical canvas and size is a no-op, same reason as `PianoPort`: the materializer
rebuilds wrappers on every re-render and re-taking an unchanged host resizes the
backing store, which clears it.

**W.14 says this guard is currently dead.** `gm_tick` builds a new canvas element
every render, so `prev` is never found and this graph will flicker once per editor
repaint. The guard is written correctly and left in place; the fault is in
`gm_tick` and belongs there. On the check list as `w14-gm-tick-canvas`. **It must
not be worked around here** — a workaround in this file would hide the fault from
the next module that hits it.

## render
Driven from the loop, next to `PanelPort.render()` and `PianoPort.render()`. A
section painting itself on a timer of its own would be a second clock inside a
page whose entire subject is the first one.

A detached canvas is dropped, not drawn. The editor removes wrappers without
telling anyone, and painting into an orphan is work with no pixels — the worst
thing a page about wasted work could do.

## paintgraph
Vertical, because the frame is a sequence and a phone is tall. A horizontal graph
on a POCO is four boxes and a scroll bar.

Lane tint is the first dotted segment. A label arriving with a head nobody planned
for lands in `other` and is **drawn** — a graph that hides what it does not
recognise is how a bottleneck stays hidden.

The header states the arithmetic before any box, so the picture is read in
context: `sum / budget`, and `+over` when it does not fit.

## unverified
Nothing in this file has been on the POCO. The gate proves the graph is *of* the
program; it cannot prove the graph is *legible*. `flow-boots`,
`flow-costs-itself`, `flow-stall-agrees-with-piano` and `flow-gated-edges` are on
the check list and all four are eye-only.
