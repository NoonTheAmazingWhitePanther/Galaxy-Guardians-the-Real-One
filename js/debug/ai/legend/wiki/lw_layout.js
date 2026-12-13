// → wiki/lw_layout.md#file
// @role: HARDCORE UNIVERSITY — layout. Lazy-loaded content, never on the boot path

/* → wiki/lw_layout.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_gui.js — no doc exists for this verb. The per-orientation "book" split
 * was verified live before writing.
 */
export const LAYOUT_DIVE =
`HARDCORE — why this verb exists the way it does

The GUI Editor keeps a separate saved book of pages for LANDSCAPE and
PORTRAIT, not one layout that reflows between them. \`layout\` reports
both the live viewport's real orientation and the editor's own book
orientation side by side, because those two can genuinely disagree —
the device can be held one way while the saved layout being edited or
displayed belongs to the other.

Reflowing one layout automatically between orientations sounds like
less work to maintain, and would actually be less honest: a placement
that makes sense across a wide landscape strip often makes no sense
rotated ninety degrees into a tall portrait column, and an automatic
reflow can only guess at what should happen to widget order and
sizing. Two separate saved books means what's placed in landscape is
exactly what a person put there for landscape, and portrait is its own
deliberate arrangement, not a computed guess from the other one.

The report also distinguishes the EDITOR's book from the MATERIALIZER's
live page — what's saved versus what's actually rendered right now.
Those can differ mid-edit, and knowing which one you're looking at
matters for understanding whether a change has actually taken effect
yet or is still sitting in the editor waiting to be applied.`;
