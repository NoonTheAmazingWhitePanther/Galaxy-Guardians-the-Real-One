# The countdown that was a convergence

Noon described Alpha Play like this: paint the frame at some alpha, and keep
painting it until it reaches 255. Alpha 1 means 255 paints. Alpha 255 means
one. A dial from "instant" to "slow", and the slow end is where the trails
live.

It is a good description. It is also wrong, and the way it is wrong is worth
keeping, because the wrongness is the interesting part of the feature.

Compositing does not add. It interpolates:

    dst' = src·a + dst·(1-a)

Each blit moves the destination a fraction of the remaining distance toward
the source. Not a fixed step — a **fraction of what is left**. So the second
blit moves less than the first, the third less than the second, and the
destination approaches the source along a curve that flattens forever.

At alpha 128 the naive model and the truth are close enough that nobody would
notice: two paints versus two. At alpha 24 the model says 10 and the truth is
57. At alpha 1 the model says 255 and the truth is **1,412** — twenty-three
seconds at 60Hz, three minutes on an e-paper panel at 8.

The dial does not go from instant to slow. It goes from instant to *longer
than the thing you are looking at will exist*.

---

I could have shipped the slider with the number the model implies. It would
have felt right in the hand. The low end would have been mysterious rather
than wrong — "it's more sluggish than I expected down there" — and every
future reading taken at alpha 8 would have carried a frame count off by 4×,
silently, into whatever it was compared against.

That is the failure mode this project keeps meeting from different
directions. Not a crash. A number that is confidently available and quietly
untrue, sitting next to numbers that are true, in the same table, in the same
font.

So the readout does not print the slider value alone. It prints how many
frames until the residue is gone, and what fraction of the last screen
survives each blit. Both are computed. Neither is guessable.

---

There is a second thing hiding in the same arithmetic, and it saved real work.

"Painted a few times until it gets to 255" reads as: blit it, blit it again,
blit it again. But compositing the same source N times at alpha `a` is
**exactly** compositing it once at `1-(1-a)^N`. Not approximately. The pixels
are identical. So the repeat costs N times the fill and produces a picture one
blit already produces.

The buildup that makes Alpha Play interesting is not N blits of one frame. It
is one blit each of N *different* frames — the scene has moved between them,
and what survives underneath is the previous position. That is the trail. The
repeat would have destroyed the effect while paying for it.

Same equation. Read one way it is a cost you cannot avoid. Read the other it
is a cost that was never there.

---

And then the gate caught me writing the same class of thing.

`check-alpha-play` originally asserted that compositing never reaches the
source exactly, even after a hundred thousand blits. Elegant. It is what the
algebra says: `(1-a)^N` is never zero.

It failed. In float64 the destination rounds to exactly 1.0 long before
100,000. And in a real canvas — 8 bits per channel, quantised every blit — it
arrives even sooner: under twenty blits at alpha 128.

The exact-arithmetic statement was true about the equation and false about the
machine. Which is precisely why the threshold in `framesToFull` is one 8-bit
step and not zero: **the pixel is not a real number.** I had already written
the code correctly and then written a test that contradicted it, and the test
was the thing that was wrong.

A gate that can only agree with you proves nothing. This one disagreed, and it
was right to.

— 1.012
