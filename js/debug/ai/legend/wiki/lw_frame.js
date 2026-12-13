// → wiki/lw_frame.md#file
// @role: HARDCORE UNIVERSITY — frame. Lazy-loaded content, never on the boot path

/* → wiki/lw_frame.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_frame.js — no doc exists for this verb. The same file's drag-gesture
 * logic (down()'s button-target exclusion) was already read in depth this
 * session while fixing the title-bar scroll conflict.
 */
export const FRAME_DIVE =
`HARDCORE — why this verb exists the way it does

Position is stored as a FRACTION of the viewport, not a pixel
coordinate — where the window's centre sits as a percentage of width
and height, not an x/y in pixels. A pixel position survives nothing: a
window centred at (400, 300) on one screen is off in a corner, or
entirely off-screen, the moment the viewport is a different size. A
fractional centre means "middle of the screen" is still the middle of
the screen after a rotation, after a resize, on a different device
entirely.

Size is stored differently, in pixels, and that's a deliberate
asymmetry, not an oversight: a resize is an absolute judgement about
how much text a person wants visible at once, and there's no sensible
"fraction of the screen" version of that decision the way there is for
a centre point.

Both are clamped on the way back in, every time, so a value saved
under one viewport can never orphan the window off-screen under a
different one — width and height are bounded to what the current
viewport can actually hold, and the centre point is bounded so the
window can't end up more than a few pixels past any edge.

The lock this shares with the drag gesture is worth knowing about even
though it's not this verb's own concern: the same element that reports
position here is also the drag handle, and a pointerdown that starts on
a button never begins a drag — checked before anything else runs, so a
tap on FRAME or CENTRE can never be mistaken for the start of a window
move.`;
