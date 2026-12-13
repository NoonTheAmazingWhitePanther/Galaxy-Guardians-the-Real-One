// → wiki/lw_power.md#file
// @role: HARDCORE UNIVERSITY — power. Lazy-loaded content, never on the boot path

/* → wiki/lw_power.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_power.js — no doc exists for this verb. The anchor/T0 mechanism and the
 * whole-percent getBattery() limitation were verified live before writing.
 */
export const POWER_DIVE =
`HARDCORE — why this verb exists the way it does

Battery is not something a single sample can measure — it's a
DIFFERENCE between two moments, and that's the whole reason this is a
verb a person calls twice rather than a line \`sim\` prints once.
\`getBattery()\` reports whole percentage points, so a short window very
often reads the exact same number at both ends and would report the
device as costing nothing to run, which is never actually true — it
just means the window was too short for a whole point to drain.

The first call sets an anchor: T0, the battery level and charging state
at that instant, held in memory. The second call is the one that
actually carries a rate — the difference in level over the difference
in time since the anchor was set. Nothing is computed or claimed until
there are two real readings to compare.

Nothing here pretends getBattery() is universal, because it isn't.
Firefox and Safari removed it outright; Chrome requires a secure
context. When it's unavailable the verb still reports everything else
it can — cores, memory, screen, pulse rate, render scale, body count —
and says plainly that only the power line is missing and why. The rest
of the run stays valid; one measurement being unavailable in one
browser doesn't invalidate everything else that was actually read.`;
