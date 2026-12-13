# sp_feed.js

## file

One feed row, one progress line — pure formatting for the split panel's right side. No DOM, gated
headlessly.

## why

"Byte Map results in real time... showing progress" reads two ways, and only one has a real-time
shape. `by_map.js`'s BYTE MAP is the K1/D1 fingerprint legend — a snapshot of the knob table, computed
once and unchanging while the table doesn't change. Nothing about it progresses as tests run; wiring it
to a live panel would produce a panel that redraws the same content after every test.

The bytes LEDGER does progress — `_bytesLedger()` gains an entry every time `_hiRecord` marks a
completed test, and the NEVER-RUN count genuinely shrinks run by run. That is the interpretation built
here: the right pane is a live feed off the same data the `bytes` command already reports, not a new
source invented for this panel.

If "Byte Map" meant the fingerprint legend specifically, the swap is one line — the caller changes,
this file's shape does not.

## progress

Computed against the same `tracked()` list `ai_bytes.js` already owns (`ai_bytes.md#export-tracked`),
not a second count of "how many tests exist."

## gate

`scripts/check-split.mjs` — 11 claims, including that the progress line actually CHANGES as the ledger
fills (the whole "real time" claim rests on this one), and that an empty tracked list neither throws
nor prints NaN. Mutation-tested: a version that ignores the ledger argument fails 3 claims; an unguarded
division fails 1.
