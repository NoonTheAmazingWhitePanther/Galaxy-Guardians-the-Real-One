// → wiki/lw_reset.md#file
// @role: HARDCORE UNIVERSITY — reset. Lazy-loaded content, never on the boot path

/* → wiki/lw_reset.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_world.js — no doc exists for this verb, and ai_world.md's own header
 * does not cover it either. Kept deliberately short: one line calling an
 * optional door, nothing more behind it.
 */
export const RESET_DIVE =
`HARDCORE — why this verb exists the way it does

Short, because there's genuinely one thing here: call
\`window.Sim.reset\`, if it exists, and say whether that succeeded. The
door is read optionally rather than assumed — a missing reset function
reports as a real error naming what's missing, not a silent no-op that
would leave someone believing a reset happened when nothing did.

This is NOT \`hello\`'s reset. \`hello\` releases every manually-set knob
back to code defaults and archives what it released first; \`reset\`
only asks the simulation itself to restart — bodies, positions, the
world state \`spawn\` populates. A knob a hand set stays exactly where
that hand left it.`;
