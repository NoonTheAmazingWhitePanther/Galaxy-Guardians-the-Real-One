// → wiki/lw_report.md#file
// @role: HARDCORE UNIVERSITY — report. Lazy-loaded content, never on the boot path

/* → wiki/lw_report.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). cmd_report is a
 * one-line delegate to Plan.report() in de_ai-plan.js — a completely
 * separate, previously-unseen system this session discovered while grounding
 * this entry. The SPEC table and the skip-not-corrupt logic were verified
 * live before writing.
 */
export const REPORT_DIVE =
`HARDCORE — why this verb exists the way it does

Every measuring verb declares, in one place, what it NEEDS to mean
anything and what it GIVES once it's run — spawn gives bodies, warm
needs bodies and gives gravity, curve needs both. \`report\` shows the
state of that plan: which steps answered, which were skipped, which
failed, and why.

The header line names the whole reason this exists: a skipped step
does not corrupt a run; a step that runs anyway does. If \`curve\` is
queued before anything has spawned bodies, running it anyway wouldn't
throw — it would produce a number, confidently, about a population of
zero. Skipping it and saying so is the honest outcome; running it
regardless is the dangerous one that looks like success.

Some steps are marked DIAGNOSTIC — \`rest\` and \`floor\` both are. A
diagnostic step doesn't consume what it needs the way a normal step
does; it's there to answer "is the device fit to measure right now" and
that answer stays true regardless of how many other steps run after it,
unlike \`spawn\`'s bodies, which a later \`reset\` can take away again.

\`rates\` is declared STATE, not NUMBER, even though it produces numbers
— because it also drives a real knob for the length of its run and
needs settling time afterward. Anything measured immediately after it
in a queue is being measured on a knob \`rates\` touched, even though
\`rates\` itself restores that knob when it finishes.`;
