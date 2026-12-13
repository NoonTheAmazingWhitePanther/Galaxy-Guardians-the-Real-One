// → wiki/lw_curve.md#file
// @role: HARDCORE UNIVERSITY — curve. Lazy-loaded content, never on the boot path

/* → wiki/lw_curve.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * cv_curve.js and cv_report.js — no doc exists for this verb. The interleave
 * (`vals[(i + r) % vals.length]`), the preflight-abort, and the R2/no-effect
 * fit logic were all verified live before writing.
 */
export const CURVE_DIVE =
`HARDCORE — why this verb exists the way it does

Values are tested INTERLEAVED across rounds, never as separate blocks —
round 0 might sample values in order 2, 4, 6, 8, but round 1 samples
4, 6, 8, 2, and so on. A device drifts over the course of a
measurement, warming up or throttling down, and testing each value as
one uninterrupted block would let that drift masquerade as a real
difference between values — the last value tested always inherits
whatever the device happened to be doing by then. Interleaving spreads
that drift evenly across every value instead of concentrating it on
whichever one went last.

A preflight noise floor can abort the whole run before it spends any
real time. A short burst measures how noisy the device is right now,
and if that noise floor can't possibly resolve the difference being
asked about, the run stops immediately rather than producing four
rounds of data too coarse to mean anything. Spending the full
measurement only to discover afterward that the floor was too high to
see the effect would waste the exact thing curve exists to save — time
on a slow device.

The fit itself refuses to claim an effect that isn't there. If the
total range across every tested value sits under twice the measured
noise floor, it reports NO EFFECT and does not attempt a line fit at
all — a fit through pure noise would produce a slope and an R² that
look like real data and mean nothing. When a fit does run, it reports
R² and the max residual alongside the slope, so a bad fit is visible
in the same line as the equation, not hidden behind a number that
looks confident regardless of whether it earned that confidence.

Knobs that rebuild something expensive on every write — a grid, a
lattice — get their round count capped automatically, because the verb
already knows what those knobs cost and refusing to ask for more
rebuilds than the budget allows is cheaper than discovering the cost
mid-run.`;
