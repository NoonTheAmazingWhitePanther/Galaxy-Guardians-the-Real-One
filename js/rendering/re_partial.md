# re_partial

## File

The screen cut into N regions, a subset of them repainted per presented beat,
the rest held from the last blit. Two canvases and N regions: the second canvas
is the destination itself, which retains its pixels unless something clears it.

This file decides WHICH rects a beat owns. It draws nothing.

## Regions

N regions are free and N canvases are not. At 360x682 dpr 2 one full-screen
buffer is 3.9MB; eight of them is 31MB against a 96MB declared ceiling, for a
picture that fits in one. Regions are sub-rects of the one stage.

## Ceiling

`MAX_REGIONS` is 256, and the ceiling is not cost. Under the round-robin at
fill 1, one region is drawn per beat, so N never multiplies the clip or the
blit — the per-frame call count is one and one at N=1 and at N=256 alike.

What N buys is a smaller rect. What N costs is staleness: a full picture takes
`ceil(N / fill)` beats, and every un-presented region is that old.

## Grid

`regionGrid(count)` returns the factor pair closest to 2:1, and cols x rows
must equal the count exactly. A count with no useful pair becomes stripes,
which always fills. A grid that does not tile leaves a strip of screen
belonging to no region, which is never repainted and reads as a scar.

## Rect

CSS pixels, rounded outward. A boundary landing on a half pixel would leave a
seam one device pixel wide that neither neighbour claims. Overlapping by a
pixel is invisible; a pixel painted never is not.

## Fill

How many regions are repainted per beat. Capped at half the region count, and
half is not a taste: at fill = N the whole screen is repainted every beat and
partial refresh has been switched off by a control that still reads on.

Fill is the first control that makes the per-frame call count scale. One clip
regardless (subpaths union), but one blit per region.

## Orders

`+1` walks the grid and covers it in exactly `beatsPerPicture` beats. `NOISE`
picks at random and checks nothing: cheapest per beat, coverage expected in
N x H(N) beats rather than promised, and unbounded in any single run.

ON DEMAND — a region presenting because something in it moved — is not here.
A knob naming a mode the engine cannot enter is a lie the Manual then
documents.

## Indices

The set is fixed for the beat. Under NOISE a random answer recomputed by each
caller is a different answer for each caller: the painter would clip one set,
the blit would copy another, and the ledger would record a third.

## The ledger

`_last[]` holds the beat each region was last drawn on, and `ageOf(i)` reads
it. Under `+1` the age is derivable — every region is `beatsPerPicture` beats
old. Under NOISE it is not derivable at all, and the trail decay needs it.

Deriving what is only true for one policy is how the sub-division knob silently
promoted a x2 to a x8 in 1.013.

## Head turn

The accumulator's buffer may only rotate once per PICTURE. Counted in beats,
not in cycle completion, because NOISE never completes a cycle and the buffer
would never turn at all.
