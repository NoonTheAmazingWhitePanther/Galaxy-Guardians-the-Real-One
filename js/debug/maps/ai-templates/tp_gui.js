// @role: test templates for the GUI section — the most `eye` items, and that is honest. PICTURE is the failure kind no gate here touches: renderMode has a knob, a button, a row and a verb all agreeing, and no renderer reads it
/**
 * js/debug/maps/ai-templates/tp_gui.js
 * ═══ TEST TEMPLATES — THE GUI SECTION ════════════════════════════════════
 *
 * THESE ARE THE TEMPLATES WITH THE MOST `eye` ITEMS, AND THAT IS HONEST.
 *
 * The GUI is where W.CHECKUP's fourth failure kind lives — PICTURE — and it
 * is the one no gate in this repository touches. `renderMode` has a knob, a
 * button, a panel row and a console verb, all agreeing with each other, and
 * no renderer reads it. Every static check passes it. Only a picture catches
 * it, so these templates ask for pictures and say so.
 *
 * THE OTHER HONEST WARNING: the GUI has no draw-call counter. DrawCallCounter
 * wraps seven passes and every one is the WORLD. So `tp-gui-cost` measures a
 * DELTA in frame time and cannot yet attribute it. That is W.GUI60 T0 and it
 * is not built.
 *
 */
export const TP_GUI = [

  {
    id: 'tp-gui-cost', section: 'GUI', glyph: '\uD83D\uDDA5\uFE0F',
    title: 'GUI cost \u2014 panels open vs shut',
    minutes: 5,
    blurb: 'Opening the Panels page drops fps and nobody knows by how much or why. This measures the delta. It CANNOT yet attribute it \u2014 the GUI has no draw-call counter.',
    needs: [
      'ZERO PLANETS. The whole point is that this cost is load-independent.',
      'the same orientation for both legs \u2014 layout books differ per orientation and so does the widget census',
    ],
    eye: [
      'With panels tiled, is anything OVERLAPPING or off-screen?',
      'Does any panel show a stale number \u2014 one that does not move when the thing it names moves?',
      'Is any panel drawing OUTSIDE its own rectangle?',
    ],
    script: [
      'reset', 'layout', 'floor 4 30',
      'panels reset', 'avg 8 3 4',
      'panels show', 'panels scale 0.7', 'panels tile', 'layout', 'avg 8 3 4',
      'panels reset', 'avg 8 3 4',
      'bands', 'tree 12',
    ],
  },

  {
    id: 'tp-knob-wiring', section: 'GUI', glyph: '\uD83D\uDD0D',
    title: 'Knob wiring \u2014 which promises are empty?',
    minutes: 6,
    blurb: 'A knob is a promise that something downstream is listening. `sweep` checks the promise instead of trusting the panel that draws it. renderMode is the standing proof that a knob can have four layers of GUI and no renderer.',
    needs: [
      'a rested device \u2014 sweep uses short samples and a hot floor swallows small effects',
      'read the result as THREE outcomes, not two: not wired / not reachable in this mode / genuinely free',
    ],
    eye: [
      'For every knob sweep calls DEAD: move it by hand and watch the screen. Does ANYTHING change visually?',
      'A knob that changes pixels but not milliseconds is correctly reported dead by a timing sweep and is NOT dead.',
    ],
    script: [
      'reset', 'floor 4 30',
      'sweep sun', 'sweep star', 'sweep trail', 'sweep grav',
      'residue',
    ],
  },

  {
    id: 'tp-orientation', section: 'GUI', glyph: '\uD83D\uDD04',
    title: 'Orientation \u2014 nothing may be lost',
    minutes: 3,
    blurb: 'Separate layout books per orientation (\u00a737 THE ORIENTATION LAW). Run, rotate the phone, run again. The two blocks should DIFFER and nothing should vanish.',
    needs: [
      'A HUMAN OR THE OVERSEER MUST ROTATE THE DEVICE between the two halves. This is the one template that cannot run unattended today.',
      'the same widgets placed before and after \u2014 note the census count from the first `layout`',
    ],
    eye: [
      'After rotating: is EVERY widget still present? Compare the two census counts.',
      'Is anything now off-screen, overlapping, or clipped at an edge?',
      'Did the debug door move? It is not allowed to.',
    ],
    script: [
      'layout', 'probe 120', 'avg 6 2 3',
      'js "ROTATE THE DEVICE NOW, then run the second half"',
      'layout', 'probe 120', 'avg 6 2 3',
     
    ],
  },
];

export default TP_GUI;
