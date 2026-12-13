// → wiki/lw_avg.md#file
// @role: HARDCORE UNIVERSITY — avg. Lazy-loaded content, never on the boot path

/* → wiki/lw_avg.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * cv_avg.js — no doc exists for this verb. Confirmed live that the quantum
 * this verb measures is the SAME held.quantum stamp reads to refuse
 * over-fine readings, before writing about the connection.
 */
export const AVG_DIVE =
`HARDCORE — why this verb exists the way it does

Before measuring anything about the app, this verb measures the CLOCK
— twenty thousand back-to-back timestamp reads, the smallest nonzero
gap between any two of them kept as the quantum. That's the finest
interval this device's own clock can actually distinguish, and it's
not a fixed constant across devices or even across browser versions —
measuring it fresh, every run, is the only honest way to know it.

That quantum isn't just informational. It's held afterward and used to
flag any reading whose mean sits below it as QUANTIZED — a number
finer than the clock reading it, meaning part of what's being reported
is measurement noise from the clock itself, not signal. That's the
exact same quantum \`stamp\` checks against later when deciding what's
safe to burn into a permanent source comment; \`avg\`'s long hold is
where that number comes from.

Held mode exists because a single window is one sample, and a single
sample can't tell drift from noise. Repeating rounds and pooling them
gives min and max across repeats alongside the mean, so a number that
looks steady in one window but is actually drifting across several
gets caught rather than reported with false confidence.`;
