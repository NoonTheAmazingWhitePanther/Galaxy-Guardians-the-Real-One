// → wiki/lw_panels.md#file
// @role: HARDCORE UNIVERSITY — panels. Lazy-loaded content, never on the boot path

/* → wiki/lw_panels.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_gui.js — no doc exists for this verb. The tile-grid math and overflow
 * detection were verified live before writing.
 */
export const PANELS_DIVE =
`HARDCORE — why this verb exists the way it does

\`panels tile\` doesn't tile every panel at its own individual size — it
finds the largest width and height across every visible panel and lays
out a uniform grid at that common size, column count computed from
however many of those cells actually fit the viewport's width. A grid
of mismatched cell sizes would either overlap or leave gaps; a grid
built from the largest cell guarantees nothing collides, at the cost
of smaller panels sitting in more space than they strictly need.

Overflow is checked and reported, not silently allowed. If the grid's
row count runs past the bottom of the viewport, the report says so by
name and suggests the actual fix — \`panels scale 0.5\` — rather than
leaving a person to notice panels are cut off and guess what to do
about it.

\`panels scale\` and \`panels reset\` operate on content scale, not
position, and are deliberately separate from \`tile\`: shrinking every
panel's content is a different decision from rearranging where they
sit, and a person might want either without the other — a smaller
panel doesn't need retiling if it already fits, and a retile doesn't
require shrinking anything if the viewport already has room.`;
