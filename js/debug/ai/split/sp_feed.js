// → sp_feed.md#file
// @role: ONE FEED ROW, ONE PROGRESS LINE — pure formatting for the split panel's right side. No DOM, gated headlessly

/* → sp_feed.md#why
 * "BYTE MAP RESULTS IN REAL TIME... SHOWING PROGRESS... WITH DATA" READ TWO
 * WAYS, AND ONLY ONE OF THEM HAS A "REAL TIME" SHAPE.
 *
 * by_map.js's BYTE MAP is the K1/D1 fingerprint legend — a snapshot of the
 * knob table, computed once and unchanging while the table doesn't change.
 * Nothing about it progresses as tests run; wiring it to a live panel would
 * produce a panel that redraws the same content after every test.
 *
 * The bytes LEDGER does progress — `_bytesLedger()` gains an entry every time
 * `_hiRecord` marks a completed test (ai_history.md#mark), and the NEVER-RUN
 * count genuinely shrinks run by run. That is the interpretation built here:
 * the right pane is a live feed off the SAME data the `bytes` command already
 * reports, not a new source invented for this panel.
 *
 * If "Byte Map" meant the fingerprint legend specifically, the swap is one
 * line — feedRow's caller changes, this file's shape does not.
 */

/** One row for one completed test. Pure — the caller supplies everything. */
export function feedRow(t, seconds, bytes, verdict) {
  return `${t.glyph || '\u25cf'} ${t.title}\n` +
         `  ${seconds}s \u00b7 ${bytes}B \u00b7 ${verdict}`;
}

/* → sp_feed.md#progress
 * PROGRESS AGAINST THE SAME TRACKED LIST THE bytes VERB ALREADY OWNS
 * (ai_bytes.md#tracked) — not a second count of "how many tests exist." */
export function progressLine(trackedIds, ledger) {
  const done = trackedIds.filter((id) => ledger[id]).length;
  const total = trackedIds.length;
  const pct = total ? Math.round((done / total) * 100) : 0;
  return `${done}/${total} tracked tests marked \u00b7 ${pct}%`;
}
