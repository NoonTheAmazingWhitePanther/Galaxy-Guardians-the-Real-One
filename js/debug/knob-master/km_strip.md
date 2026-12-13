# km_strip.js

## file

The painters — one strip header, one knob cell, one rotary. Spread onto `KnobPage`; owns no geometry
and no state.

## why

ARRANGEMENT, NOT ANGLE. `km_page` reached 404 lines when the strip header gained its master rotary,
and the 400-line law says split at a seam rather than fence. This is the seam: everything here answers
"what pixels", nothing here answers "where" — layout, hit testing, scroll and the open set all stay in
`km_page`, which is the file that must keep them in one producer.

**The scalers arrive as arguments.** `_dpr` is written in `km_page.layout()` and read by
`km_page.hit()`; a second reader here could disagree with the geometry mid-frame, so `S`, `FONT`,
`MONO` and the metrics are passed in as one context object rather than re-derived
(`km_page.md#css-px`). Built in `layout()` from the same `_dpr` as the geometry, a painter physically
cannot scale by a different number than the hit test.

**One rotary painter, not two.** `_knob` is shared by the cells and the strip masters. Two copies of
one drawing is two producers of the FALLBACK path — the branch nobody exercises until the bake has
already failed. If the atlas is unavailable the cell falls back to a visibly DIFFERENT hand-drawn
ring, on purpose: a silent fallback would hide a failed bake.

The header carries the section master at its right end, so the section name and the control that moves
the whole section are one row. A section of one has none (`km_master.md#why`) and the strip says
"own master" in words rather than leaving the space blank, because a blank reads as a bug.

The tally is why a collapsed strip is still useful. Closed, it still says how many knobs are inside and
how many are off their default, so a person finds the touched section without opening ten of them.

**EYE / MS class.** Nothing here has met a screen.
