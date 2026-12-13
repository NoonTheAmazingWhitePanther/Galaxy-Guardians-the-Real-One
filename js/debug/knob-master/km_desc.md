# km_desc.js

## file

The tooltip and the ellipsis — the two pieces of `km_page` that draw TEXT about a knob rather than the
knob. Split out under the 400-line law; the page's export surface is unchanged.

## why

ARRANGEMENT, NOT ANGLE. `km_page` reached 412 lines when every paint metric gained a dpr scale, and
the 400-line law says split rather than fence when there is a seam. This is the seam: everything here
answers "what words go on screen and how wide are they", and nothing here knows about strips, cells,
gain or hit testing.

Spread onto `KnobPage` with `...KM_DESC`, so `km_page.md#desc` still describes a method on the same
object and no caller moved.

**The scale arrives as an argument.** `km_page` owns `_dpr` — written in `layout()`, read by `hit()`,
one producer (`km_page.md#css-px`). Importing it here or re-reading `DEBUG_STATE` would be a second
reader that can disagree with the geometry mid-frame, so `S`, `FONT` and `PAD` are passed in. `PAD`
in particular: a second `PAD` here is a second producer of one margin, and the two would agree until
somebody tuned one of them.

The split leaked `PAD` as a free variable on the first attempt and `check-free-names-ast` caught it.

A name too long for its cell is cut with an ellipsis rather than allowed to bleed into the neighbour,
because two overlapping labels read as one wrong label. Bisected, not looped one character at a time
— this runs per cell per paint.

The description is drawn ABOVE the touch point when there is room, because a tooltip under a held
thumb is a tooltip nobody can read.
