// → wiki/lw_rates.md#file
// @role: HARDCORE UNIVERSITY — rates. Lazy-loaded content, never on the boot path

/* → wiki/lw_rates.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Re-authored from
 * ai_world.md's rates/beatfit/evenrates sections, verified against current
 * source before writing — setMachine, the ScreenGov freeze, and the
 * once-per-run panel detection are all still exactly as described.
 */
export const RATES_DIVE =
`HARDCORE — why this verb exists the way it does

What this can't see, stated first, because it matters more than
anything it can: every period comes from the rAF timestamp, so it can
only see what the compositor handed over. If the OS or the vendor caps
the panel below its rated speed, that cap sits upstream of every clock
this app owns, and the sweep can neither detect it, prove it, nor rule
it out. It measures REACH, not capability — what the glass delivered,
not what it's capable of.

It's silent until the very end. Rendering one console report costs
about 160ms in the frame that draws it — 35% of all this app's JS in a
120-frame measurement window. A sweep that printed after every rung
would spend most of its time measuring its own printing. ru_01: the
instrument must not become the biggest thing in the experiment.

The panel is detected ONCE, not once per rung. Driven at 5fps the
periods read around 200ms — which is 6×33.33 exactly as truly as it's
18×11.11, so fitting a beat fresh at every rung would elect a different
panel each time and no row could be compared to the next. So the first
leg runs unclamped, fixes the beat once, and every later rung is
expressed as a multiple of that same fixed number.

The write goes through setMachine, not the normal knob path — because
a sweep is a machine doing the writing, and a machine write must never
land in the undo stack or get mistaken later for something a hand set.
ScreenGov is frozen for the whole run, because it infers Hz from frame
deltas, and this sweep is what's DRIVING those deltas — leaving it
unfrozen would be the exact feedback loop that caused an oscillation
bug earlier in this project's life.

The beat-fit rule underneath all of this is "the largest beat that
still fits", and the reason isn't arbitrary: any beat divides
everything a larger beat divides, so a smaller beat always looks like
it fits too, and best-fit-alone always elects the fastest candidate —
which is worthless, because 8.33ms technically fits inside every
multiple of 16.67ms. 90Hz and 60Hz both fit 33.3ms. Only 60Hz also fits
16.6ms and 50.0ms, and taking the largest beat that survives every
constraint is what lets that actually decide between them. Gated
against known streams: true 60, 90 and 120Hz each correctly elect
themselves, pure noise elects nothing, and a stream containing only
33.3ms honestly elects 30Hz — which is correct, and the point: nothing
here can tell 90-tripled apart from 30-single from timing alone, and it
doesn't pretend to.

The rates worth trusting without a ruling about which panel someone's
holding are 5, 6, 10, 15, 30 — the ones common to 60Hz, 90Hz and 120Hz
alike. Everything else divides some panels evenly and not others, which
is the actual reason 60fps was never a target on 90Hz glass: 90 divided
by 60 is 1.5, and a rate that doesn't divide evenly has to alternate
long and short frames to average out — which graphs perfectly clean and
stutters under a real thumb.`;
