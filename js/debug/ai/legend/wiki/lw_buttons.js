// → wiki/lw_buttons.md#file
// @role: HARDCORE UNIVERSITY — buttons. Lazy-loaded content, never on the boot path

/* → wiki/lw_buttons.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_gui.js — no doc exists for this verb. This is the same InDroplist
 * registry this session's own droplist rename touched (dl_system.js's
 * 'ai-console' entry) — confirmed before writing.
 */
export const BUTTONS_DIVE =
`HARDCORE — why this verb exists the way it does

Short, because the thing it reads is simple: every widget the GUI
Editor can place, listed by id, kind and display name, filterable the
same way \`knobs\` filters the knob catalog.

Worth knowing precisely: id and name are different fields for a
reason. The id is the address — what code refers to, what a saved
layout points at, what would silently orphan a stored preference if it
were ever changed. The name is only the label a person reads. This
session's own Handy Bot rename touched exactly that distinction on one
droplist entry: the display name changed from AI CONSOLE to HANDY BOT,
and the id stayed \`ai-console\`, untouched, because renaming the id
would have been renaming the address rather than the label — the
difference \`buttons\` makes visible by listing both columns side by
side for every widget, not just the one that happened to get renamed.`;
