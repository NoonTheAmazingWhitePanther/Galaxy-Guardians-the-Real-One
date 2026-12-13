# re_cull

## File

A body's conservative screen box against the regions being repainted this beat.
It removes per-body WORK whose pixels the clip was already discarding.

## Why

The clip stops the rasterizer, not the loop. With partial refresh on, every
body was still visited, still hull-built, still asked to draw, and the canvas
threw the result away outside the region.

Pixel-identical by construction, which is why it is safe: it removes work whose
output was already being discarded, and it never changes which region is
presented.

## Extent

`RADIUS_SPAN` is 2, and the number is not invented. `re_dot-atlas` bakes at
`span = radius x 4` centred on the body, so the sprite reaches exactly two
radii. The aura is smaller — 1.6, or 1.76 on the gradient fallback — so the
sprite governs.

This is a STATED ASSUMPTION and not a proof. A body deformed past two radii is
already truncated by its own bake, so the engine has assumed this bound since
billboards existed. On the drawNormal path it is an assumption.

## Margin

`SCREEN_MARGIN_PX` is 40 and deliberately generous. It covers the burn stroke's
shadowBlur (up to 15 + 20), the particle radius, and the ash and sparkle
overlays — none of which scale with camera zoom, because a blur is applied in
output space and not through the transform.

The asymmetry is the design. A body included that touches nothing costs one
wasted visit the clip eats. A body excluded that would have touched one pixel
leaves a hole nothing repaints, and under a 64-region grid that hole is on
screen for a second.

## Hit

Touching counts. A box sharing only an edge with a region is kept: a half pixel
of antialiasing lands on that edge, and `re_partial.rect` already overlaps
neighbours by a pixel for the same reason.

## shouldDraw

A null list is not a small one. With partial refresh off the answer is yes
without any arithmetic at all — not yes via a full-screen rect that happens to
match.

Any region is enough. A body straddling two of the beat's rects is drawn once,
not once per rect; the union clip already decides which of its pixels survive.

## What it does not prove

The counters say how many visits were skipped. What a skipped visit SAVES is a
hull build and a particle walk, and neither has been timed on the device.
