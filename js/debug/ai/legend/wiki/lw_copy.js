// → wiki/lw_copy.md#file
// @role: HARDCORE UNIVERSITY — copy. Lazy-loaded content, never on the boot path

/* → wiki/lw_copy.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_say.js — no doc exists for this verb. The context-dependent source
 * text and the clipboard fallback chain were verified live before writing.
 */
export const COPY_DIVE =
`HARDCORE — why this verb exists the way it does

What gets copied depends on what just happened, not on one fixed
source. If a list of commands just finished running, \`copy\` takes the
whole transcript of that run — every line, every result. Otherwise it
takes just the last report, or failing that, whatever the visible log
currently holds. The point isn't complexity for its own sake; it's
that "copy what I was just looking at" means something different after
a five-command queue than it does after one command, and a single
fixed source would be wrong for one of those two cases every time.

The clipboard write has a real fallback, not just a caught error. The
modern clipboard API needs a secure context and can simply be absent —
the exact situation \`caps\` exists to probe for. When it's not
available, \`copy\` builds a temporary offscreen textarea, selects its
content, and falls back to the older \`execCommand('copy')\` path before
giving up and telling a person to select the text by hand. Three tiers,
tried in order, only the last one actually admitting defeat.`;
