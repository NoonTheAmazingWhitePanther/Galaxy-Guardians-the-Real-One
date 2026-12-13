// → wiki/lw_js.md#file
// @role: HARDCORE UNIVERSITY — js. Lazy-loaded content, never on the boot path

/* → wiki/lw_js.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_world.js — no doc exists for this verb, and ai_world.md's own header
 * does not cover it either. `(0, eval)(expr)` — indirect eval — was
 * confirmed as the exact call before writing about what it changes.
 */
export const JS_DIVE =
`HARDCORE — why this verb exists the way it does

The escape hatch of last resort — when no other verb's door reaches
what a person needs to touch, \`js <expr>\` runs raw JavaScript directly.
It exists precisely because every other verb assumes a specific door
exists on \`window\` — \`Sim.spawn\`, \`_GravityField\`, \`_VsyncProbe\` — and
sometimes the thing worth reaching doesn't have one yet.

The call is \`(0, eval)(expr)\`, not a plain \`eval(expr)\`, and that
comma is the entire design. A plain \`eval\` call runs in the caller's
own local scope — it can see and touch this file's own closures,
private variables, everything ai_world.js has in scope at that point.
Wrapping it in a comma expression forces INDIRECT eval, which the
language specification defines to always run in the GLOBAL scope
instead. The expression can reach \`window\` and anything hung off it,
exactly like every other verb already does — and it categorically
cannot reach anything private to this console's own implementation,
no matter what local variable names happen to exist here at the time.

The result is reported with \`JSON.stringify\` for an object, plain
\`String()\` for anything else — because an object printed with default
string coercion is usually \`[object Object]\`, which answers nothing,
and a person running raw JS wants to actually see what came back.`;
