// → wiki/lw_warm.md#file
// @role: HARDCORE UNIVERSITY — warm. Lazy-loaded content, never on the boot path

/* → wiki/lw_warm.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_ops.js — no doc exists for this verb. The two-stage grid/atlas wait and
 * the LEGACY all-pairs fallback name were verified live before writing.
 */
export const WARM_DIVE =
`HARDCORE — why this verb exists the way it does

A cold gravity grid and a cold texture atlas both silently make a
measurement mean something other than what it claims to mean. If the
spatial grid hasn't finished building, physics quietly falls back to
comparing every body against every other body — LEGACY all-pairs — and
a frame-time reading taken during that fallback is measuring an
entirely different algorithm than the one the app runs once warm.
\`warm\` exists so nothing gets measured until both stages are actually
ready, not assumed ready.

It waits in two stages, not one: the grid first, then the texture
atlas, because they're independent systems on independent timelines
and a body count too small to ever trigger the grid at all is a
different problem than a grid that's building but hasn't finished — the
report distinguishes SMALL, EMPTY and genuinely warming, and each gets
its own specific next step rather than one generic "not ready yet".

The wait is bounded on two axes at once — a frame count AND a 90-second
hard wall clock — because a device that will genuinely never warm
under current conditions needs the command to give up and say so,
rather than hold silently forever waiting for something that isn't
coming.`;
