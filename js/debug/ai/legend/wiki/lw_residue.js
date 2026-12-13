// → wiki/lw_residue.md#file
// @role: HARDCORE UNIVERSITY — residue. Lazy-loaded content, never on the boot path

/* → wiki/lw_residue.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_world.js and gv_overrides.js — no doc exists for this verb. The
 * _origin field ('user' on .set, 'machine' on .setMachine) and purge's
 * default machine-only scope were verified live before writing.
 */
export const RESIDUE_DIVE =
`HARDCORE — why this verb exists the way it does

Every manually-set knob carries WHO set it, not just that it's manual —
an \`_origin\` field written as \`'user'\` by a genuine hand-set and
\`'machine'\` by any automated write. \`residue\` reads every currently-
pinned knob and reports the split: user, machine, and unknown, plus the
full list with each one's origin.

That distinction exists because a machine pin that outlives its own
measurement is exactly the failure this session found and fixed seven
times over — a verb like \`ab\` or \`sweep\` sets a knob to test one end
of its range and is supposed to restore it when finished. When that
restore doesn't happen — an exception, a bug in the restore path
itself — the knob is left pinned MANUAL under a machine origin,
looking to every other tool exactly like something a person chose on
purpose. \`residue\` is the audit that catches it after the fact.

\`residue purge\` releases only machine and unknown origin knobs back
to AUTO, by default — never a genuine user choice, unless \`purgeall\`
is asked for explicitly. The distinction the origin field carries is
exactly what makes that selective release possible: a purge that
couldn't tell user pins from leftover machine pins would have to
choose between releasing everything, including real hand-tuning, or
releasing nothing at all.`;
