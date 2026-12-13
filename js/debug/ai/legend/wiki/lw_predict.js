// → wiki/lw_predict.md#file
// @role: HARDCORE UNIVERSITY — predict. Lazy-loaded content, never on the boot path

/* → wiki/lw_predict.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_world.js and co_event-schedule.js — no doc exists for this verb. The
 * commit-bar threshold and the "removes no check today" honesty note were
 * verified live before writing.
 */
export const PREDICT_DIVE =
`HARDCORE — why this verb exists the way it does

\`predict\` reads a scheduler for events the engine expects to happen —
collisions, encounters, whatever a "pair" event represents — before
they actually do, each carrying a probability and a tick count until
it's due. Every live prediction is reported with how many ticks and
milliseconds away it is, its own probability, and which confidence
tier that probability falls into against a declared commit bar: below
the bar, a prediction is tracked but not yet trusted enough to act on.

The file is honest about what it currently does, in its own words,
when nothing is scheduled: nothing offers predictions yet, corridor
invalidation is unbuilt and gated on a real device reading, and this
module removes no check today — it holds the record and the wake. That
is not a bug report or an apology. It is a system stating plainly that
it currently OBSERVES without yet ACTING, which is a real and useful
state for infrastructure to be in while whatever depends on it hasn't
been built yet.

Reading \`predict\` today mostly means confirming it's empty, correctly —
and that emptiness is itself informative: nothing in the engine yet
schedules the kind of event this system is built to track.`;
