// Live surface check for the ma_ai-recipes.js split (GG438), DATA TABLE.
// The failure mode is not a missing member — it is a REORDERED table. Recipe
// order is calendar order, and the POCO section says so in its own comment:
// run 'honest-baseline' first or the record gets contaminated again.
import { mod, origin, report } from './lib/split-origin.mjs';
const O = origin('recipes', null);

/* THIS ONE SKIPS WHOLE, and that is a verdict rather than a shortcut.
 * Every claim below compares the ORIGINAL's behaviour to the split's —
 * A.hitTest against B.hitTest, A's ids against B's. There is no half that
 * survives losing A, unlike the gates whose rebinding tests exercise the
 * split alone. With the original gone the question cannot be put at all,
 * so the gate says so once and exits clean: a SKIP is not a finding, and
 * dressing it as a PASS or a FAIL would be a lie in either direction. */
if (!O.ok) {
  report([], [], [`this check compares the original's behaviour to the split's, so none of it survives without the original \u2014 ${O.why}`]);
  process.exit(0);
}

const A = await import(O.url);
const B = await import(mod('js/debug/maps/ma_ai-recipes.js'));
const bad = [], ok = [];

const ia = A.RECIPES.map((r) => r.id), ib = B.RECIPES.map((r) => r.id);
if (ia.length !== ib.length) bad.push(`recipe count ${ia.length} → ${ib.length}`);
else ok.push(`${ib.length} recipes`);
if (ia.join('|') !== ib.join('|')) {
  bad.push('ORDER CHANGED — this is calendar order, not a list');
  for (let i = 0; i < ia.length; i++) if (ia[i] !== ib[i]) { bad.push(`  first divergence at ${i}: ${ia[i]} vs ${ib[i]}`); break; }
} else ok.push('order identical, recipe for recipe');
if (JSON.stringify(A.RECIPES) !== JSON.stringify(B.RECIPES)) bad.push('a recipe body differs');
else ok.push('every recipe deep-equal');

if (Object.keys(A.RECIPE).join() !== Object.keys(B.RECIPE).join()) bad.push('RECIPE index differs');
else ok.push(`RECIPE index ${Object.keys(B.RECIPE).length} ids, derived from the concatenation`);
if (A.CHIPS.map((c) => c.id).join() !== B.CHIPS.map((c) => c.id).join()) bad.push('CHIPS differ');
else ok.push(`CHIPS ${B.CHIPS.length}: ${B.CHIPS.map((c) => c.id).join(', ')}`);
if (B.default !== B.RECIPES) bad.push('default export is not RECIPES');
else ok.push('default export === RECIPES');

// no id may appear twice — four files can now collide where one could not
const seen = new Set(), dup = [];
for (const id of ib) { if (seen.has(id)) dup.push(id); seen.add(id); }
if (dup.length) bad.push(`duplicate recipe id across sections: ${dup.join(', ')}`);
else ok.push('no duplicate ids across the four sections');

for (const l of ok) console.log('  ok  ' + l);
if (bad.length) { console.log(''); for (const l of bad) console.log('  FAIL ' + l); process.exit(1); }
console.log('\n  RECIPES surface identical.');
