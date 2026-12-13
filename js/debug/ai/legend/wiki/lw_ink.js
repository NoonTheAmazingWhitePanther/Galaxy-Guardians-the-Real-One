// → wiki/lw_ink.md#file
// @role: HARDCORE UNIVERSITY — ink. Lazy-loaded content, never on the boot path

/* → wiki/lw_ink.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_ink.js — no doc exists for this verb, but the file's own header
 * comment already carries the reasoning nearly verbatim; re-authored for a
 * reader inside the app rather than lifted.
 */
export const INK_DIVE =
`HARDCORE — why this verb exists the way it does

\`de_ink.js\` had a function called \`setAccent\` for as long as it
existed, and nothing anywhere ever called it — a door with no handle.
The palette a person sees was permanently whatever the sheet declared,
because the one thing capable of changing it had no way to be reached
by a hand or by a recipe. This verb is that handle, nothing more.

Deliberately NOT a knob. A knob is a number on a ladder with a
governor that's allowed to steer it. A palette is three numbers a
person chooses for themselves, and there's no sensible AUTO for "what
colour do you like" — putting it in the knob table would hand the
auto-tuner a lever over what a person sees, which is a different kind
of decision than anything else the tuner touches.

The named swatches exist for a practical reason, not an aesthetic one:
typing nine digits of RGB on a phone is precisely why a palette door
goes unused even once it exists. They're named as STARTING POINTS to
look at, not a claimed palette — none of them have been checked against
real glass, and the file says so rather than presenting them as if
they'd been chosen with authority they don't have.

\`ink reset\` returns to the sheet's own value rather than to some other
stored default, because the sheet IS the base — there's no more
canonical starting point to return to than the one the CSS itself
declares.`;
