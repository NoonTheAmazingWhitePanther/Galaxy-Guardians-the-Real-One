// → wiki/lw_export.md#file
// @role: HARDCORE UNIVERSITY — export. Lazy-loaded content, never on the boot path

/* → wiki/lw_export.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_say.js — no doc exists for this verb. The header block's live-read
 * fields and the blocked-download fallback to COPY were verified live
 * before writing.
 */
export const EXPORT_DIVE =
`HARDCORE — why this verb exists the way it does

The header on every export is built fresh at export time, not carried
from whenever the session started — shell type, viewport, buffer and
render scale, body count, the current gap setting, all read live. A
transcript is a record of what happened during a session, and a header
stamped with stale values from minutes or hours earlier would silently
misdescribe the conditions everything below it actually ran under.

Shell detection reads the user agent directly, in one place, rather
than guessing per-feature elsewhere — Android WebView, Chrome, Firefox,
or an honest "unknown" if none of the patterns match. That single
detection is what \`caps\` and \`export\` both ultimately depend on to
explain WHY a device behaves the way it does in the rest of the report.

The download itself is the same object-URL-and-click technique
\`carry\`'s ecosystem uses elsewhere, and it names the same failure mode
when it fails: if the browser blocks a programmatic download, the
message doesn't just report an error, it says to use COPY instead —
naming the actual working alternative rather than leaving a dead end.`;
