# tp_input.js

## file

Test templates for the INPUT section — the first section whose eye questions are about a body part,
not a screen. One template: `tp-touch-coverage`.

## why

Touch capability cannot be answered by a script pretending to be a finger. A synthetic sweep aimed at
its own regions produces a clean, confident, wrong result — every region reports Yes, because a script
never misses the corner its own loop was aimed at. The point of the capture is to record where a REAL
hand goes when it is not trying to hit anything in particular, which is precisely the thing a script
cannot fake.

The verdict math — clustering real points into regions, jittered re-tap timing, four-state
classification — is proven headlessly in `scripts/check-touch-probe.mjs`. This template is the other
half: the one no gate can run, because no gate has a thumb.

## needs

A real hand, the real device, and at least three genuinely separate areas touched during the capture
window — a cluster under `MIN_CLUSLTER` (3, `tc_routes.js`) is dropped rather than reported, so a
capture spent testing the app instead of using it reports nothing to test.

## manual

Stamped by the barrel — `ma_ai-templates.md#manual`.
