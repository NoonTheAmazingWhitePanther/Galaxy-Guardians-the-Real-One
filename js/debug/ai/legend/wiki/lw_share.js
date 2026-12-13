// → wiki/lw_share.md#file
// @role: HARDCORE UNIVERSITY — share. Lazy-loaded content, never on the boot path

/* → wiki/lw_share.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Built and fixed this
 * session — the tray, the kind-keyed slots, and the auto-arm bug that
 * silently ate a byte map are all first-hand.
 */
export const SHARE_DIVE =
`HARDCORE — why this verb exists the way it does

There used to be one slot for whatever was armed, and six different
places wrote to it directly — the share command, the queue's own
auto-arm after finishing, the tap handler, the profile export, the
history export, the byte map. Every one of them clobbered whatever was
already sitting there, silently. The worst path was completely
automatic: running a queue of templates ends by auto-arming a summary,
so the exact sequence of arming a byte map, running a queue, then
tapping → CLAUDE sent the summary and silently dropped the map — and
the button looked identical either way, lit the same, said the same
thing.

Now there's a tray, keyed by KIND — run, history, prefs, bytemap — and
exactly one function writes to it. Arming the same kind twice replaces,
correctly, because there's only one current history export at a time.
Arming a different kind adds alongside whatever's already there, and
says so out loud, because the old behavior destroyed the other payload
in that exact moment and the only way anyone would ever learn it
doesn't anymore is if something says it changed.

Two or more armed payloads means a real choice, and that choice belongs
at the button, not baked into whichever command happened to run last.
One armed item skips the picker entirely — a confirmation sheet in
front of the one obvious thing to send is friction with no purpose. The
button itself counts what's behind it, because a lit button that can't
say how many payloads it's hiding is exactly the kind of interface that
let six silent overwrites go unnoticed for as long as they did.`;
