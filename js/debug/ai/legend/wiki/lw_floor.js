// → wiki/lw_floor.md#file
// @role: HARDCORE UNIVERSITY — floor. Lazy-loaded content, never on the boot path

/* → wiki/lw_floor.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * cv_floor.js — no doc exists for this verb. Already known as the exact
 * preflight instrument curve calls before every run; the standard deviation
 * math and the COLD/WARM/HOT thresholds were verified live before writing.
 */
export const FLOOR_DIVE =
`HARDCORE — why this verb exists the way it does

This is the question every other measurement verb quietly asks before
it starts: is this device fit to measure right now? \`floor\` samples
the live settings — no knob touched, nothing changed — several times
and reports the standard deviation across those repeats as the noise
floor: the smallest difference this device, in its current state,
could possibly tell apart from nothing.

Three verdicts, not a single reassuring green light. COLD, at or under
one millisecond of spread, means the device is fit for fine work. WARM
means only effects bigger than twice that spread are actually
readable — a real number, not a vague "be careful". HOT means rest the
device before measuring at all, because a rested device on this
project reaches roughly a third of a millisecond, and measuring
through a hot floor wastes the whole run on numbers too coarse to mean
anything.

This is the exact instrument \`curve\` runs before spending its own
measurement time — a curve whose preflight floor can't resolve the gap
being asked about aborts immediately rather than producing rounds of
data too noisy to fit. \`floor\` is that same check, available on its
own, for anyone who wants to know the device's current state before
deciding whether to run anything heavier at all.`;
