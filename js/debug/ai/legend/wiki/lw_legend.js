// → wiki/lw_legend.md#file
// @role: HARDCORE UNIVERSITY — legend. Lazy-loaded content, never on the boot path

/* → wiki/lw_legend.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Condensed and
 * re-authored from lg_page.md and lg_view.md — the page explaining itself.
 */
export const LEGEND_DIVE =
`HARDCORE — why this page exists the way it does

Every word on every other tier of this page is derived, never
hand-written. The tempting build writes a paragraph of prose per verb;
that's a second description of what a verb does, alongside the one the
console already carries \u2014 and two descriptions of one fact agree on the
day they're written and disagree the first time either is edited
without the other. So Fast and Normal read straight off the same table
\`cmd_help\` prints from. Add a verb there and it appears here next time
this page opens. Nothing to remember, nothing to keep in sync \u2014 that
was the actual request this page was built to satisfy, and building it
as a derivation was the only way to make it true by construction rather
than by discipline.

You're reading the one tier that breaks that rule, on purpose. Hardcore
content like this page is hand-written, because a derivation can't
produce reasoning that doesn't exist anywhere yet \u2014 it can only surface
reasoning that does. So it's loaded differently: this file, and every
file like it, is fetched only the first time you switch to HARDCORE.
Stay on Fast or Normal and none of this is ever read, ever costs a
token, ever ships to a device that opens this page and closes it again.

The three tiers aren't three versions of the same sentence getting
longer. Fast is what you'd want mid-task, glanced at. Normal is what
help already says. Hardcore is why it's built that way at all \u2014 which
is a different kind of content, not just more of the same kind.

One real bug from building this page: the level toggle's "on" state
referenced a CSS color token that didn't exist. The fallback would have
silently rendered "selected" and "not selected" identically \u2014 the
toggle would have worked and shown nothing, and nothing would have
thrown to say so. Found by reading the real token list instead of
trusting the fallback to cover the gap.`;
