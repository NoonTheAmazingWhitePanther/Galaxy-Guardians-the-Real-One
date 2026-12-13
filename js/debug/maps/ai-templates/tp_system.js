// @role: test templates for POWER, MEMORY and the frame — the ones whose findings leave the repository. Two figures, never one: PRESENTER saving from the engine, DEVICE saving from the battery
/**
 * js/debug/maps/ai-templates/tp_system.js
 * ═══ TEST TEMPLATES — POWER, MEMORY AND THE FRAME ════════════════════════
 *
 * The system templates are the ones whose findings leave the repository.
 * `tp-power` is the measurement `docs/research/rs_01` SKIP 1.01 owes: the
 * skip ladder publishes a battery multiplier, and a 4x claim that measures
 * 1.4x would end the conversation. Two figures, never one — PRESENTER saving
 * from the engine, DEVICE saving from the battery.
 *
 */
export const TP_SYSTEM = [

  {
    id: 'tp-power', section: 'SYSTEM', glyph: '\uD83D\uDD0B',
    title: 'The skip ladder \u2014 what does a rung buy?',
    minutes: 8,
    blurb: 'Each rung of pulseHz measured for frames, ms and input feel. The BATTERY half of this cannot be measured from inside the page and must be read off the device.',
    needs: [
      'FIXED SCREEN BRIGHTNESS across every rung, or the biggest term in the measurement is moving.',
      'Airplane mode if you want the device figure to mean anything.',
      'Note the battery percentage BEFORE and AFTER. The page cannot read it and will not pretend to.',
      'Asking for 60 is not getting 60 \u2014 read the delivered fps, never the requested one.',
    ],
    eye: [
      'At 30Hz, is motion acceptable or is it judder?',
      'At 15Hz, does a TAP still feel responsive? Latency rises with the skip and is felt before it is seen.',
      'Which is the lowest rung you would actually ship to a stranger?',
    ],
    script: [
      'reset', 'spawn 40', 'warm', 'floor 4 30',
      'knob pulseHz 120', 'probe 300', 'avg 8 3 4', 'bands',
      'knob pulseHz 60', 'probe 300', 'avg 8 3 4', 'bands',
      'knob pulseHz 30', 'probe 300', 'avg 8 3 4', 'bands',
      'knob pulseHz 15', 'probe 300', 'avg 8 3 4', 'bands',
      'knob pulseHz auto', 'tree 12',
    ],
  },

  {
    id: 'tp-memory', section: 'SYSTEM', glyph: '\uD83E\uDDF1',
    title: 'Memory \u2014 who is renting what',
    minutes: 3,
    blurb: 'The field ledger, the smoothing bill and the star atlas budget, at zero load and under it. GG435 found 4204KB reclaimable where the todo said 360KB \u2014 understated twelvefold.',
    needs: [
      'BOTH LOADS. An idle renter that costs nothing at zero bodies and 2ms at 140 is invisible in either reading alone.',
      'the sun atlas baked \u2014 draw at least one frame before reading, or its sheets read as 0KB',
    ],
    eye: [
      'Nothing here needs an eye. It is arithmetic over declared sizes.',
    ],
    script: [
      'reset', 'probe 60',
      'ledger', 'smooth', 'stars', 'fidelity anim',
      'spawn 150', 'warm', 'probe 60',
      'ledger', 'smooth', 'coverage',
     
    ],
  },

  {
    id: 'tp-frame', section: 'SYSTEM', glyph: '\u23F1\uFE0F',
    title: 'The whole frame \u2014 lag, js, gap',
    minutes: 4,
    blurb: 'Where the frame actually goes, and whether the lag is ours or the browser\u2019s. Canvas2D calls only RECORD; the rasterizer runs downstream of every timer we own, and `bands` is the only thing that sees it.',
    needs: [
      'run at TWO loads \u2014 a floor that does not move with load is the compositor wall, not the JS wall (\u00a718)',
      '`coverage` beside it, or a parent\u2019s unaccounted time reads as a child\u2019s cost',
    ],
    eye: [
      'Does the picture STUTTER at a rate the numbers do not explain?',
      'If js is small and gap is large, the answer is not in JavaScript at all.',
    ],
    script: [
      'reset', 'floor 4 30', 'probe 240', 'bands', 'coverage', 'tree 12',
      'spawn 140', 'warm', 'probe 240', 'bands', 'coverage', 'tree 12',
      'avg 8 3 4',
    ],
  },

  {
    id: 'tp-boot', section: 'SYSTEM', glyph: '\uD83D\uDEAA',
    title: 'Boot state \u2014 is this the engine we think it is?',
    minutes: 2,
    blurb: 'The five-minute check before any session of measuring. Residue, scale, layout, both self-tests. Run it FIRST or a stuck MANUAL knob poisons everything after it.',
    needs: [
      'nothing \u2014 this is the template that establishes what the others need',
    ],
    eye: [
      'Does the scene look the way it looked last session? An engine that changed silently is what this catches.',
    ],
    script: [
      'residue', 'residue purge', 'reset',
      'sim', 'layout', 'scale',
      'probe 120',
      'fidelity test', 'fidelity anim',
      'floor 4 30', 'stamp',
    ],
  },
];

export default TP_SYSTEM;
