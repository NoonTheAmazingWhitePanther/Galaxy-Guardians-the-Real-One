// → wiki/lw_tree.md#file
// @role: HARDCORE UNIVERSITY — tree. Lazy-loaded content, never on the boot path

/* → wiki/lw_tree.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_tree.js — no doc exists for this verb. The sort-by-average and the
 * MsProbe.allAsMap() source were verified live before writing.
 */
export const TREE_DIVE =
`HARDCORE — why this verb exists the way it does

A leaderboard, sorted by average cost, top N first. It answers exactly
one question — what's biggest — and answers it well: every label
MsProbe has ever measured, ranked by its own average, no hierarchy, no
frame order, just size.

That's also its limit, and \`flow\` exists specifically because of it —
a leaderboard can't say WHY a frame missed its window, only what the
heaviest individual thing was, which are frequently different
questions with different fixes. \`tree\`'s job stops at "what's biggest"
on purpose; it isn't trying to also be the frame-order tool.

The count is capped at 60 and defaults to 12, small enough to read in
one glance on a phone. A leaderboard nobody can see the top of at once
isn't really a leaderboard, just a longer list to scroll through.`;
