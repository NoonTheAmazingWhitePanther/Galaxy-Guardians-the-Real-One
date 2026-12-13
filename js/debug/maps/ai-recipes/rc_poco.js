// → rc_poco.md#file
// @role: THE POCO SESSION — the queued device tests as taps, because a test that is hard to run is a test that gets reasoned about instead
export const POCO = [

  // → rc_poco.md#poco

  {
    id: 'honest-baseline', title: 'The Honest Baseline', glyph: '\uD83D\uDCCF', chip: false,
    blurb: 'Purge the residue, then read a clean engine empty and at 300. Run this BEFORE any other measurement - the project has never had one.',
    script: [
      'residue',
      'residue purge',
      'residue',
      'reset',
      'warm 240',
      'probe 300 12',
      'coverage',
      'bands',
      'spawn 300',
      'warm 240',
      'probe 300 12',
      'coverage',
      'bands',
      'ledger',
    ],
  },

  {
    id: 'trail-test', title: 'The Trail Test (30 seconds)', glyph: '\u2728', chip: false,
    blurb: 'One A/B at ZERO bodies. If the floor moves, the compositor wall is the trail surface and half the search space closes. The cheapest decisive test on the board.',
    script: [
      'reset',
      'probe 240 10',
      'ab trailEnabled 0 1 240 10',
      'ab trailGlowDepth 0 8 240 10',
      'bands',
      'tree 10',
    ],
  },

  {
    id: 'gravity-near', title: 'Gravity: the Near Ring', glyph: '\uD83C\uDF11', chip: false,
    blurb: 'physics.tick.gravity measured 133.8ms of a 247ms frame at 300 bodies, and gravGridNear looks like ~90ms of it. Warms first - a cold grid measures the legacy fallback.',
    script: [
      'spawn 300',
      'warm 240',
      'probe 240 12',
      'coverage',
      'ab gravGridNear 0 1 100 15',
      'ab gravGridOn 0 1 100 15',
      'bands',
      'tree 12',
    ],
  },

  {
    id: 'grid-pitch', title: 'Grid Pitch Sweep', glyph: '\uD83D\uDD33', chip: false,
    blurb: 'gravGridCols sits at 76 because residue pinned it there, not because anything measured it. Three steps under load - and 128 is the ONE GRID candidate.',
    script: [
      'spawn 300',
      'warm 240',
      'ab gravGridCols 76 128 200 15',
      'ab gravGridCols 128 192 200 15',
      'ab gravGridCols 192 256 200 15',
      'coverage',
      'ledger',
    ],
  },

  {
    id: 'atlas-blit', title: 'The Blit Wall', glyph: '\uD83D\uDDBC\uFE0F', chip: false,
    blurb: 'dotatlas.draw ran 264 calls/frame at 0.237ms each - roughly 50x what a blit should cost. Four suspects, one command.',
    script: [
      'spawn 300',
      'warm 240',
      'probe 240 12',
      'ab billboardScale 0.25 1 200 12',
      'ab renderScale 0.5 1 200 12',
      'ab bodyFillBake 0 1 200 12',
      'coverage',
      'bands',
      'tree 12',
    ],
  },

  {
    id: 'render-path', title: 'The Render Path Shootout', glyph: '\u2696\ufe0f', chip: false,
    blurb: 'drawImage vs the pixel verse, at three body counts, on THIS device. One tap decides whether software emulation is a renderer or a research note.',
    script: [
      'pixels 10',
      'pixels 30',
      'pixels 100',
      'scale',
    ],
  },

  {
    id: 'tour', title: 'Show Me Everything', glyph: '\uD83C\uDF93', chip: false,
    blurb: 'The guided tour: every command list this engine can print. Start here if you have never used this box.',
    script: [
      'help',
      'buttons',
      'knobs',
      'recipes',
    ],
  },
];
