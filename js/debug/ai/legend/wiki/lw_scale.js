// → wiki/lw_scale.md#file
// @role: HARDCORE UNIVERSITY — scale. Lazy-loaded content, never on the boot path

/* → wiki/lw_scale.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_world.js — no doc exists for this verb, and ai_world.md's own header
 * does not cover it either. The Scale model's real conversions were
 * verified live before writing.
 */
export const SCALE_DIVE =
`HARDCORE — why this verb exists the way it does

Every body in this simulation exists at a screen-pixel position, and
none of that position means anything physical on its own — a pixel
isn't a kilometre, and a frame isn't a day. \`scale\` is the translator:
given a pixel distance, it reports what that distance actually IS in
real units — kilometres, astronomical units, the local gravity at that
distance, the orbital speed and period a body would actually have
there. Without this, "the sun is 400px away" is a screen fact with no
physical content behind it.

With no argument, it reports the model's own summary instead of one
point conversion — the scale as a whole, not just one distance sampled
from it. That's the difference between asking "what does this one
number mean" and "what IS the mapping this engine is using right now",
and both are legitimate questions with different answers.

The physics behind the numbers is real orbital mechanics, not a
cosmetic label — gravity, orbital velocity and orbital period are all
computed from the same distance through the same physical relationships
a real orbit obeys, which is what makes the reported period in days
and years an actual claim about the physics, not decoration on a pixel
count.`;
