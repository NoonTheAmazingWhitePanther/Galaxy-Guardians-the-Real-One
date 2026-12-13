// → wiki/lw_grow.md#file
// @role: HARDCORE UNIVERSITY — grow. Lazy-loaded content, never on the boot path

/* → wiki/lw_grow.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). ai_grow.md's own doc
 * is a 7-line stub warning that every number in the doc is desk arithmetic
 * and this has never run on the POCO. Read directly from source instead —
 * the shared-archive reuse and the reset-verification refusal were verified
 * live before writing.
 */
export const GROW_DIVE =
`HARDCORE — why this verb exists the way it does

\`grow\` reuses \`hello\`'s archive, not a second one of its own, and the
file names the reason directly: there is one archiver in this project
and one storage key it writes to. A second archiver here would be a
second producer of the same fact, and \`hello restore\` would then need
to somehow know which archive to bring back. One archive means a
search's own damage to your tuning is included automatically in
whatever \`hello restore\` already promises to undo.

It refuses to start on an incomplete reset, and says exactly why: "a
search that starts from someone else's tuning reports that tuning as a
discovery, and nothing about the output would look wrong." That's the
real danger being guarded against — not a crash, a result that's
completely plausible and completely attributes someone else's prior
hand-tuning to the search that happened to run on top of it. Every
knob still MANUAL after the reset is listed by name, value and origin,
so the refusal is specific enough to act on rather than a bare "reset
failed."

The refresh ceiling gets frozen for the run, the same reasoning \`hello\`
and \`prime\` both use: a ceiling that can move mid-search makes the
result partly about the detector rather than about the world being
searched. \`stop\` is checked cooperatively between search steps, never
mid-step, the same contract every other long-running verb in this
console keeps.

What this can't tell you yet, in the doc's own words: it has never run
on the POCO. Every number a desk run of this file has ever produced is
arithmetic, not a device reading, and the doc says so rather than
letting a plausible number pass as one.`;
