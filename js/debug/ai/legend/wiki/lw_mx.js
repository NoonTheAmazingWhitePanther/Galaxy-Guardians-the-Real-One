// → wiki/lw_mx.md#file
// @role: HARDCORE UNIVERSITY — mx. Lazy-loaded content, never on the boot path

/* → wiki/lw_mx.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_measure.js — no doc exists for this verb. The cap-write path was
 * verified live: `mx cap <n>` calls Pages.setCap, the same call the PAGE
 * slider makes, before this was written.
 */
export const MX_DIVE =
`HARDCORE — why this verb exists the way it does

\`mx\` is the index of every finished measurement run — title, subtitle,
a short description, a timestamp, and whether it came in better or
worse than the last run of the same template. Index only: the actual
bodies of those runs live in pages, never in this list and never in
the transcript, because a transcript that accumulates full page bodies
is a transcript that grows without bound for as long as the session
runs.

\`mx cap\` reads or moves the page-size ceiling, and it's the exact same
knob the PAGE slider in the UI moves — not a second number that happens
to agree on the day it's written. Setting the cap by writing storage
directly from here would make this verb a second writer of one value,
and the slider would end up showing a number the pages weren't actually
cut at. Moving the cap here applies to the NEXT run; pages already cut
keep the ceiling they were cut with and print it, so an old page never
silently gets reinterpreted under a cap it was never measured against.

\`mx prune\` and \`mx drop\` manage the index size directly — prune keeps
the most recent N runs, drop removes one by its run id. Both operate on
the index only, which is the whole reason the index and the bodies were
split apart in the first place: trimming what's kept doesn't require
touching or re-paginating anything that was already written.`;
