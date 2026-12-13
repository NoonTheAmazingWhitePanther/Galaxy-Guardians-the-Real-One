// → wiki/lw_prime.md#file
// @role: HARDCORE UNIVERSITY — prime. Lazy-loaded content, never on the boot path

/* → wiki/lw_prime.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_prime.js — no doc exists for this verb. The anchor-drift void logic and
 * the beats-not-milliseconds scoring were both verified live before writing.
 */
export const PRIME_DIVE =
`HARDCORE — why this verb exists the way it does

Every constant here is a constant, never a knob, and that's a
deliberate choice with a sharp reason: the instrument that measures
this device's ceiling cannot be tunable by the thing it's measuring. A
governor with a lever on its own sample size could buy a better-looking
score by simply looking less carefully. So sample counts and timeouts
are fixed numbers in the file, not settings anything can adjust.

Frames are scored in BEATS, not milliseconds, because a vsync-locked
display physically cannot render in an arbitrary time — a frame takes
one refresh interval, or two, or three, never something in between. An
11.3ms frame on a 90Hz panel is a perfectly on-time beat with ordinary
jitter riding on it; scoring that against an 11.11ms ceiling in raw
milliseconds calls it a miss and inflates the failure count for no
real reason. Round the delta to whole beats first, and the question
becomes exact: how many refreshes did this frame actually consume, and
how many did the target rate owe it.

The ladder doesn't walk in a straight line and get trusted at face
value — an hour of sustained load down-clocks a budget phone, so a
ladder walked strictly in order would return a beautiful, confident,
completely false ranking where every later rung just looks worse
because the chip got hotter, not because the rung was harder. One fixed
rung gets re-run periodically as an anchor; if the anchor's own p95
climbs, that rise IS the throttle curve, isolated from everything else
being measured. Drift far enough and the whole run is marked VOID
rather than reported as if the numbers were still comparable — a
throttled device mid-run isn't a data point, it's a different
experiment wearing the same log.

A target rate that isn't a clean divisor of the panel's real refresh
rate cannot be smooth, structurally, regardless of how fast the device
is: 60fps on a 90Hz panel needs alternating one-beat and two-beat
frames to average out to 60, which graphs as a perfectly clean line and
reads on a real thumb as a stutter. The only genuinely honest targets
on any panel are its own rate divided by a whole number.`;
