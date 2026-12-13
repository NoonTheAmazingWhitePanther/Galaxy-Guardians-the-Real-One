// → wiki/lw_learn.md#file
// @role: HARDCORE UNIVERSITY — learn. Lazy-loaded content, never on the boot path

/* → wiki/lw_learn.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). ai_learn.md's own
 * doc is a 7-line stub — thinner than the file it describes. Read directly
 * from source instead. The voice-vs-command-line separation and the shared
 * gen-wiki.mjs read were verified live before writing.
 */
export const LEARN_DIVE =
`HARDCORE — why this verb exists the way it does

This is the OLDER sibling of Legend, and it arrived at the same law
independently. \`learn\` reads \`VERBS\` and \`AI_EXAMPLES\` directly — the
exact two sources Legend's Fast and Normal tiers derive from — so a
tutorial and a reference page built at different points in this
project's life still can't disagree about what a command does. One
producer, found twice, because it's the only honest way to build
either of them.

VOICE changes who is explaining, never what is typed — and the file
states that as the actual design constraint, not a feature note: the
runnable command line is byte-identical across every voice, because if
it weren't, one voice would be teaching something that doesn't run.
The chosen voice persists under its own address and survives a
close/reopen.

The index NAMES its own gaps rather than hiding them. A verb with no
worked example is printed as "NO EXAMPLE," in the same list as every
documented one, and the count of undocumented verbs is stated in the
summary line — an index that only listed what exists would report a
complete tutorial regardless of how little of it actually is one.

\`learn all\` and the on-disk wiki document are generated from the same
two files by design — \`gen-wiki.mjs\` reads exactly what this command
reads, so the tutorial inside the app and the document that ships
beside it are one producer across a file boundary, not two documents
that happen to agree on the day they're built.`;
