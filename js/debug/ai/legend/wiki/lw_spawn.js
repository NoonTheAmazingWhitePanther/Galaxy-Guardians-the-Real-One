// → wiki/lw_spawn.md#file
// @role: HARDCORE UNIVERSITY — spawn. Lazy-loaded content, never on the boot path

/* → wiki/lw_spawn.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_world.js — no doc exists for this verb, and ai_world.md's own header
 * does not cover it either (see lw_index.js's correction note). The
 * before/after body-count comparison was verified live before writing.
 */
export const SPAWN_DIVE =
`HARDCORE — why this verb exists the way it does

\`spawn\` never trusts that asking for N bodies produced N bodies. It
reads the real body count before spawning, calls the door, reads the
real count again, and reports the ACTUAL difference — not the number
that was requested. If the simulation has a particle ceiling and the
request would exceed it, the shortfall is named explicitly: "spawned
40 of 200 — particle ceiling", rather than either silently spawning
fewer than asked or claiming success on a number that didn't happen.

The door itself — \`window.Sim.spawn\` — is read as an optional handle,
not assumed to exist, and a missing door gets a specific, actionable
message rather than a generic failure: expose one, or fall back to
\`js <expr>\` and call whatever spawning function actually exists under
a different name. \`spawn\` doesn't know or care what the underlying
simulation calls its own spawn function; it only knows the door it
expects, and says so plainly when that door isn't there.`;
