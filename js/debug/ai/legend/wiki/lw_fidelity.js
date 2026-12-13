// → wiki/lw_fidelity.md#file
// @role: HARDCORE UNIVERSITY — fidelity. Lazy-loaded content, never on the boot path

/* → wiki/lw_fidelity.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * fi_anim.js — no doc exists for this verb. The three-verdict shape and the
 * "probe first, re-run" guidance were verified live before writing.
 */
export const FIDELITY_DIVE =
`HARDCORE — why this verb exists the way it does

Three verdicts, not two: PASS, FAIL, and UNKNOWN. Most self-tests only
have the first two, and treat "I can't tell" as if it were a kind of
failure. This one keeps them separate on purpose — a queue that's never
run and one that's actively broken are different findings needing
different next steps, and collapsing them into one red result would
send someone chasing a bug that might just be an empty measurement
window.

Every UNKNOWN says exactly what to do about it, not just that the
answer isn't known yet. "No samples for anim.tick — either no probe
ran, or msProbeOn is 0. Run \`probe 180\`, then re-run" is a verdict AND
an instruction, so an inconclusive check doesn't leave someone
wondering what would make it conclusive.

The core claim is a ratio, and the checks are written to survive real
timing noise: advances tracked against expected ticks-times-entries,
at 90% or better counted a pass, because expecting exactly 100% would
fail the test on ordinary jitter that isn't actually a bug. A queue
that's populated but shows zero advances despite ticks having run is
treated as a distinct, more specific failure than a queue that just
hasn't been touched yet — the first is broken, the second is merely
untested, and the report doesn't blur them together into one generic
red line.`;
