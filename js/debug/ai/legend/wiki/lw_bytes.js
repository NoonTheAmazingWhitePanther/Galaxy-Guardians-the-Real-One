// → wiki/lw_bytes.md#file
// @role: HARDCORE UNIVERSITY — bytes. Lazy-loaded content, never on the boot path

/* → wiki/lw_bytes.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Condensed and
 * re-authored from by_codec.md, by_map.md and ai_bytes.md, for a reader
 * inside the app.
 */
export const BYTES_DIVE =
`HARDCORE — why this verb exists the way it does

K1, T1 and D1 encode by POSITION, not by name. A knob is a number keyed
to its index in the catalog, not its key string \u2014 that's what makes the
strings short enough for a phone clipboard. It's also what makes them
dangerous the moment the catalog changes: if a knob is added or renamed
between when a string was made and when it's read, index 7 on the old
build and index 7 on the new one are different knobs, and decoding
blindly would write a real, plausible, WRONG value onto whatever now
sits at that position.

So every string carries a fingerprint of the catalog it was made
against, and a mismatched fingerprint gets REFUSED, not decoded onto the
nearest guess. A refusal you can see is a small cost. A silent wrong
number on the right-looking knob is the failure this whole design exists
to make impossible \u2014 it would pass every test and be wrong in a way
nobody would think to check.

\`bytes map\` is the one thing that makes an index-coded string readable
by anything that isn't this exact build \u2014 the legend, one row per knob,
index to name. It was tempting to add a DEFAULT column so a sparse K1
(which only carries knobs a person actually touched) could be fully
reconstructed. There's no such number to put there: an untouched knob's
value is whatever the governor computed that frame, never stored, never
constant. A default column would have been a plausible number that was
never true \u2014 exactly the failure the fingerprint exists to prevent, just
moved one file over. So the map states range, step and mode instead, and
says plainly that an unset knob's value isn't recoverable from the
string. Saying "unknown" beats printing a number that only looks right.

T1 tracks which known tests have run. For a while it tracked nothing:
the list of "known tests" and the thing that could mark one complete
were two different, disconnected pieces \u2014 seven op names in one place,
fifteen test templates in another, zero overlap, and no code path that
ever wrote a mark at all. Every tracked test reported NEVER RUN forever,
including after it ran. Fixed by making the tracked list DERIVE from the
same template book Legend itself reads, and by calling the one mark
function from the one place a run is actually known to have completed
and saved \u2014 not from wherever seemed convenient.

What this can't tell you: whether the string you're holding is USEFUL,
only whether it's honest about what build it came from.`;
