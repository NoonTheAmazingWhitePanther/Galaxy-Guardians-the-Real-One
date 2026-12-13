// → wiki/lw_rest.md#file
// @role: HARDCORE UNIVERSITY — rest. Lazy-loaded content, never on the boot path

/* → wiki/lw_rest.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_ops.js — no doc exists for this verb. A real bug was found and fixed in
 * this exact file while grounding this entry: see ai_stats.md#base-restore.
 */
export const REST_DIVE =
`HARDCORE — why this verb exists the way it does

The engine is idled, not paused — physics time scale set to zero,
render frame skip pushed high, for a chosen number of seconds — because
the question this verb answers is whether the DEVICE cools down, and a
device that's frozen mid-frame with the browser tab suspended never
gets the chance to. It has to stay alive and idling for its temperature
to actually change.

Once the rest period ends, \`rest\` doesn't just declare victory — it
immediately runs the same three-sample floor check \`floor\` runs on its
own, and reports the result against the same COLD/WARM/HOT thresholds,
with the previous floor reading shown alongside it if one exists. Rest
without a re-measurement afterward would be a guess that time passing
helped; measuring afterward makes it a claim with a number behind it.

This is also where a real, live bug got found and fixed this session,
in the course of grounding this very entry. The two knobs \`rest\`
touches were being captured for restoration through
\`ManualOverrides.get()\` — the same chokepoint the gain tree hooks —
which meant a live master multiplier over either knob's group would
have gotten permanently baked into the base the moment \`rest\` finished,
surviving even after the master returned to neutral. It was the fifth
of what turned out to be seven identical sites across the codebase,
found by searching the pattern systematically rather than trusting an
earlier, incomplete sweep. Fixed to \`.base()\`, proven with a real knob
and a real gain, and covered by a permanent claim naming this exact
file so the fix can't quietly revert.`;
