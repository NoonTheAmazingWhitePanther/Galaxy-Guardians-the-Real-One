// @role: test templates for the INPUT section — touch route capture and coverage, the first section whose eye questions are about a body part, not a screen
/**
 * js/debug/maps/ai-templates/tp_input.js
 * ═══ TEST TEMPLATES — THE INPUT SECTION ═══════════════════════════════════
 *
 * ONE TEMPLATE, AND WHY IT NEEDS A PERSON'S WHOLE HAND.
 *
 * `tp-touch-coverage` cannot be run by a script pretending to be a finger.
 * `needs` says so first, because a synthetic sweep would produce a clean,
 * confident, wrong result — every region Yes, because a script never misses
 * the corner its own loop is aimed at. The point of the capture is to record
 * where a REAL hand goes when it isn't trying to hit anything in particular.
 *
 * The verdict math — clustering, jitter, classification — is proven in
 * scripts/check-touch-probe.mjs, headlessly, in Node. This template is the
 * other half: the one no gate can run, because no gate has a thumb.
 */
export const TP_INPUT = [

  {
    id: 'tp-touch-coverage', section: 'INPUT', glyph: '\uD83D\uDC46',
    title: 'Touch coverage \u2014 where does a real hand actually go?',
    minutes: 4,
    blurb: 'Records real pointer routes for a short capture window, divides the screen into regions from where you actually touched (not a guessed grid), then re-taps each region at randomized human-like timing and reports Yes/No/Maybe/Skip per region.',
    needs: [
      'A REAL HAND, NOT A SCRIPT. A synthetic sweep aimed at its own regions cannot discover a dead zone \u2014 it never touches anywhere it wasn\u2019t already going to. The capture is worthless if the eleven seconds are spent trying to test the app instead of just using it.',
      'the device this is run on, not a desktop preview \u2014 pointerType and hit geometry both differ, and a passing capture on a mouse says nothing about a thumb',
      'at least three genuinely separate areas touched, or every cluster falls under MIN_CLUSTER and the capture reports nothing to test',
    ],
    eye: [
      'A region reporting Yes on every synthetic tap can still feel wrong under a real thumb \u2014 dispatched taps skip hover, and skip the felt latency between contact and response. Does anything marked Yes feel slow or uncertain by hand?',
      'Is there a place you tried to touch during normal use that never got a marker at all \u2014 not Maybe, not No, just absent? That is a region under MIN_CLUSTER, and the capture window may have been too short there.',
      'Do the Maybe regions cluster somewhere specific \u2014 an edge, a corner near the case, a spot under a panel \u2014 or are they scattered with no pattern? A pattern is a hardware or layout finding; scatter is probably capture noise.',
    ],
    script: [
      'touch capture 8', 'touch probe', 'touch report',
    ],
    // NOTE: the console splits a script line on spaces before dispatch, so
    // 'touch capture 8' arrives as verb 'touch', args ['capture','8'] — one
    // cmd_touch entry point, matching cmd_bytes' own convention.

  },

];

export default TP_INPUT;
