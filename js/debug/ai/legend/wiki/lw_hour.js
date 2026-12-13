// → wiki/lw_hour.md#file
// @role: HARDCORE UNIVERSITY — hour. Lazy-loaded content, never on the boot path

/* → wiki/lw_hour.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_measure.js and mx_run.js — no doc exists for this verb. The Welford
 * accumulator and the silent-until-emit design were verified live before
 * writing.
 */
export const HOUR_DIVE =
`HARDCORE — why this verb exists the way it does

Silent until the very end, and that silence is the entire design, not
an omission. Printing anything during the hold is how a previous
version of a run like this got its own window contaminated — a console
report costs real frame time to render, and a run that speaks while
measuring is partly measuring its own speaking. \`hour\` arms, holds, and
emits exactly once, at the end.

The running statistics are Welford's algorithm, not a kept array of
samples. An hour at one reading per second is 3,600 rows per tracked
key; holding all of them is memory the run would then be measuring the
cost of holding. Welford keeps a running mean and variance in constant
space, updated one sample at a time, and never needs a second pass over
data it chose not to keep.

Every read is optional-chained, and a missing read is SKIPPED, never
treated as zero. A zero would still average into the mean and pull it
toward a number nothing ever actually measured — a silently absent
reading has to stay absent, not get counted as the smallest possible
value.

\`hour\` won't start a second run while one is already active — asking
again while it's running reports how many samples exist and how much
time is left, rather than silently restarting and losing whatever the
first run had already collected.`;
