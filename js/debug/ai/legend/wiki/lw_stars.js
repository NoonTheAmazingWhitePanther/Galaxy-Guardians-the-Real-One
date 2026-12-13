// → wiki/lw_stars.md#file
// @role: HARDCORE UNIVERSITY — stars. Lazy-loaded content, never on the boot path

/* → wiki/lw_stars.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_world.js — no doc exists for this verb, and ai_world.md's own header
 * does not cover it either. The clamped-against-cap report was verified
 * live before writing.
 */
export const STARS_DIVE =
`HARDCORE — why this verb exists the way it does

The star atlas is baked once, and the bake declares a memory cap
before it starts. \`stars\` reports what actually happened against that
cap — the granted frame count and scale, the real size in megabytes,
and, critically, whether the request got CLAMPED because it would have
exceeded the ceiling.

That YES/no on clamping is the one line worth reading closely. A
clamped bake didn't fail — it produced fewer frames or a smaller scale
than what was originally asked for, silently, to stay inside its
budget. Nothing about a clamped atlas throws or looks broken on
screen; it just has less visual variety than intended, and the only
way to know that happened at all is to ask this verb.

This is one instance of a pattern repeated across several baked
systems in this engine — a nova atlas, a graph bake, a body-glow
bake — each with its own declared cap and its own report of whether it
got clamped against it. \`stars\` is the specific reader for this one
bake; the shape of the question is the same everywhere a limited
memory budget meets a request that might exceed it.`;
