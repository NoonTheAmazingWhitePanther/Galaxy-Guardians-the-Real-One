// → wiki/lw_ab.md#file
// @role: HARDCORE UNIVERSITY — ab. Lazy-loaded content, never on the boot path

/* → wiki/lw_ab.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_stats.js — no doc exists for this verb. Fixed a real bug in this file
 * this session while grounding this very entry: see ai_stats.md#base-restore.
 */
export const AB_DIVE =
`HARDCORE — why this verb exists the way it does

Each leg runs the same shape: write the value, settle, sample, read —
and the settle period is discarded rather than counted, because a
frame right after a knob write is measuring the transition, not the
new steady state. The two legs are timed identically so neither one
gets an accidental head start from warming caches or a settling grid
that the other leg doesn't also get.

A duty ratio — live frames over seen frames — rides alongside the
timing for each leg, because a leg where the grid never stabilised
produced numbers from an unstable state, and averaging those in with
numbers from a healthy leg would quietly corrupt the comparison
without anything about the final numbers looking wrong on their own.

This file is also where a real bug got found and fixed this session,
not read about afterward. The value captured to restore the knob once
the test finished was being read through the SAME call the gain tree
uses to apply a live multiplier — meaning if a master was active over
this knob's group when \`ab\` ran, the "restore" would have permanently
written the gained number back as the base value, even after the
master later returned to neutral. Proven with a real knob and a real
gain before the fix, and proven again after: the restore now reads the
base value specifically, and a captured-then-restored value survives a
live gain with zero drift.`;
