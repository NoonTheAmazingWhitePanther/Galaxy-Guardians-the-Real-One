// @role: test templates for the RENDER section, and the file that defines what a template IS — a recipe plus `needs` (preconditions, printed before the run), `eye` (what no command can decide, printed after) and honest `minutes`. THE EYE COUNT MUST NEVER REACH ZERO
/**
 * js/debug/maps/ai-templates/tp_render.js
 * ═══ TEST TEMPLATES — THE RENDER SECTION ═════════════════════════════════
 *
 * A TEMPLATE IS A RECIPE THAT DECLARES ITS OWN LIMITS.
 *
 * A recipe is a list of commands. A template is a list of commands plus three
 * things a recipe never carried:
 *
 *   needs    the PRECONDITIONS. Run it without these and the numbers are
 *            about a different engine. Named in the output before the run,
 *            because §nr_01 "NAME THE PRECONDITIONS IN THE OUTPUT" exists
 *            precisely so a reading cannot be quoted out of its conditions.
 *
 *   eye      WHAT NO COMMAND CAN DECIDE. Printed at the END of the run as
 *            open questions. These are the C.9.1 EYE items, and they are the
 *            slot the overseer layer plugs into later: today a human answers
 *            them, tomorrow a screenshot does. **The count must never reach
 *            zero** — a template claiming everything is machine-decidable has
 *            replaced verification with the appearance of it.
 *
 *   minutes  an HONEST estimate, so a queue of templates can say what it is
 *            about to cost before it starts spending a hot device's budget.
 *
 */
export const TP_RENDER = [

  {
    id: 'tp-sun', section: 'RENDER', glyph: '\u2600\uFE0F',
    title: 'Sun \u2014 does count still cost?',
    minutes: 5,
    blurb: 'The phase atlases against the live path, then sweep the element counts. A flat slope at sunAtlas 1 is the whole claim.',
    needs: [
      'device rested \u2014 `floor` must read COLD or WARM, not HOT',
      'zero planets, so nothing physics-side moves between legs',
      'sunFlares / sunRays / sunGodRays / sunTentacles UNTOUCHED between legs \u2014 count is part of the atlas key, so changing one rebakes and you measure a bake instead of a draw',
    ],
    eye: [
      'At sunAtlas 1, does the sun still look right? Compare against the 0 leg.',
      'Any visible STEPPING in the ray fan, or in the tentacle loop?',
      'Does the tentacle loop visibly REPEAT? It is 96 ticks \u2014 about 1.6s.',
    ],
    script: [
      'reset', 'floor 4 30',
      'knob sunAtlas 0', 'probe 90', 'avg 8 3 4',
      'knob sunAtlas 1', 'probe 90', 'fidelity anim', 'avg 8 3 4',
      'curve sunTentacles 0 6 12 18 x3 f60',
      'curve sunRays 0 4 8 16 x3 f60',
      'knob sunAtlas auto', 'knob sunTentacles auto', 'knob sunRays auto',
      'tree 12',
    ],
  },

  {
    id: 'tp-stars', section: 'RENDER', glyph: '\u2728',
    title: 'Starfield \u2014 atlas budget vs look',
    minutes: 4,
    blurb: 'The star atlas was one of the four measured fps walls. Sweep count, frames and scale, and read the megabytes beside the milliseconds.',
    needs: [
      'zero planets \u2014 the starfield cost is load-independent and load only adds noise',
      '`stars` read once BEFORE the sweep, so the granted-vs-requested gap is on record',
    ],
    eye: [
      'At the cheapest rung, is the sky still convincing or is it obviously sparse?',
      'Does twinkle read as alive or as flicker?',
    ],
    script: [
      'reset', 'stars', 'floor 4 30',
      'curve starCount 40 80 160 x3 f60',
      'curve starFrames 4 12 24 x3 f60',
      'curve starImages 1 2 3 x3 f60',
      'stars', 'knob starCount auto', 'knob starFrames auto', 'knob starImages auto',
      'tree 12',
    ],
  },

  {
    id: 'tp-resolution', section: 'RENDER', glyph: '\uD83D\uDD32',
    title: 'Resolution \u2014 blit-bound or fill-bound?',
    minutes: 4,
    blurb: 'GG435 measured render as BLIT-bound, not fill-bound: 4x the pixels moved drawAll by -1.1%. Re-derive it, and find the wall above 1.',
    needs: [
      'the buffer size printed by `sim` before and after \u2014 a resolution claim with no buffer figure beside it is unverifiable',
      'renderScale 2 is a known cliff (+23.28ms). Expect the curve to break there; that is the finding, not a fault',
    ],
    eye: [
      'At renderScale 0.5, is the world visibly soft, or is it free quality?',
      'Does the GUI stay crisp while the world drops? It should \u2014 the split is the point.',
    ],
    script: [
      'reset', 'sim', 'floor 4 30',
      'curve renderScale 0.25 0.5 1 x3 f60',
      'knob renderScale 2', 'probe 120', 'knob renderScale auto',
      'sim', 'bands', 'tree 12',
    ],
  },

  {
    id: 'tp-path', section: 'RENDER', glyph: '\uD83D\uDD00',
    title: 'Render path \u2014 the shootout',
    minutes: 4,
    blurb: 'HARDWARE FULL vs SOFTWARE FULL vs SOFTWARE DIVIDED, and the accumulator modes beside them. The divided reading only means something WITH MOTION in the scene.',
    needs: [
      'MOTION IN THE SCENE. A divided renderer wins on a still picture and tears on a moving one, so a still-scene reading proves nothing about the case that breaks it.',
      'the starfield scrolling \u2014 leave starScrollSpeed at AUTO',
    ],
    eye: [
      'On SOFTWARE DIVIDED with the starfield moving: any diagonal tearing?',
      'Do different regions of the screen show different moments in time?',
      'Is the phosphor trail continuous, or does it break at region seams?',
    ],
    script: [
      'reset', 'spawn 40', 'floor 4 30',
      'pixels', 'probe 120', 'bands',
      'curve accumMode 0 1 2 x3 f60',
      'knob accumMode auto', 'tree 12',
    ],
  },
];

export default TP_RENDER;
