// → rc_core.md#file
// @role: the recipes that answer a question about the engine as it stands — baseline, the two walls, the field audit, the quality presets, the knob checkups
export const CORE = [

  // → rc_core.md#core
  {
    id: 'baseline', title: 'Baseline Report', glyph: '\uD83D\uDCCB', chip: false,
    blurb: 'The standard block to paste back to a collaborator: frames, vsync split, buffers, fields, top probes.',
    script: [
      'layout',
      'sim',
      'probe 180',
    ],
  },

  {
    id: 'two-walls', title: 'The Two Walls', glyph: '\uD83E\uDDF1', chip: false,
    blurb: 'Measure at ZERO bodies, then under load. A floor that does not move with load is the compositor wall, not the JS wall.',
    script: [
      'reset',
      'probe 240',
      'spawn 200',
      'probe 240',
      'bands',
      'tree 10',
    ],
  },

  {
    id: 'field-audit', title: 'Field Audit (PRIME 2)', glyph: '\uD83D\uDD32', chip: false,
    blurb: 'Do the physics field grids bleed at zero load? Ledger at empty, then under load. Idle renters should cost nothing.',
    script: [
      'reset',
      'ledger',
      'probe 120',
      'spawn 150',
      'ledger',
      'probe 120',
    ],
  },

  {
    id: 'panel-parade', title: 'Panel Parade', glyph: '\uD83C\uDF9B\uFE0F', chip: false,
    blurb: 'Every debug panel at one uniform size, tiled across the screen in order — see the whole instrument wall at once.',
    script: [
      'panels show',
      'panels scale 0.7',
      'panels tile',
    ],
  },

  {
    id: 'full-quality', title: 'Full Quality', glyph: '\uD83D\uDC8E', chip: false,
    blurb: 'Everything on, native resolution. The ceiling — what the scene looks like when nothing is being saved.',
    script: [
      'knob renderScale 1',
      'knob guiScale 1',
      'knob sunGlow 1',
      'knob sunRays 1',
      'knob sunHalos 1',
      'knob sunFlares 1',
      'knob sunGodRays 1',
      'knob sunTentacles 1',
      'knob trailEnabled 1',
      'knob starCount 160',
      'knob starImages 3',
      'knob starFrames 24',
      'knob starFieldScale 1',
      'knob novaMaxActive 8',
      'probe 180',
    ],
  },

  {
    id: 'lowest-quality', title: 'Lowest Quality', glyph: '\uD83E\uDEB6', chip: false,
    blurb: 'The floor. Everything optional off, resolution down. Whatever cost SURVIVES this is structural, not decorative.',
    script: [
      'knob renderScale 0.5',
      'knob guiScale 0.75',
      'knob sunGlow 0',
      'knob sunRays 0',
      'knob sunHalos 0',
      'knob sunFlares 0',
      'knob sunGodRays 0',
      'knob sunTentacles 0',
      'knob trailEnabled 0',
      'knob starCount 24',
      'knob starImages 1',
      'knob starFrames 8',
      'knob starFieldScale 0.5',
      'knob novaMaxActive 1',
      'probe 180',
    ],
  },

  {
    id: 'quality-restore', title: 'Release to AUTO', glyph: '\u267B\uFE0F', chip: false,
    blurb: 'Hand every quality knob back to the governors. Run this after a preset so THE AUTOMATIC can steer again.',
    script: [
      'knob renderScale auto',
      'knob guiScale auto',
      'knob sunGlow auto',
      'knob sunRays auto',
      'knob sunHalos auto',
      'knob sunFlares auto',
      'knob sunGodRays auto',
      'knob sunTentacles auto',
      'knob trailEnabled auto',
      'knob starCount auto',
      'knob starImages auto',
      'knob starFrames auto',
      'knob starFieldScale auto',
      'knob novaMaxActive auto',
      'knob pulseHz auto',
    ],
  },

  {
    id: 'eye-aid', title: 'Eye Aid', glyph: '\uD83D\uDC41\uFE0F', chip: false,
    blurb: 'Bigger type, crisp UI, motion calmed. For long sessions, small screens, and anyone the flicker bothers.',
    script: [
      'knob guiScale 1',
      'knob psOverall 1.35',
      'knob psFont 1.3',
      'knob psMinFont 1.3',
      'knob updFontPx 15',
      'knob starTwinkleSpeed 0',
      'knob starScrollSpeed 0',
      'knob sunPulse 0',
      'knob updHoldMs 4000',
    ],
  },

  {
    id: 'force-60', title: 'Force 60 FPS', glyph: '\u26A1', chip: false,
    blurb: 'Pin the Render Pulse to 60Hz and measure what the device ACTUALLY delivered. Asking for 60 is not getting 60.',
    script: [
      'knob pulseHz 60',
      'probe 300',
      'tree 8',
    ],
  },

  {
    id: 'knob-checkup', title: 'Knob Checkup', glyph: '\uD83D\uDD0D', chip: false,
    blurb: 'Sweep every knob low and high and report which ones changed NOTHING — a knob that moves no pixels and no ms is dead wiring.',
    script: [
      'sweep',
    ],
  },

  {
    id: 'knob-checkup-render', title: 'Knob Checkup — Render', glyph: '\uD83D\uDD0E', chip: false,
    blurb: 'The same wiring test, narrowed to the render family. Faster, and the family most likely to hide a dead knob.',
    script: [
      'sweep star',
      'sweep sun',
      'sweep trail',
    ],
  },

  {
    id: 'fidelity-check', title: 'Fidelity Suite', glyph: '\uD83E\uDDEA', chip: true,
    blurb: 'Prove the counters work, then read the register at zero, 60 and 140 bodies. The self-test must show 0 FAIL before any number here is believed.',
    script: [
      'reset',
      'fidelity test',
      'fidelity',
      'spawn 60',
      'warm',
      'fidelity test',
      'fidelity',
      'spawn 80',
      'warm',
      'fidelity',
      'fidelity raw',
          'share brief',
],
  },

  {
    id: 'fidelity-now', title: 'Fidelity Now', glyph: '\u2696\uFE0F', chip: true,
    blurb: 'Self-test then register against the world exactly as it stands. Disturbs nothing \u2014 no reset, no spawn.',
    script: [
      'fidelity test',
      'fidelity',
          'share',
],
  },

  {
    id: 'anim-check', title: 'Animation Queue', glyph: '\uD83C\uDFAC', chip: true,
    blurb: 'Prove the animation queue and the sun phase atlases, then A/B the sun with the atlas off vs on. COLD means still computing; WARM means playing back.',
    script: [
      'reset',
      'probe 120',
      'fidelity anim',
      'knob sunAtlas 0',
      'probe 60',
      'avg 8 3 4',
      'knob sunAtlas 1',
      'probe 60',
      'fidelity anim',
      'avg 8 3 4',
      'tree 12',
          'share brief',
],
  },

  {
    id: 'sun-count-curve', title: 'Sun: does count matter?', glyph: '\u2600\uFE0F', chip: false,
    blurb: 'Sweep tentacles and rays. Steep slope = per-element gradient building. Flat = the atlas did its job and count is free.',
    script: [
      'reset',
      'warm',
      'curve sunTentacles 0 6 12 18 x3 f60',
      'curve sunRays 0 4 8 16 x3 f60',
      'fidelity anim',
          'share brief',
],
  },

  {
    id: 'rotation-check', title: 'Rotation Check', glyph: '\uD83D\uDD04', chip: false,
    blurb: 'Report the live orientation book and grid. Run it, rotate the phone, run it again — the two blocks should differ and NOTHING should be lost.',
    script: [
      'layout',
      'probe 120',
    ],
  },

];
