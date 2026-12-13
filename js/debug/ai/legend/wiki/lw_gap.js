// → wiki/lw_gap.md#file
// @role: HARDCORE UNIVERSITY — gap. Lazy-loaded content, never on the boot path

/* → wiki/lw_gap.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_ops.js, ai_say.js and ai_shell.js — no doc exists for this verb. Every
 * consumer of this._gap was traced before writing.
 */
export const GAP_DIVE =
`HARDCORE — why this verb exists the way it does

When a person pastes several commands at once, each one after the
first waits this many milliseconds before running. Zero means back to
back, as fast as the console can go; a nonzero gap gives each line's
own output room to actually be read before the next one starts
overwriting the transcript with more.

The setting is genuinely one value with three doors onto it, not three
separate settings that happen to agree. \`gap <ms>\` sets it from the
console. A slider in the shell sets the identical stored value. And
every transcript export prints the gap that was active when it ran, in
its own header line, because a pasted session read back later is only
fully legible if the pacing it was captured under is part of the
record.

The gap only applies BETWEEN lines in a multi-command paste, never
inside a single command and never before the very last line — there's
nothing after the last line to wait for, so waiting there would just
be a delay with no purpose behind it.`;
