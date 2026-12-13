// → wiki/lw_carry.md#file
// @role: HARDCORE UNIVERSITY — carry. Lazy-loaded content, never on the boot path

/* → wiki/lw_carry.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Grounded directly:
 * `cmd_carry` calls `this._carryPanel`, which is `cy_panel.js`'s wrapper
 * around `carryChunks`/`carryJoin` from `cy_chunk.js` — the exact split/
 * rejoin machinery this session proved with 12 assertions while fixing the
 * history export (a missing part refused, an edited part refused by hash).
 * `carryShellIsTrapped()` was read directly before writing this.
 */
export const CARRY_DIVE =
`HARDCORE — why this verb exists the way it does

Some shells cannot export a file at all — no \`navigator.share\`, no
\`download\` attribute on a link. On those, a twenty-minute test can
produce a transcript that is completely real and correct and
permanently stuck on the device unless something carries it out by
hand. \`carryShellIsTrapped()\` checks for exactly that: both missing
means clipboard is the only port left, and everything else in this
verb exists to make a clipboard-sized port actually usable for
something bigger than a clipboard.

The chunking is proven, not assumed. Every part carries its own header
— index, total count, and a hash of its own body — so a paste can be
checked as a paste, before anything downstream tries to parse it as
data. A missing part is detected and NAMED by number, not silently
treated as a shorter-than-expected file. An edited part — even one
character changed — is caught by its own hash and refused, rather than
reassembled into text that looks plausible and is wrong. That's the
same failure class the K1/D1 fingerprint refuses for knob values,
applied here to the transport itself: a truncated paste must never look
like a complete one.

\`carry max\` reads or moves the per-part character ceiling, and states
the tradeoff plainly rather than picking a number and hiding it: too
small costs an extra tap per part, too large costs a silently truncated
tail on whatever surface is receiving the paste. Every part states the
ceiling it was cut with, so a choice made once doesn't quietly break
anything already sent under a different one.

What this can't tell you: whether the destination on the other end of a
paste actually received all the parts in order. That's on the person
doing the pasting — the verb can prove what it sent and refuse what
doesn't check out, but it has no way to watch what happens after the
clipboard.`;
