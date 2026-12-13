# dn_knobs.js

## file

THE KNOB PAGE STAGE — the only input path on face 2. Owns priority, owns no
geometry.

Written 1.008.

## why

THE KNOB PAGE OWNS THE WHOLE SURFACE. It is a face, not a panel: nothing is
drawn beneath it, so nothing beneath it may be touched. This stage runs FIRST in
`handleDown` and ALWAYS returns true — the panel chain below is walking panels
that are not visible, and letting a press fall through means a tap on an empty
part of the page starts a marquee over an invisible surface.

In `handleMove` and `handleUp` it runs BEFORE the `pointerId` guard. That guard
is the panel surface's bookkeeping; this face claims a press without going
through it, so a release checked against it never arrives and a tile stays stuck
to the finger.

COORDINATES ARE ONE MULTIPLICATION. `dr_draw._drawKnobSurface` paints at
identity, so the page's geometry is raw canvas pixels and the whole transform is
× dpr. `_toPanel` must NOT be used: it divides by viewZoom and subtracts pan,
which are the panel surface's transform and have no meaning here — a zoomed
panel view would silently offset every hit by a factor invisible in the drawing.

## size

THE CANVAS IS THE ONE PRODUCER OF ITS OWN SIZE. `window.innerWidth × dpr` is an
arithmetic reconstruction of a number the canvas already knows; it agrees until
the canvas is sized to anything but the full window, then it is wrong with no
symptom except hits that miss near one edge.

## desc

SCROLL AND TILE DRAG CANNOT BE THE SAME GESTURE. They are separated by WHERE THE
PRESS LANDED, decided at down and never revisited — not by which direction the
finger moved first. Direction arbitration means a diagonal drag resolves
differently on each attempt, and the failure is a live engine value changing
when someone meant to scroll.

The description is dismissed by LIFTING, always, whatever the press did.
