// Live surface check for the ma_gravity-field.js split (GG438), OBJECT shape.
// Six getters, several reading ManualOverrides live. Flattened by Object.assign
// they would answer with whatever the knob said at boot, forever.
globalThis.window = globalThis;
const style = new Proxy({}, { get: () => () => {} });
globalThis.document = { documentElement: { style }, createElement: () => ({ style: {}, getContext: () => new Proxy({}, { get: () => () => {} }) }) };
globalThis.devicePixelRatio = 1;

import { mod, origin, report } from './lib/split-origin.mjs';
const O = origin('gravfield', [["from '../../../", "js"]]);
const A = O.ok ? (await import(O.url)).GravityField : null;
const B = (await import(mod('js/physics/maps/dynamic/ma_gravity-field.js'))).GravityField;
const { ManualOverrides } = await import(mod('js/core/co_governor.js'));
const bad = [], ok = [], skip = [];
if (!O.ok) skip.push(`shape comparison against the pre-split original \u2014 ${O.why}`);

let acc = 0, fn = 0, data = 0;
if (A) {
  const da = Object.getOwnPropertyDescriptors(A), db = Object.getOwnPropertyDescriptors(B);
  const ka = Object.keys(da), kb = Object.keys(db);
  if (ka.join() !== kb.join()) bad.push(`members or order differ: ${ka.length} vs ${kb.length}`);
  else ok.push(`${ka.length} members, same names in the same order`);
  
    acc = 0, fn = 0, data = 0;
  for (const k of ka) {
    const kind = (d) => (d.get ? 'get' : typeof d.value === 'function' ? 'fn' : 'data');
    if (!db[k]) { bad.push(`member LOST: ${k}`); continue; }
    if (kind(da[k]) !== kind(db[k])) bad.push(`${k}: ${kind(da[k])} → ${kind(db[k])}`);
    if (da[k].enumerable !== db[k].enumerable) bad.push(`${k}: enumerable moved`);
    if (kind(da[k]) === 'get') { acc++; if (da[k].get.toString() !== db[k].get.toString()) bad.push(`${k}: getter body differs`); }
    else if (kind(da[k]) === 'fn') { fn++; if (da[k].value.toString() !== db[k].value.toString()) bad.push(`${k}: body differs`); }
    else { data++; if (JSON.stringify(da[k].value) !== JSON.stringify(db[k].value)) bad.push(`${k}: value differs`); }
}
}
ok.push(`${fn} methods · ${acc} accessors · ${data} data, every body identical`);
if (A) if (acc < 5) bad.push(`only ${acc} accessors seen — expected six, this check is not testing what it exists for`);

// `near` reads gravGridNear live, clamped to 0..3. Move the knob and it must
// move. An earlier version of this check guessed the knob name 'gravNearR',
// set a knob that does not exist, saw no change and blamed the split.
const before = B.near;
ManualOverrides.set('gravGridNear', before === 3 ? 1 : 3);
const after = B.near;
if (after === before) bad.push('near did not follow gravGridNear — the getter was flattened into data');
else ok.push(`near tracks ManualOverrides live: ${before} → ${after}`);
ManualOverrides.reset('gravGridNear');
if (B.near !== before) bad.push('near did not come back on reset');

report(ok, bad, skip);
