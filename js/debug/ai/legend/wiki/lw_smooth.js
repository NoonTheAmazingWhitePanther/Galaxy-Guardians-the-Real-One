// → wiki/lw_smooth.md#file
// @role: HARDCORE UNIVERSITY — smooth. Lazy-loaded content, never on the boot path

/* → wiki/lw_smooth.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * cv_smooth.js — no doc exists for this verb. The zero-smoothing reclaimable
 * KB math and the shared reset with ledger were verified live before
 * writing.
 */
export const SMOOTH_DIVE =
`HARDCORE — why this verb exists the way it does

Every renter of the shared field can hold a smoothing buffer, and some
of them declare a smoothing factor of zero — meaning the buffer exists,
takes up real memory, and is never actually written to. \`smooth\` finds
those specifically and reports the kilobytes each one is holding for
nothing, because an allocated buffer nobody writes is memory that could
simply not exist.

The counters this reads reset on \`ledger\`, not on \`smooth\` itself —
running this verb to check the bill doesn't clear the bill. That
matters because a freshly-reset window is one sample pretending to be
a rate: reading \`smooth\` right after \`ledger\` would show near-zero
cost for everything, not because nothing is expensive but because
nothing has had time to run yet. The file says so directly rather than
letting a misleadingly clean report go unexplained.

Renters are ranked by cost per tick, the same shape \`ledger\` uses for
its own breakdown — one system, two different lenses on it: \`ledger\`
for the full per-tick accounting, \`smooth\` specifically for what
smoothing itself costs and which buffers are dead weight.`;
