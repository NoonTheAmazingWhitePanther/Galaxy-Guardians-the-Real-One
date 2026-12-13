// → wiki/lw_recipes.md#file
// @role: HARDCORE UNIVERSITY — recipes. Lazy-loaded content, never on the boot path

/* → wiki/lw_recipes.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_ops.js — no doc exists for this verb. cmd_recipes' RECIPE lookup and
 * script-line rendering were verified live before writing.
 */
export const RECIPES_DIVE =
`HARDCORE — why this verb exists the way it does

A recipe is a named sequence of exactly the same lines a person could
type by hand, one after another — nothing about a recipe runs through a
different path than typing its script manually would. \`recipes\` prints
the whole book, or one entry, showing the actual script lines it will
run, not a summary of what it does. What you read is what runs, because
the console genuinely is the recipe language — there's no separate
internal representation a recipe compiles to that could ever drift
from what gets shown here.

Asking for one recipe by id shows that one recipe's script in full, not
a truncated preview — because the whole reason to look before running
is to actually know what's about to happen, and a preview that leaves
out lines defeats the purpose of looking.

Nothing about the format assumes a recipe is short. Some scripts are a
handful of lines; the point isn't brevity, it's that the exact sequence
is inspectable before committing to it, whether that sequence is three
lines or thirty.`;
