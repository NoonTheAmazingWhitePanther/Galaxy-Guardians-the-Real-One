// → wiki/lw_touch.md#file
// @role: HARDCORE UNIVERSITY — touch. Lazy-loaded content, never on the boot path. See lg_page.md#ondemand for the law this file exists under

/* → wiki/lw_touch.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). This is a condensed,
 * re-authored version of the reasoning already proven in tc_routes.md and
 * tc_probe.md — written fresh for a reader inside the app, not lifted
 * verbatim, because the source docs assume you're reading code next to them.
 */
export const TOUCH_DIVE =
`HARDCORE — why this verb exists the way it does

A grid is a guess. The obvious build for "test the touchscreen" divides
the screen into a fixed N\u00d7N grid and taps each cell. That tests the grid,
not the device \u2014 a region nobody ever reaches for gets exercised anyway,
and a corner where the case bezel eats every touch never gets flagged,
because the grid didn't know to look there.

So capture records REAL routes first and divides second, from the points
themselves. A region is wherever you actually touched, sized to the real
cluster \u2014 single-link clustering by distance, not k-means, because
k-means needs a cluster count chosen in advance, and choosing one is the
grid guess wearing a different hat. The region count is an OUTPUT, never
an input: three tap clusters make three regions, one makes one.

The re-test's timing is randomized on purpose \u2014 1 to 8 taps per second,
the range a real thumb produces. A fixed-interval sweep only tests
whether the device can answer a metronome, and no person taps like one.
A missed touch that only happens when two taps land 43ms apart \u2014 a
debounce window eating the second contact \u2014 is invisible to a fixed-Hz
sweep and is exactly the bug a person hits by accident.

Four verdicts, not two: Yes, No, Maybe, Skip. Most regions land on Maybe
on real hardware, and collapsing that to a boolean would hide the one
thing worth knowing \u2014 how consistent is it. Skip means too little real
data to test at all; reporting Yes or No on one touch would be a guess
wearing a verdict's clothes.

One real bug this shape caught before it shipped: the clustering code
counted the first point of every new cluster twice. A 2-point cluster
read as 3 and cleared the minimum by accident \u2014 found by the gate's
centroid math moving by exactly one duplicated point, not by a screen.

What this can't tell you: whether a tap FELT right. A dispatched
PointerEvent skips hover states and the felt latency between contact and
response. That gap is eye, not math \u2014 look at the Maybe regions and ask
whether they cluster somewhere specific, like an edge or a corner near
the case. A pattern there is a hardware finding. Scatter is probably
just capture noise.`;
