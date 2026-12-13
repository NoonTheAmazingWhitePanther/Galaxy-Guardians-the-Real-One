# fp_rects

## File

The single geometry source shared by the painter and the pointer, so a control
can never be drawn in one place and tapped in another.

## The rule

`headerGeom()` and `simGeom()` are exported and called by both sides.
`fp_header.js` draws the slider from `headerGeom`; `fp_input.js` maps a finger
position back to a rate from the same `headerGeom`. There is no second copy of
the arithmetic to drift.

## What is in the list

In paint order, latest wins on hit-test: the title band, the document viewport,
the AUTO latch, the slider track, eight Hz knob chips, nine simulation chips,
one rect per temporal slot, then every button and the checkup strip.

The slider's hit rectangle is deliberately four pixels taller than its drawn
track on each side. A 20px control is at the edge of what a thumb can hit
reliably; the drawn track stays thin because a fat track reads as a progress
bar rather than something you drag.

## Passive acts

`hitButton()` skips the `PASSIVE` set — title, slot, viewport, checkup, slider
and AUTO — because each of those has its own handler earlier in `handleDown`.

This replaces an inline loop in the old `handleDown` that re-implemented
`hitRect` with a hardcoded exclusion array. Two copies of a hit test that must
agree is one copy too many.

## inf

The infinity key sits beside AUTO, not in the ladder.

Both are modes; the ladder is rates. A mode inside the rate strip would be
reachable by a slider drag, and a drag that lands on a mode is not a rate
control.
