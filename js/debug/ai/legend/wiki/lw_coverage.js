// → wiki/lw_coverage.md#file
// @role: HARDCORE UNIVERSITY — coverage. Lazy-loaded content, never on the boot path

/* → wiki/lw_coverage.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_tree.js — no doc exists for this verb. The self = mean - kids
 * attribution and the VsyncProbe percentage-of-frame comparison were
 * verified live before writing.
 */
export const COVERAGE_DIVE =
`HARDCORE — why this verb exists the way it does

\`tree\` ranks labels flat, as if every measurement were independent of
every other. Most aren't — a parent function's time includes whatever
its children spent inside it. \`coverage\` walks the real parent/child
tree and, for every node with children, reports SELF: its own mean
minus the sum of what its children accounted for. What's left over is
work the parent does that no child measurement captures — the part a
flat ranking would silently fold into the parent's total and never let
you separate out.

Two different averages sit side by side deliberately: avg is the
window mean, the same number \`tree\`'s ranking uses; mean is the
LIFETIME average, the number this file's own subtraction runs against.
They can legitimately differ — a window is a recent slice, lifetime is
everything ever recorded — and showing both prevents someone reading
"self" as if it were computed against the number they're used to
seeing elsewhere.

Where VsyncProbe is available, coverage reports what fraction of the
real frame period MsProbe's own instrumented code actually accounts
for. That fraction is never expected to reach 100% — layout, paint,
compositing and everything else the browser does outside JS are real
frame time no JS-side probe can see. The number exists to say
explicitly how much of the frame is visible to this instrument, not to
imply the rest is unaccounted for as a fault.`;
