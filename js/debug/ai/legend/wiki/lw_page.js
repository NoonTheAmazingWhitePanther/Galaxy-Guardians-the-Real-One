// → wiki/lw_page.md#file
// @role: HARDCORE UNIVERSITY — page. Lazy-loaded content, never on the boot path

/* → wiki/lw_page.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_measure.js — no doc exists for this verb. Confirmed live that this is
 * the reader half of the index mx.js owns before writing about the split.
 */
export const PAGE_DIVE =
`HARDCORE — why this verb exists the way it does

\`mx\` and \`page\` are one system split across two verbs on purpose —
\`mx\` is the index, \`page\` is the reader. A run's title, timestamp and
verdict live in the index and print instantly; the full body of a run
only gets paginated and read when \`page\` is actually asked for it by
id. Nothing about listing every past run costs the price of holding
every run's full text at once.

\`page\` takes an explicit run id, never "the last one" or "the current
one" — the id has to come from \`mx\` first. That's not friction for its
own sake; it's what makes the two verbs one honest system instead of
two independent guesses about which run someone means. A page request
with no matching run, or a page number past what that run has, is
refused by name rather than returning something else that happened to
be nearby.`;
