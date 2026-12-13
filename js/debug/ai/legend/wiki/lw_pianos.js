// → wiki/lw_pianos.md#file
// @role: HARDCORE UNIVERSITY — pianos. Lazy-loaded content, never on the boot path

/* → wiki/lw_pianos.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Re-authored from
 * ai_pianos.md, verified against current source before writing — it still
 * reads from a ring buffer with no sweep of its own, and V.reset() still
 * leaves the draw ring untouched.
 */
export const PIANOS_DIVE =
`HARDCORE — why this verb exists the way it does

One rate, alone, is nearly useless. The FPS Piano once read 86.4fps
against a 5Hz request for a whole artifact, and it wasn't lying — it
was correctly reading the callback clock, which happened to disagree
with the clock everyone assumed it was reading. Nothing about that one
number said anything was wrong. What found it was a SECOND clock
disagreeing with the first.

So \`pianos\` reads four clocks in one block, and the actual question
it's built to answer is independence, not speed. Draw quantises onto
the panel beat — it must, that's the whole point of a panel beat. Sim
must NOT: the accumulator is this engine's own, and if it started
following the draw clock that would be a bug, not a feature. Input
must not either — the digitiser is the one clock nothing here
schedules. Texture reports a capability, not a rate, and asking it to
agree or disagree with anything is a category error.

A coupling between two clocks is a FINDING, not a failure to fix
immediately — two genuinely independent rates that both happen to
divide 90 evenly look identical to two that are secretly tied
together, on paper. The verb prints the evidence and refuses to rule
on which one it is: move the draw knob and read again. A rate that
follows the knob was coupled. A rate that doesn't, wasn't.

It measures nothing itself, on purpose. Every figure comes out of a
ring buffer that was already being filled whether or not this verb
ever runs — no sweep, no knob write, no freeze. That's the one property
\`rates\` (the other clock-reading verb) can't have, and it's the reason
both verbs exist side by side instead of one replacing the other:
running \`pianos\` cannot change what it reports, because it never
touches anything live.

\`pianos reset\` clears the sim, pointer and texture rings — and
deliberately does NOT touch the draw ring. That ring is what \`bands\`,
\`rates\` and the FPS Piano itself all read from, and clearing another
instrument's window from inside this verb would be a silent theft of
data those tools are relying on being there.`;
