// → wiki/lw_sweep.md#file
// @role: HARDCORE UNIVERSITY — sweep. Lazy-loaded content, never on the boot path

/* → wiki/lw_sweep.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_ops.js — no doc exists for this verb. The low/high sample, the 0.4ms
 * dead-knob threshold, and the finally-block restore were all verified live
 * before writing.
 */
export const SWEEP_DIVE =
`HARDCORE — why this verb exists the way it does

This is a WIRING test, not a performance test. Every knob in scope gets
driven from its declared minimum to its declared maximum, and the
frame time is measured at each end. A knob that moves the frame by
less than 0.4ms across its ENTIRE range — not a small step, the full
distance from lowest to highest — gets reported as dead: something the
UI lets a person turn, that turns out to have no path to anything the
device actually spends time on.

A dead knob found this way isn't a performance problem, it's a wiring
problem — a control surface promising an effect it doesn't have.
Finding those by sweeping every knob's full range is cheap compared to
finding them by someone turning a slider on a real device, watching
nothing change, and not being sure whether that's because the knob
does nothing or because the effect is just too small to notice by eye.

Every knob's original state is restored when its turn ends, whether
the measurement succeeded, failed, or threw partway through — the
finally block runs the restore path regardless, either putting the
manual value back if it was hand-set, or releasing it back to AUTO if
it wasn't. A wiring test that left every knob it touched sitting at
its maximum would leave a session's actual settings quietly
overwritten by the last thing sweep happened to test.

More than forty knobs in one sweep gets refused outright rather than
attempted — not because it would fail, but because a sweep that large
takes long enough that narrowing the filter first is worth the extra
command.`;
