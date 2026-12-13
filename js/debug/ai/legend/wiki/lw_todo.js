// → wiki/lw_todo.md#file
// @role: HARDCORE UNIVERSITY — todo. Lazy-loaded content, never on the boot path

/* → wiki/lw_todo.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_todo.js, which wraps the same TodoBank/hi_todo.js this session's
 * check-todo-door.mjs fix already covers — the "oldest build first" sort was
 * verified live before writing, first-hand knowledge of the bug it once had.
 */
export const TODO_DIVE =
`HARDCORE — why this verb exists the way it does

Open items sort by ORDINAL, not by when they were typed — the build a
todo was banked on, not the moment it was added. A todo entered
yesterday about something from three versions ago is older, in the way
that matters, than one entered an hour ago about something from this
build, and the sort reflects that: oldest BUILD first, so the items
that have been waiting the longest across real releases surface before
the ones that just happen to have been typed first in this session.

That sort had a real bug in it once, worth knowing about because of
what kind of bug it was: a test fixture used a hardcoded ordinal from
an old numbering era, and when the project's era number advanced, that
old value stopped being a middle-of-the-pack number and became smaller
than everything else in the tree — so the sort under test was actually
correct the whole time, and the TEST was wrong. A gate that goes red
because of its own fixture rather than its subject is worse than one
that's simply broken, because it accuses the thing being tested, and
the thing being tested is what gets looked at.

Every todo is a QUESTION banked for later ruling, not an instruction —
stated once, tersely, tagged with the build it came from, and left for
a person to decide whether it still matters by the time it's read.
\`todo done\` accepts an id PREFIX rather than demanding the full string,
because typing out a full generated id on a phone is friction with no
purpose when the first few characters already pick out exactly one
item.`;
