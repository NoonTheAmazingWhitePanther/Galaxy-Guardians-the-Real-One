// → wiki/lw_clip.md#file
// @role: HARDCORE UNIVERSITY — clip. Lazy-loaded content, never on the boot path

/* → wiki/lw_clip.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Re-authored from
 * ai_clip.md, and verified against current source before writing — Pages.cap
 * / Pages.setCap are still the one reader and one writer the doc describes.
 * This one predates this session; the "boot fault" section describes a bug
 * from an earlier session, and the fix's SURVIVOR — a leftover read of the
 * same removed export, on a different line — was found and fixed THIS
 * session, which is included below with first-hand confidence.
 */
export const CLIP_DIVE =
`HARDCORE — why this verb exists the way it does

Clipboard access on Android WebView is often just absent — no secure
context, no permission, or simply not implemented. AUTO walks the
ladder and, when it can't read the clipboard back, REFUSES to run
rather than falling back to an assumption about what the paste
contained. ASSISTED is the fallback: the payload goes on the clipboard,
you paste it into the real destination, copy it back, and \`clip apply\`
locates the exact cut — one paste, no bracketing, no second attempt,
because the markers carry their own offsets.

\`clip apply\` distinguishes ALTERED from truncated. If a marker moved,
that's whitespace collapsing somewhere in the paste path, not the text
being cut short — and treating it as truncation would move a length cap
that was never the actual cause, fixing nothing while looking fixed.

The cap itself has one reader and one writer, \`Pages.cap\` /
\`Pages.setCap\`, on purpose — the same discipline this project applies
everywhere a number could have two producers. If a measured boundary
falls outside the declared min/max, it says so before clamping: if the
measurement really was that number, the bounds are wrong, not the
measurement.

The real story here is a boot failure from an earlier session, and what
it taught about checks that read code as text. This file used to import
a name, \`MeasureStore\`, that its own source module never exported. A
missing named export is a parse-time error — the whole console barrel
failed to assemble, and the app died at boot with a SyntaxError. Eight
gates had passed it first, because every one of them read the file AS
TEXT, and text cannot fail an import. The check never executed the
thing it was checking — every claim it made was true of a file that
literally could not load.

\`scripts/check-imports-resolve.mjs\` exists because of exactly this
failure: it imports the real module graph and lets a broken import
throw, rather than pattern-matching source text and hoping. Its first
mutation, to this day, recreates this exact bug.

The fix left a survivor. The import got corrected to \`Pages\`, but one
read further down the file — on the ONE branch that only runs when the
clip probe succeeds — still referenced the old name. So the verb found
its boundary correctly and THEN threw, on the success path only, which
made the failure look like a bug in the probe instead of a leftover
typo from the fix. Found by the free-names gate reading the real scope,
not by a screen — the gate that exists because the first failure taught
this project not to trust a check that only reads text.`;
