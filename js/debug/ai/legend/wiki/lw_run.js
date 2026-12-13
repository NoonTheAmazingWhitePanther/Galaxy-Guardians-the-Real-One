// → wiki/lw_run.md#file
// @role: HARDCORE UNIVERSITY — run. Lazy-loaded content, never on the boot path

/* → wiki/lw_run.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_ops.js — no doc exists for this verb. The _running/_iterate vs
 * _runList branch was verified live before writing.
 */
export const RUN_DIVE =
`HARDCORE — why this verb exists the way it does

\`run\` doesn't have its own execution engine — it hands a recipe's
script to whichever runner the console is already using. If a list is
already being iterated when \`run\` is called, the recipe's lines get
folded into that same iteration; if nothing is running yet, it starts
a fresh list run. Either way, a recipe's script is executed by the
exact same machinery a person's own pasted list of commands would go
through — there's no special "recipe mode" with different timing or
different error handling than typing the same lines by hand.

A recipe id that doesn't exist gets refused immediately, before
anything runs, and points back at \`recipes\` rather than failing
partway through or guessing at what was meant. A second measurement
can't start while one is already busy — \`run\` checks the same busy
flag every other measuring verb checks, so a recipe can't accidentally
get interleaved with something else already reading the frame.

There's no partial credit reported. The verb says the recipe started,
then says it's done — everything in between is whatever the recipe's
own script lines print as they execute, which is exactly what a person
would see running those same lines themselves.`;
