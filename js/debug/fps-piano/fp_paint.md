# fp_paint

## File

The brushes. Rounded rectangles, the two easings, the fade envelope, the ink
table and the chip painter. Nothing in this file knows what it is drawing.

## Scale and font

`scaler(dpr)` and `fonter(dpr)` return the two closures every draw call uses.
Keeping them here means device-pixel-ratio arithmetic appears once instead of in
each painter.

## The easings are not interchangeable

`easeIn` is quartic and `easeOut` is quadratic. `fadeAlpha(local, rise, fall)`
gives the rise a quarter of the window and the fall a half.

Fade-out is therefore the slower half, and the reason is the **window split**,
not the exponent. This is worth stating because the previous prose had it
backwards.

## Chips

`chip()` paints one rounded, labelled, optionally-lit rectangle and is used by
both rate strips and the Hz knob. It takes unscaled coordinates and scales them
itself, so a caller drawing inside a translate and a caller drawing in absolute
canvas space use the identical call.
