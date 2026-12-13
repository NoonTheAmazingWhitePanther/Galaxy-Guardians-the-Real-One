// → wiki/lw_man.md#file
// @role: HARDCORE UNIVERSITY — man. Lazy-loaded content, never on the boot path

/* → wiki/lw_man.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_man.js — no doc exists for this verb, but at 45 lines the file explains
 * itself almost completely; re-authored for a reader inside the app.
 */
export const MAN_DIVE =
`HARDCORE — why this verb exists the way it does

The lock gates what SURVIVES a run, not the write itself — and that
distinction is the entire design. Measurement tools borrow knobs
constantly: an A/B test sets a knob to one value, reads the result,
sets it to another, reads again. If the lock blocked the write itself,
every A/B, every curve, every benchmark would be unable to run at all
while locked — or worse, silently unable to change the very knob it
exists to test, which would make it measure the same setting twice and
call it two different rungs.

So what LOCKED actually means is: nothing automation writes is allowed
to persist once the run that wrote it ends. A machine can still borrow
a knob mid-measurement; it just can't leave the borrowed value behind
afterward. OPEN means automation's writes are allowed to stick.

Your own hand is never gated, under either state. \`knob x 1\` always
works, regardless of whether the lock is open or closed — this is a
lock on AUTOMATION promoting its own writes to permanent, not a lock on
a person changing a setting.

A refused promotion is treated as a warning worth surfacing, not a
silent no-op: \`man\` prints "something is trying to tune" when writes
have been blocked while locked, because a machine repeatedly trying to
make a change stick and being quietly refused is exactly the kind of
thing a person would want to know is happening, not just the kind of
thing that's technically working as designed.`;
