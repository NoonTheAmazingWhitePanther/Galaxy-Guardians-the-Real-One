// Live surface check for the de_knob-manual.js split (GG438), DATA TABLE.
// `count` is a GETTER, not a method — an earlier version of this check called
// A.count() and threw. The failure mode for a data table is a lost or
// reordered entry, and a key claimed by two of the three files.
import { mod, origin, report } from './lib/split-origin.mjs';
const O = origin('km', null);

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
const A = (await import(O.url)).KnobManual;
const B = (await import(mod('js/debug/de_knob-manual.js'))).KnobManual;
const S = (await import(mod('js/debug/knob-manual/km_systems.js'))).SYSTEMS;
const U = (await import(mod('js/debug/knob-manual/km_surface.js'))).SURFACE;
const P = (await import(mod('js/debug/knob-manual/km_power.js'))).POWER;
const bad = [], ok = [];

if (A.count !== B.count) bad.push(`count ${A.count} → ${B.count}`);
else ok.push(`${B.count} knob manuals`);

const keys = [...Object.keys(S), ...Object.keys(U), ...Object.keys(P)];
if (keys.length !== B.count) bad.push(`the three files hold ${keys.length} keys but the merged table has ${B.count} — a key is claimed twice`);
else ok.push(`the three files hold ${keys.length} keys with no overlap`);
const dup = keys.filter((k, i) => keys.indexOf(k) !== i);
if (dup.length) bad.push(`duplicate keys across files: ${dup.join(', ')}`);
else ok.push('no duplicate key across km_systems, km_surface, km_power');

let diff = 0, missing = 0;
for (const k of keys) {
  if (!A.has(k)) { missing++; continue; }
  if (JSON.stringify(A.get(k)) !== JSON.stringify(B.get(k))) { bad.push(`manual differs: ${k}`); diff++; }
}
if (missing) bad.push(`${missing} keys are not in the pre-split original`);
if (!diff) ok.push(`all ${keys.length} manuals deep-equal to the original`);

// the path-normalising accessor must still strip the prefix and the suffix
const probe = keys[0];
if (JSON.stringify(B.get(`ManualOverrides.${probe}.value`)) !== JSON.stringify(B.get(probe))) bad.push('get() no longer normalises a dotted path');
else ok.push(`get() still normalises ManualOverrides.${probe}.value`);
if (B.get('definitely-not-a-knob') !== null) bad.push('get() no longer returns null for an unknown knob');
else ok.push('get() returns null for an unknown knob');

for (const l of ok) console.log('  ok  ' + l);
if (bad.length) { console.log(''); for (const l of bad) console.log('  FAIL ' + l); process.exit(1); }
console.log('\n  KnobManual surface identical.');
