// → wiki/lw_flow.md#file
// @role: HARDCORE UNIVERSITY — flow. Lazy-loaded content, never on the boot path

/* → wiki/lw_flow.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Re-authored from
 * ai_flow.md, verified against current source before writing — FlowModel is
 * still imported from ../flow/fl_model.js and .snapshot() is still the call.
 */
export const FLOW_DIVE =
`HARDCORE — why this verb exists the way it does

\`tree\` already ranks steps by average cost, and that's a genuinely
useful reading — but it answers "what is biggest", and the question
that actually matters when a frame misses its window is "why didn't it
finish". Those need different data. The second one needs the ROUTE: the
order the frame takes, what it skipped, and how the pieces add up
against the budget — not just which piece is heaviest in isolation.

\`flow\` reads the exact same snapshot the Flow page draws — one
producer, ru_08. If the console's number and the page's picture could
ever disagree, there'd be no way to tell which one was lying, and the
whole value of having a page is that its story can be checked against
the Piano.

The list prints in FRAME ORDER, not sorted by cost. Sorted by size
tells you where the milliseconds are; in sequence tells you WHERE IN
THE FRAME they land, and those two views point at different fixes.
Per-call cost and per-frame cost are shown separately because they
genuinely diverge: a step at 1.9ms that runs four times a frame costs
7.6ms total, which would rank fourth under a per-call reading and
second under the reading that actually matters for whether the frame
fits.

A step the frame SKIPPED is reported as absent, never as a silent
0.00 — the same distinction the painter draws, carried into text,
because text is what ends up pasted into a bug report and a report
that can't tell "ran and cost nothing" from "never ran" is lying by
omission.

\`flow why\` states the arithmetic and then stops at three sections,
never a fourth: a verdict that arrives with six suggestions hasn't
actually decided anything. It says what would need to come off the
named box for the frame to FIT — not to be fast, to fit — and when
the largest single box isn't enough on its own, it says that too,
rather than pretending one box is the whole story. It refuses to name
anything when the frame already fits, because a diagnosis handed out
when nothing is wrong is how a person starts fixing things that
weren't broken.

\`flow ask\` is the honest edge of what arithmetic can do. Every number
here comes from measurements the app actually took, and arithmetic
runs out exactly where a real fix begins — nothing in this file knows
WHY a given step costs what it costs, only that it does. Rather than
guess, which in this exact spot would be indistinguishable from a
reading, it builds a paste block naming the device, the window, the
full route, and the instrument that produced it — so a person with
real knowledge of the code has everything needed to look, instead of
being handed someone's guess dressed as an answer.

What this can't tell you yet: it has never run on the POCO. The claim
that would prove it real is that the box this verb names is the same
box the FPS Piano tops — two witnesses agreeing, or neither is
quotable.`;
