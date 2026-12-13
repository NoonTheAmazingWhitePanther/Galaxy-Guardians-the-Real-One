// → wiki/lw_knobs.md#file
// @role: HARDCORE UNIVERSITY — knobs. Lazy-loaded content, never on the boot path

/* → wiki/lw_knobs.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_gui.js — no doc exists for this verb. The filter-matches-description
 * behaviour was verified live before writing.
 */
export const KNOBS_DIVE =
`HARDCORE — why this verb exists the way it does

The filter searches key, display name, AND description together, not
just the key — because the word someone remembers about a knob is
rarely its exact identifier. Searching "blur" finds every knob whose
description mentions blur even if none of their keys contain that
word, which is the actual way a person tries to find a setting they
half-remember.

A description line only prints when a filter is active. Unfiltered,
the full catalog is already long enough that adding a paragraph under
every single row would turn a list into something unreadable; filtered
down to a handful of matches, the extra context is worth the space
because there's little enough of it left to read.

Every row states MANUAL or auto plainly, the same distinction \`knob\`
makes for one key at a time — a catalog that only showed values without
saying which ones a hand had touched would make it impossible to
answer "what have I actually changed" without checking every knob
individually against its own history.`;
