// → ma_ai-templates.md#file
// @role: THE TEMPLATE BOOK — a recipe that knows what it CANNOT answer. `needs` prints the preconditions BEFORE the run, because a reading quoted without its conditions is not a reading, and this project has paid for that twice

import { TP_RENDER }  from './ai-templates/tp_render.js';
import { TP_PHYSICS } from './ai-templates/tp_physics.js';
import { TP_GUI }     from './ai-templates/tp_gui.js';
import { TP_SYSTEM }  from './ai-templates/tp_system.js';
import { TP_INPUT }   from './ai-templates/tp_input.js';

/* → ma_ai-templates.md#manual
 * THE MANUAL FOR A TEMPLATE IS ITS DECLARING FILE'S SIBLING, AND THIS IS THE
 * ONE PLACE THAT KNOWS WHICH FILE THAT IS.
 *
 * A history row can say WHAT was run and WHAT it cost; it could not say where
 * the test is written down. The obvious fix derives the path from the section
 * name — RENDER -> tp_render.md — and that is a rename waiting to orphan: a
 * section retitled in the book silently starts pointing at a file that does
 * not exist, with no error and every gate green (ru_11).
 *
 * The barrel already imports each part by path, so it is the only place where
 * "which file did this template come from" is a FACT rather than a guess. It is
 * stamped here, once, at assembly.
 *
 * ru_09 GUARANTEES THE TARGET EXISTS. Every .js has a .md sibling, so no
 * lookup, no existence check and no second list is needed — the manual is the
 * source path with one letter changed. */
const stamp = (list, file) =>
  list.map(t => ({ ...t, manual: `js/debug/maps/ai-templates/${file}.md` }));

// → ma_ai-templates.md#templates
export const TEMPLATES = [
  ...stamp(TP_RENDER,  'tp_render'),
  ...stamp(TP_PHYSICS, 'tp_physics'),
  ...stamp(TP_GUI,     'tp_gui'),
  ...stamp(TP_SYSTEM,  'tp_system'),
  ...stamp(TP_INPUT,   'tp_input'),
];

export const TEMPLATE = Object.fromEntries(TEMPLATES.map(t => [t.id, t]));

// → ma_ai-templates.md#sections
export const SECTIONS = (() => {
  const out = {};
  for (const t of TEMPLATES) (out[t.section] ||= []).push(t);
  return out;
})();

// → ma_ai-templates.md#queueminutes
export const queueMinutes = (ids) =>
  ids.reduce((a, id) => a + (TEMPLATE[id]?.minutes || 0), 0);

export default TEMPLATES;
