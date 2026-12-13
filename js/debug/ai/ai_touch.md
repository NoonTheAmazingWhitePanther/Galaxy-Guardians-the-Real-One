# ai_touch.js

## file

The `touch` verb — capture, probe, report. Wraps `TouchRoutes` and `TouchProbe` for the console; owns
no clustering or jitter math of its own.

## why

Three commands, one each for record / re-test / read. `touch capture 8` opens an 8-second window on
the real canvas and records real pointerdown events. `touch probe` divides what was recorded into
regions and re-taps each one at jittered timing. `touch report` prints the last verdict without
re-running anything — a person re-reading a result a minute later shouldn't have to sit through
another capture window.

This file owns no math. Clustering is `tc_routes.js`, jitter and classification are `tc_probe.js`,
both proven headlessly in `scripts/check-touch-probe.mjs`. What lives here is the console's own job —
words, formatting, and where the synthetic tap actually goes on a live canvas, which a Node gate has no
DOM to provide.

## dispatch

A dispatched event is not a claim of success. `tap()` fires the same `pointerdown` the real door
listens for and reports true only if nothing threw — it cannot know whether anything downstream
reacted the way a real touch would. That gap is why `eye` exists on `tp-touch-coverage`.
