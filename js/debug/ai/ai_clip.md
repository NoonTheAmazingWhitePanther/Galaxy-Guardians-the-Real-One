# ai_clip — THE `clip` VERB

## file
D.3's door. A part of `AiConsole`, assembled by the barrel.

- **`clip`** — AUTO. Walks the ladder through `writeText`/`readText`, ~10s, unattended.
- **`clip caps`** — what this shell can do, and which mode follows from it.
- **`clip assist`** — one paste, measures the whole chain.
- **`clip apply`** — reads the pasted-back text and locates the cut.

## auto
Requires `navigator.clipboard.readText()` and a secure context. In an Android
WebView this is **often absent** — no secure context, no permission, or simply
not implemented. When it is, AUTO refuses to run and points at ASSISTED rather
than falling back to an assumption.

## assist
The payload goes on the clipboard at the top rung. The user pastes into the
**real destination**, copies back, runs `clip apply`. A single paste locates the
cut exactly, because the markers carry their own offsets — no bracketing, no
second attempt.

This is the number worth having. See `ck_clip-probe.md#blindspot`.

## apply
Reports sent, returned, and the exact cut. If a marker moved it says **ALTERED**
and names whitespace collapsing as the usual cause — because no length cap
rewrites text, and treating that as truncation would set a cap that fixes
nothing.

## cap
`Pages.cap` and `Pages.setCap` from `mx_pages.js` — the one live reader and the
one writer (`ru_08`). `clip set <n>` applies a measured boundary through them.

If a measured boundary falls outside `CAP_MIN..CAP_MAX` it says so before
clamping: **if the measurement really was that number, the bounds are wrong, not
the measurement.**

## the boot fault
The first version imported `MeasureStore` from `mx_pages.js`, which has never
exported it. A missing named export is a **parse-time** error, so the AI console
barrel never assembled and the app died at boot with a `SyntaxError`.

Found on the device, on the first run, by Noon — after eight gates passed it.

**`check-clip-probe` read this file as text, and text cannot fail an import.**
Every claim it made was true of a file that could not load. `ru_06` in its purest
form: the check never executed the thing it checked.

`scripts/check-imports-resolve.mjs` was written for it — 486 modules, 2249
imports, 4/4 mutations, and the first mutation is this exact bug.

## unverified
Nothing here has run on the POCO. `clip caps` is the first command to run: it
decides which mode is even possible, and it is read-only.
