// → wiki/lw_knob.md#file
// @role: HARDCORE UNIVERSITY — knob. Lazy-loaded content, never on the boot path

/* → wiki/lw_knob.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_gui.js — no doc exists for this verb. Confirmed cmd_knob's read path
 * calls ManualOverrides.get() before writing about it — the same chokepoint
 * the gain tree hooks (gv_gain.md#apply).
 */
export const KNOB_DIVE =
`HARDCORE — why this verb exists the way it does

Reading a knob with no second argument shows both its value and
whether that value is MANUAL or AUTO — because the number alone
doesn't say who's responsible for it. A knob sitting at exactly the
value a hand set it to, and the same knob having drifted there under a
governor's own control, look identical as a bare number and mean
completely different things about what will happen if the device's
conditions change.

\`knob <key> auto\` releases it back to governor control rather than
setting it to some computed "default" — there often isn't a single
default number in the first place, only whatever the governor decides
moment to moment, and pretending otherwise would be inventing a value
that was never true.

Worth knowing precisely: this verb's read goes through the SAME
chokepoint the gain tree hooks — \`ManualOverrides.get()\`. If a master
knob is currently active over this knob's group, \`knob <key>\` reports
the GAINED number, not the bare hand-set value underneath it. That's
correct behaviour for a read — it's the number actually in effect right
now — but it's also exactly why nothing that needs to WRITE that value
back later should ever capture it through this same call. Several
measurement verbs used to do exactly that, capturing a "restore" value
through this gained read and writing it back after a test — which would
have permanently baked a gain multiplier into the base the moment a
group master was active. Found and fixed this session, in ab, sweep and
curve, by reading the base value instead wherever the number was going
to be written back.`;
