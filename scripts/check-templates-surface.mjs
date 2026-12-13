/**
 * scripts/check-templates-surface.mjs
 *
 * THE TEMPLATE GATE. Every line of every test template must be a verb that
 * exists and a knob that exists, and every template must declare what it
 * cannot decide.
 *
 * WHY THIS IS A GATE AND NOT A NICETY. A template is a promise that a run is
 * reproducible. A template referencing a verb that was renamed fails HALFWAY
 * THROUGH a nine-minute run on a hot device — the most expensive possible
 * moment to discover a typo, and the reading before the failure is then taken
 * on conditions nobody can reconstruct.
 *
 * THE EYE RULE IS ENFORCED HERE TOO. C.9.1: a template claiming everything in
 * it is machine-decidable has replaced verification with the appearance of it.
 * Every template must carry at least one `eye` entry — and a template that is
 * genuinely fully decidable says so IN an eye entry, which is a sentence a
 * human wrote and not an empty array nobody noticed.
 */
import '../scripts/_dom-shim.mjs';

const { TEMPLATES } = await import('../js/debug/maps/ma_ai-templates.js');
const { VERB }      = await import('../js/debug/ai/ai_util.js');
const { KNOBS }     = await import('../js/core/governor/gv_knobs.js');

const bad = [];
let lines = 0, eyes = 0, needs = 0, minutes = 0;

for (const t of TEMPLATES) {
  for (const f of ['id', 'section', 'title', 'blurb', 'minutes']) {
    if (t[f] === undefined) bad.push(`${t.id || '(no id)'}: missing "${f}"`);
  }
  if (!Array.isArray(t.eye) || t.eye.length === 0) {
    bad.push(`${t.id}: NO EYE ENTRIES. A template that decides everything has ` +
             `replaced verification with the appearance of it (C.9.1). If it ` +
             `really is fully decidable, say so in an eye entry.`);
  }
  if (!Array.isArray(t.needs) || t.needs.length === 0) {
    bad.push(`${t.id}: no preconditions. Say "nothing" explicitly if that is true.`);
  }
  eyes += t.eye?.length || 0;
  needs += t.needs?.length || 0;
  minutes += t.minutes || 0;

  for (const line of t.script || []) {
    lines++;
    const p = String(line).trim().split(/\s+/);
    if (!VERB[p[0]]) { bad.push(`${t.id}: unknown verb "${p[0]}"  \u2014  ${line}`); continue; }
    if ((p[0] === 'knob' || p[0] === 'curve') && p[1] && !(p[1] in KNOBS)) {
      bad.push(`${t.id}: unknown knob "${p[1]}"  \u2014  ${line}`);
    }
    if (p[0] === 'run') bad.push(`${t.id}: a template must not \`run\` a recipe \u2014 inline the lines instead.`);
    // ONE RUN, ONE ARTEFACT. The QUEUE appends the share line; a template that
    // arms it too would arm once per template and only the last would survive.
    if (VERB[p[0]] && VERB[p[0]].name === 'share') {
      bad.push(`${t.id}: a template must not arm the share \u2014 the queue owns the artefact.`);
    }
  }
}

const ids = TEMPLATES.map(t => t.id);
for (const id of ids) if (ids.filter(x => x === id).length > 1) bad.push(`duplicate id: ${id}`);

console.log('');
if (bad.length) {
  console.log('  \u2717 TEMPLATE SURFACE\n');
  for (const b of bad) console.log('      ' + b);
  console.log('');
  process.exit(1);
}
console.log(`  \u2713 ${TEMPLATES.length} templates \u00b7 ${lines} lines \u00b7 every verb and knob resolves`);
console.log(`     ${needs} preconditions \u00b7 ${eyes} eye items \u00b7 ~${minutes} min if all are queued`);
console.log('');
