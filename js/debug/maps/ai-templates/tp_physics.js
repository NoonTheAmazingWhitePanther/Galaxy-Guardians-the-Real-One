// @role: test templates for the PHYSICS section — the sharpest preconditions in the book. A cold gravity grid puts every particle on the legacy road and reports 100% exact, which is entirely true and entirely misleading
/**
 * js/debug/maps/ai-templates/tp_physics.js
 * ═══ TEST TEMPLATES — THE PHYSICS SECTION ════════════════════════════════
 *
 * See tp_render.js for what a template is and why it carries `needs` and
 * `eye`. The physics templates are the ones with the sharpest preconditions:
 * a cold gravity grid puts every particle on the legacy road, which reports
 * 100% exact and is entirely true and entirely misleading.
 *
 */
export const TP_PHYSICS = [

  {
    id: 'tp-fidelity', section: 'PHYSICS', glyph: '\u2696\uFE0F',
    title: 'Fidelity \u2014 is the physics real?',
    minutes: 5,
    blurb: 'Prove the counters, then read the register at three loads. The self-test must show 0 FAIL before any number here is believed.',
    needs: [
      'debug master open, OR a stat widget placed \u2014 the counters are gated and report UNKNOWN when off',
      '`warm` before every loaded reading \u2014 a cold grid puts every particle on the legacy road and reports 100% exact, which is true and misleading',
    ],
    eye: [
      'Nothing. This template is fully machine-decidable, which is why it is the one to run first.',
    ],
    script: [
      'reset', 'fidelity test', 'fidelity',
      'spawn 60', 'warm', 'fidelity test', 'fidelity',
      'spawn 80', 'warm', 'fidelity', 'fidelity raw',
      'tree 12',
    ],
  },

  {
    id: 'tp-gravity', section: 'PHYSICS', glyph: '\uD83C\uDF11',
    title: 'Gravity \u2014 the near ring, cost AND accuracy',
    minutes: 6,
    blurb: 'gravGridNear is called the largest lever on the 54% and has NEVER been read \u2014 two attempts both fell under the floor. The register now answers the accuracy half for the first time.',
    needs: [
      'A COLD DEVICE. Both previous attempts died under the noise floor. Run this FIRST in a session or after a `rest`.',
      '`floor` must read COLD. If it reads HOT the run is wasted \u2014 stop and rest.',
      '`warm` after every knob change: the near ring only exists on the grid road.',
    ],
    eye: [
      'Do orbits look stable at gravGridNear 0, or do bodies visibly jitter?',
      'At the cheapest rung, does anything drift that should not?',
    ],
    script: [
      'reset', 'spawn 140', 'warm', 'floor 4 30',
      'knob gravGridNear 0', 'warm', 'fidelity', 'avg 8 3 4',
      'knob gravGridNear 2', 'warm', 'fidelity', 'avg 8 3 4',
      'knob gravGridNear 4', 'warm', 'fidelity', 'avg 8 3 4',
      'knob gravGridNear auto', 'tree 12',
    ],
  },

  {
    id: 'tp-collisions', section: 'PHYSICS', glyph: '\uD83D\uDCA5',
    title: 'Collisions \u2014 what is the 2ms buying?',
    minutes: 4,
    blurb: 'collisionsResolved read 0 at both 100 and 140 bodies while the phase cost 1.07 and 1.92ms. The pair denominators say where it went. collisionsTunnelRisk gates any stride.',
    needs: [
      'ENOUGH BODIES THAT THINGS ACTUALLY TOUCH. At 140 scattered bodies nothing collides and every counter honestly reads zero.',
      'the counters live \u2014 same gate as tp-fidelity',
    ],
    eye: [
      'Do bodies pass THROUGH each other at any point? That is what tunnel risk estimates and cannot prove.',
      'Do collisions look elastic, or do bodies stick?',
    ],
    script: [
      'reset', 'spawn 260', 'warm', 'probe 240 15',
      'fidelity', 'fidelity raw', 'avg 8 3 4',
      'tree 12',
    ],
  },

  {
    id: 'tp-fidelity-knobs', section: 'PHYSICS', glyph: '\uD83C\uDF9A\uFE0F',
    title: 'The three undeclared fidelity knobs',
    minutes: 6,
    blurb: 'springFastLen, sunGravMap and cacheFarCluster each silently change what the physics MEANS, and none of them ever said so on screen. The register names the trade while the knob moves.',
    needs: [
      'the register live, or every leg reports UNKNOWN and the run says nothing',
      '`warm` after each change \u2014 all three touch the gravity road',
    ],
    eye: [
      'With springFastLen 1, do soft bodies deform differently under STRAIN? It is exact at rest and degrades under load, so a resting body proves nothing.',
      'With sunGravMap 0, do orbits change shape or only cost?',
    ],
    script: [
      'reset', 'spawn 140', 'warm', 'floor 4 30',
      'knob springFastLen 1', 'fidelity', 'avg 8 3 4', 'knob springFastLen auto',
      'knob sunGravMap 0', 'warm', 'fidelity', 'avg 8 3 4', 'knob sunGravMap auto',
      'knob cacheFarCluster 0', 'warm', 'fidelity', 'avg 8 3 4', 'knob cacheFarCluster auto',
      'tree 12',
    ],
  },
];

export default TP_PHYSICS;
