// → wiki/lw_pixels.md#file
// @role: HARDCORE UNIVERSITY — pixels. Lazy-loaded content, never on the boot path

/* → wiki/lw_pixels.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_world.js — no doc exists for this verb, and ai_world.md's own header
 * does not cover it either. All four legs (drawImage, batched present,
 * per-sprite present, CPU-only) were read in full before writing.
 */
export const PIXELS_DIVE =
`HARDCORE — why this verb exists the way it does

A live microbenchmark, run on demand rather than measured once and
hardcoded — because which sprite path is fastest depends on the real
device it's asked on, and a number baked in at write time would be a
claim about whichever machine happened to write it, not about the one
running it.

Every timed leg warms up twice before the real measurement, unmeasured
— the first calls to a hot path can be slower purely from the runtime
still optimizing it, and counting those in would blame the technique
for a cost that's really just startup noise. Sprite positions are
generated from a FIXED seed, not \`Math.random()\`, so two runs of this
benchmark lay out the identical scene and are actually comparable to
each other — a benchmark whose own workload changes between runs can't
tell you whether a number moved because the code changed or because
the dice landed differently.

Four legs, not two, and that's the real design: native \`drawImage\`,
a custom pixel-buffer path presented once per frame, the same path
presented after every single sprite, and a CPU-only leg with
presentation stripped out entirely. The fourth leg is what turns
"which path wins" into "WHERE the cost actually is" — isolating the
stamping work itself from the cost of getting it onto the canvas,
which are two different bottlenecks with two different fixes.`;
