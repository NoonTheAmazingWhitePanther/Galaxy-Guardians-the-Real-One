// → wiki/lw_stop.md#file
// @role: HARDCORE UNIVERSITY — stop. Lazy-loaded content, never on the boot path

/* → wiki/lw_stop.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_ops.js — no doc exists for this verb. Confirmed live that hello and
 * sweep both reset this._stopped at their own start before writing about it.
 */
export const STOP_DIVE =
`HARDCORE — why this verb exists the way it does

A cooperative flag, not an interrupt. \`stop\` sets one boolean and says
so — "stopping after the current command" — and every long-running list
checks that flag between commands, never in the middle of one. A
command already in flight always finishes; nothing about \`stop\` can
abort a measurement partway through and leave the engine in whatever
half-changed state that measurement had reached.

That's a deliberate tradeoff, not a limitation nobody noticed. An
in-flight physics sweep or a hello reset has already changed real
state — a knob mid-write, an archive half-verified — and yanking it
without letting it reach its own natural stopping point could leave
that state worse than either running to completion or never starting
at all. Finishing the current step and stopping before the next one is
the version of "stop" that can't corrupt anything on the way out.

The flag gets reset to false at the START of every long-running
command that checks it, not just once at boot — \`hello\` and \`sweep\`
both do this explicitly. Without that, a stop pressed during one run
could silently carry over and immediately cancel the very next
unrelated command someone tries to start.`;
