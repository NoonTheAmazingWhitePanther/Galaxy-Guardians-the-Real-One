// → wiki/lw_split.md#file
// @role: HARDCORE UNIVERSITY — split. Lazy-loaded content, never on the boot path

/* → wiki/lw_split.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Condensed and
 * re-authored from sp_feed.md and sp_view.md, for a reader inside the app.
 */
export const SPLIT_DIVE =
`HARDCORE — why this verb exists the way it does

"Byte Map results, live" reads two ways, and only one of them actually
progresses. The K1/D1 fingerprint legend is a snapshot of the knob
table \u2014 unchanging while the table doesn't change, so wiring it to a
live panel would redraw the same content after every test. The bytes
LEDGER genuinely moves: it gains an entry every time a test completes,
and the never-run count really does shrink run by run. That's what
split's right pane is fed from \u2014 the ledger, not the fingerprint map.

It starts as one pane, always. The transcript log is never replaced or
cloned to build the split \u2014 it's moved inside a new row container
that, with the side pane hidden, lays out exactly as if nothing had
changed. The feed lives in its own separate element, so no tool built
before split existed can accidentally write into it or get cleared by
it.

The feed appends, never rebuilds. A full re-render per completed test
would scale with the queue length squared over a long run \u2014 fine for
five templates, and exactly the kind of cost that only shows up on a
real device during a long session, which is the one class of bug this
project keeps its hot paths clear of on principle, not by accident.

The progress line is proven to actually move, not just look alive. A
formatter that silently ignored its own ledger argument would produce a
panel that LOOKS real-time without being real-time \u2014 which is worse
than no panel, because it reads as a working instrument. The gate for
this file asserts the count changes as the ledger fills, on purpose,
because that's the one claim that would be embarrassing to ship
unverified.

What this can't tell you: whether the pane is actually usable split
roughly in half on a real phone screen. That's eye, same as everywhere
else \u2014 the math is proven, the feel is not.`;
