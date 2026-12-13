// → wiki/lw_intent.md#file
// @role: HARDCORE UNIVERSITY — intent. Lazy-loaded content, never on the boot path

/* → wiki/lw_intent.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_stamp.js and de_ai-plan.js (see lw_report.js) — no doc exists for this
 * verb. Plan.assume()'s effect and the warning that follows it were
 * verified live before writing.
 */
export const INTENT_DIVE =
`HARDCORE — why this verb exists the way it does

\`report\`'s Plan skips a step that would run against a fact it doesn't
have — \`curve\` needing bodies with none spawned gets skipped, not run.
That's correct almost always, and wrong exactly once: when the empty
state IS the experiment, and skipping it silently prevents someone from
ever measuring what zero bodies actually costs. \`intent empty\` is the
one declared way to say that on purpose.

Only one intent exists — \`empty\` — and the verb says so plainly rather
than pretending there's a menu of options. It declares that zero bodies
is deliberate, not an omission, and tells the plan to ASSUME the facts
it's missing rather than skip the steps that need them.

What it can't do is make the numbers that follow more trustworthy —
the opposite, really. Every reading taken after \`intent empty\` prints
a warning that it rests on an assumption, not a check, on purpose. The
verb overrides a skip; it does not, and should not, quietly upgrade an
assumption into something that reads like a verified fact.`;
