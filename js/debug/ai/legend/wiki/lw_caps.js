// → wiki/lw_caps.md#file
// @role: HARDCORE UNIVERSITY — caps. Lazy-loaded content, never on the boot path

/* → wiki/lw_caps.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * sh_where.js — no doc exists for this verb. The six checks and the origin/
 * agent lines were verified against current source before writing.
 */
export const CAPS_DIVE =
`HARDCORE — why this verb exists the way it does

Six capabilities, checked once and read together: secure context,
navigator.share, file sharing, clipboard write, a save-file picker, and
whether localStorage even works in this context. Every one of them can
be silently absent in a preview WebView, and any combination of them
missing changes which export path — clip, carry, or a plain download —
is actually available right now.

The whole point is reading this ONCE, deliberately, rather than
discovering a missing capability at the moment something needs it. The
worst time to learn a delivery path doesn't exist is in the middle of
trying to use it, after a real result already exists and needs to get
off the device. This verb exists so that question gets answered up
front, before it's load-bearing.

It's the same family of reasoning as \`clip\` and \`carry\` — both of
those verbs assume a shell might be capability-trapped and route around
it. \`caps\` is the probe that tells you which of those routes, if any,
you actually have. Origin and user agent print alongside the checks
because a WebView's behaviour often correlates with exactly those two
strings, and a person troubleshooting a missing capability usually
needs both pieces of context in the same place, not two separate
commands to reach them.`;
