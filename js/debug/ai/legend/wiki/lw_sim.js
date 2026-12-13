// → wiki/lw_sim.md#file
// @role: HARDCORE UNIVERSITY — sim. Lazy-loaded content, never on the boot path

/* → wiki/lw_sim.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_world.js — no doc exists for this verb, and ai_world.md's own header
 * does not cover it either. The scalar-only filter was verified live before
 * writing.
 */
export const SIM_DIVE =
`HARDCORE — why this verb exists the way it does

A raw dump of \`window.Sim\`, filtered to keep only scalars — every
property that isn't a function and isn't itself an object. That
filter is the whole design: \`Sim\` carries plenty of nested state and
plenty of methods, and printing those inline would either show
\`[object Object]\`, which says nothing, or a function body, which says
even less. What's actually useful to see at a glance is the flat
numbers and strings — buffer size, render scale, body count, whatever
else lives directly on the object — sorted alphabetically so the same
property is always in the same place run to run.

This is the plainest possible instrument in the whole console: no
timeout, no busy flag, no measurement window. It reads whatever is
already sitting on \`window.Sim\` at the instant it's called and prints
it. Anything that needs a HELD reading, over time, is a different
verb's job.`;
