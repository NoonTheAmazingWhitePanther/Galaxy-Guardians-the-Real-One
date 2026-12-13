// → rc_load.md#file
// @role: THE LOAD LADDER — everything measured before this was at ZERO BODIES. These put soft bodies in a soft-body engine
export const LOAD = [
  // → rc_load.md#load
  {
    id: 'load-ladder', title: 'Load Ladder', glyph: '\uD83D\uDCC8', chip: false,
    blurb: 'Empty, then 200 / 500 / 1000 bodies. Warms the gravity grid at every rung before measuring — a cold grid reports the legacy fallback, not the engine.',
    script: [
      'reset',
      'probe 300 10',
      'coverage',
      'spawn 200',
      'warm 20',
      'probe 300 12',
      'coverage',
      'bands',
      'spawn 300',
      'warm 20',
      'probe 300 12',
      'coverage',
      'bands',
      'spawn 500',
      'warm 25',
      'probe 300 12',
      'coverage',
      'bands',
      'ledger',
    ],
  },

  {
    id: 'load-quick', title: 'Load Check (fast)', glyph: '\u26A1', chip: false,
    blurb: 'One rung at 300 bodies with a full read. Use this to sanity-check the spawn door before spending ten minutes on the ladder.',
    script: [
      'reset',
      'probe 240 10',
      'spawn 300',
      'warm 20',
      'probe 240 12',
      'coverage',
      'bands',
      'ledger',
    ],
  },

  {
    id: 'load-knobs', title: 'Load Knobs', glyph: '\uD83C\uDFCB\uFE0F', chip: false,
    blurb: 'The knobs that could only ever matter UNDER load \u2014 all of them read as noise on an empty scene.',
    script: [
      'spawn 400',
      'warm 20',
      'ab physicsSubsteps 1 8 240 12',
      'ab bodyFillBake 0 1 240 12',
      'ab billboardScale 0.25 1 240 12',
      'ab mapRuleSkip 1 8 240 12',
      'ab gravGridOn 0 1 240 12',
      'ab dormancyStage2 0 1 240 12',
      'ab springSoA 0 1 240 12',
      'ab cachePacked 0 1 240 12',
      'coverage',
      'ledger',
    ],
  },

];
