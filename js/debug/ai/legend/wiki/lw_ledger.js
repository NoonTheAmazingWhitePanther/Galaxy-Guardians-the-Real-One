// → wiki/lw_ledger.md#file
// @role: HARDCORE UNIVERSITY — ledger. Lazy-loaded content, never on the boot path

/* → wiki/lw_ledger.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_tree.js and mr_maprule.js — no doc exists for this verb. The "renter"
 * model and the per-tick decay/smooth/paint breakdown were verified live
 * before writing.
 */
export const LEDGER_DIVE =
`HARDCORE — why this verb exists the way it does

Several systems share one spatial grid resource — the field — and each
one is a RENTER of it: its own dims, channels, cell count, resolution,
and how much of its own time budget goes idle rather than doing real
work. \`ledger\` is the accounting for every renter at once, sorted by
who costs the most per tick.

The per-tick cost is broken into decay, smooth and paint, not reported
as one lump number, because those three are different kinds of work
with different fixes — a renter spending its budget on decay has a
different problem than one spending it on paint, and a single combined
figure would hide which one actually needs attention.

The total field cost across every renter prints alongside the anchor
move count — anchor moves are a separate signal from per-renter cost,
and seeing both together answers two different questions in the same
glance: how expensive is the field right now, and how much is it
actively shifting underneath everything renting space on it.`;
