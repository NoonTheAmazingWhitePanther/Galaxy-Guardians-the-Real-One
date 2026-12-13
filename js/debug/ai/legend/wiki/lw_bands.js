// → wiki/lw_bands.md#file
// @role: HARDCORE UNIVERSITY — bands. Lazy-loaded content, never on the boot path

/* → wiki/lw_bands.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Re-authored from
 * ai_world.md's bands sections, verified against current source before
 * writing — the ring-mean headline and the raw discriminator logic are both
 * still exactly as described.
 */
export const BANDS_DIVE =
`HARDCORE — why this verb exists the way it does

The headline number is the RING MEAN, not the EMA everyone's used to
reading. The EMA line still prints underneath, because deleting it
would make every figure ever quoted from this verb before the switch
suddenly incomparable, with nothing left on the page to explain why the
number moved.

\`bands raw\` is the discriminator, and what it actually separates is two
faults that look IDENTICAL in the EMA report. Per frame the band
identity is exact and time cancels out of it, so a raw walk can tell
whether the four separately-maintained means have a bookkeeping bug, or
whether a single timestamp is wrong — \`gap = t - _lastExit\` is the one
line mixing the rAF clock with performance.now(), and that's the exact
line a bad timestamp would show up on. Raw doesn't rule which one it
is. It narrows which half of the code is worth opening.

The test here is the MEAN, not the row — and that distinction mattered
enough to catch a real bug before it shipped. A first draft judged
health by median residual per row. Fed a synthetic clean stream, that
version read a median of 0.39ms with thirteen rows over 1ms, while the
true mean sat at zero — a healthy probe would have been called broken.
The gate caught it before a device ever saw it.

Measured for real on the POCO: mean residual 0.09ms against a ±1.00
allowance. The timestamps were sound. The EMA was the fault, not the
clock underneath it.`;
