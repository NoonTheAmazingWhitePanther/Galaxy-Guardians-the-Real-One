# light_tuning_layer.js

## file

THE LIGHT TUNING LAYER — pinned knobs, normal size, stacked from bottom-left
upward. The MINIMUM a tuning surface needs and nothing else.

Written 1.008. **Never run on the POCO.**

## why

LIGHT IS A CONSTRAINT, NOT A NAME. This layer is on screen while the engine is
running and being watched, which makes it the one surface in the debug tree
where ru_01 is not an abstraction. No fetch, no async, no layout pass, nothing
drawn when nothing is pinned — an empty layer costs one `if`.

If a feature cannot be paid for in a frame that is also simulating, it does not
belong in this file. That test is the file's whole specification.

Tiles do not remember where they came from. Two knobs pinned from different
panels have no relation between their x and y; honouring them scatters tiles in
an order encoding nothing except which panel owned each knob.

## stack

Bottom-left, upward, wrapping into a second column. Arithmetic on the index —
there is no stored geometry to fall out of sync with the hit test.

## drag

HORIZONTAL DRAG IS THE ONLY EDIT. A tile is 34px tall; a vertical drag on a
surface that also scrolls the world is ambiguous, and an ambiguous gesture on a
live engine changes a value nobody meant to change.

`dx / 160 × span` is the sensitivity. **It is the number most likely to be
wrong**: it decides how far a thumb travels to cross a knob's full range, and
there is no honest way to pick it without a thumb.
