// → wiki/lw_bench.md#file
// @role: HARDCORE UNIVERSITY — bench. Lazy-loaded content, never on the boot path

/* → wiki/lw_bench.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_stamp.js and de_bench-schedule.js — no doc exists for this verb. The
 * cycleDays clamp and dueLine() (already seen in the shell's boot greeting)
 * were verified live before writing.
 */
export const BENCH_DIVE =
`HARDCORE — why this verb exists the way it does

Performance drifts on a real device even when nothing about the code
changes — thermal history, background load, battery age. A single
benchmark run is a snapshot; \`bench\` exists to turn that into a
calendar, a recurring cycle of a few named runs that get marked done
and become overdue again after a set number of days.

The cycle length is bounded to 1–7 days, never left open — because a
schedule that could be stretched to "every 40 days" would quietly stop
functioning as a schedule at all, and the honest range for something
meant to catch drift is short enough to actually catch it.

Whether a run is due gets checked and surfaced automatically at the
shell's own boot greeting, not only when someone remembers to ask —
the same \`dueLine()\` this verb's \`export\`/\`mark\`/\`clear\` subcommands
manage is what prints "run: X due" the moment the console opens, so a
schedule that's fallen behind is something a person is told about
rather than something they have to think to check.

Marking a run done records more than a timestamp — the body count
reached, how many measurements were stampable versus refused as thin,
how many had no address at all. A bench entry isn't just "ran on this
date", it's a record of how much real signal that run actually
produced.`;
