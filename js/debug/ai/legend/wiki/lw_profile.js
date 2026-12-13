// → wiki/lw_profile.md#file
// @role: HARDCORE UNIVERSITY — profile. Lazy-loaded content, never on the boot path

/* → wiki/lw_profile.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_profile.js and pr_prefs.js — no doc exists for this verb. auditKeys()'s
 * declared/undeclared split was verified live against PREF_REGISTRY before
 * writing.
 */
export const PROFILE_DIVE =
`HARDCORE — why this verb exists the way it does

Every key this app has ever put in storage is either DECLARED, meaning
something in the codebase registered what it's for, or UNDECLARED,
meaning it exists on the device and nothing admits to owning it. The
audit checks every live key against a registry and sorts them into
those two piles, and an undeclared key is reported exactly as what it
is: "NOBODY DECLARED THIS" — not hidden, not silently ignored, named as
a real gap in the app's own bookkeeping about what it's storing on a
person's device.

That distinction exists because a storage key nobody owns is a small
version of the same failure ru_11 names everywhere else in this
project: an address with no accountable producer is an address that
can silently start meaning something else, or silently stop being
cleaned up, or silently collide with a new key nobody checked against
the old one. Auditing the keys is how that failure gets caught before
it becomes a mystery.

Export and import exist because a profile is real, personal accumulated
state — a name, hours worked, every version seen, every layout and knob
preference — and it should be possible to carry that to a different
browser or a different device without starting over. The honest limit
is stated on the page itself rather than left for someone to discover:
this bundles what the app itself tracks, not everything a browser could
theoretically know about a person.

\`profile reset\` is a real, complete reset, not a soft one — and it's a
single command specifically so that starting over is never harder than
accumulating the state in the first place was.`;
