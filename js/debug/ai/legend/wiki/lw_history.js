// → wiki/lw_history.md#file
// @role: HARDCORE UNIVERSITY — history. Lazy-loaded content, never on the boot path

/* → wiki/lw_history.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Built entirely this
 * session — the delta column, the manual link, the split-panel hook and the
 * export rewrite are all first-hand, verified against current source.
 */
export const HISTORY_DIVE =
`HARDCORE — why this verb exists the way it does

The delta shown next to every run is computed at READ time and stored
nowhere. A delta is a relationship between two runs, and a stored one
would be right on the day it's written and silently wrong the moment an
earlier run gets added, deleted, or reclassified — nothing would ever
recompute it. So \`History.delta\` runs fresh every time a row is
printed, and the export carries no delta field at all.

The link to a test's written-down reasoning works the same way: the
barrel that assembles the template book stamps a \`manual\` path onto
every entry as it builds them, because the barrel is the one place that
actually knows which file a template came from — deriving that path
from a section name instead would silently break the moment a section
got retitled, pointing confidently at a file that no longer exists.

The export used to cost roughly twice what it does now. Two things were
fixed at once: pretty-printed JSON was spending 84 bytes a row on
indentation nobody reads off a clipboard, and every row was carrying its
own copy of the template's eye questions — identical text, repeated
once per run of that template. Both were symptoms of the same mistake,
one value with two producers: the questions belong to the TEMPLATE, not
the run, so they're hoisted into a template map once and every row
just references it by id. A hundred runs went from about 70KB to about
36KB with nothing lost — the eye questions are still fully recoverable,
just stored once instead of a hundred times.

The one place a run is marked complete matters more than it sounds.
Recording happens after the save succeeds and nowhere else — not
optimistically when a test starts, not from whatever code happens to be
convenient. A run that failed to save is not a run that happened, and
marking it complete anyway would make the ledger disagree with the
history it's supposed to be summarizing. Every other system that reacts
to a completed run — the byte ledger, the split panel's live feed —
hangs off that same single point, on purpose, so there's exactly one
moment "this run is done" can be declared.`;
