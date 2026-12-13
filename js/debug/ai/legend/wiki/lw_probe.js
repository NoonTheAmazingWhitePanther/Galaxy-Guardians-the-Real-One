// → wiki/lw_probe.md#file
// @role: HARDCORE UNIVERSITY — probe. Lazy-loaded content, never on the boot path

/* → wiki/lw_probe.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_stats.js and ai_gui.js's _autoBox — no doc exists for this verb. The
 * device-scaled timeout formula was verified live before writing.
 */
export const PROBE_DIVE =
`HARDCORE — why this verb exists the way it does

The simplest of the measuring verbs — hold for a frame count, read
MsProbe, report the top few labels by cost — and its one real piece of
design is the safety timeout, which is NOT a fixed number. It's derived
from the device's own last-known frame period, multiplied by 1.5 and
by however many frames were asked for, clamped to a sane range. A slow
device gets a longer timeout automatically; a fast one gets a shorter
one. A fixed timeout tuned on one device would either abandon a slow
device's honest, still-in-progress measurement too early, or make a
fast device wait far longer than it ever needed to.

\`probe\` resets MsProbe before it starts, not after — a hold that began
by reading whatever was already accumulated from before this specific
run would mix an unrelated period into what's about to be reported as
this measurement's own numbers.

An explicit timeout, given as a second argument, always overrides the
automatic one — the device-scaled default is a sensible guess, not a
rule, and a person who knows better about their own situation can say
so directly.`;
