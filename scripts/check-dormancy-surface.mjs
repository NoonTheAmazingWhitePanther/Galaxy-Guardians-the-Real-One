// Live surface check for the co_dormancy.js split (GG438), OBJECT shape.
// Three getters read ManualOverrides LIVE. Flattened by Object.assign they
// would answer with boot-time knobs, and a dormancy system on boot-time knobs
// skips the wrong bodies without ever complaining.
import './_dom-shim.mjs';
import { mod, origin, report } from './lib/split-origin.mjs';
const O = origin('dm', [["from './", "js/core"]]);
const A = O.ok ? (await import(O.url)).Dormancy : null;
const B = (await import(mod('js/core/co_dormancy.js'))).Dormancy;
const { ManualOverrides } = await import(mod('js/core/co_governor.js'));
const bad = [], ok = [], skip = [];
if (!O.ok) skip.push(`shape comparison against the pre-split original \u2014 ${O.why}`);

let acc = 0, fn = 0, data = 0;
if (A) {
  const da = Object.getOwnPropertyDescriptors(A), db = Object.getOwnPropertyDescriptors(B);
  const ka = Object.keys(da), kb = Object.keys(db);
  if (ka.join() !== kb.join()) bad.push(`members or order differ: ${ka.length} vs ${kb.length}`);
  else ok.push(`${kb.length} members, same names in the same order`);
    acc = 0, fn = 0, data = 0;
  for (const k of ka) {
    if (!db[k]) { bad.push(`member LOST: ${k}`); continue; }
    const kind = (d) => (d.get ? 'get' : typeof d.value === 'function' ? 'fn' : 'data');
    if (kind(da[k]) !== kind(db[k])) bad.push(`${k}: ${kind(da[k])} → ${kind(db[k])}`);
    if (da[k].enumerable !== db[k].enumerable) bad.push(`${k}: enumerable moved`);
    if (kind(da[k]) === 'get') { acc++; if (da[k].get.toString() !== db[k].get.toString()) bad.push(`${k}: getter body differs`); }
    else if (kind(da[k]) === 'fn') { fn++; if (da[k].value.toString() !== db[k].value.toString()) bad.push(`${k}: body differs`); }
    else { data++; if (JSON.stringify(da[k].value) !== JSON.stringify(db[k].value)) bad.push(`${k}: initial value differs`); }
}
}
ok.push(`${fn} methods · ${acc} accessors · ${data} data, every body identical`);
if (A) if (acc < 3) bad.push(`only ${acc} accessors — expected three, this check is not testing what it exists for`);

// coastK must follow its knob, not hold a boot-time reading. The knob is
// `dormancyCoastK`, clamped to 1..8 — an earlier version of this check set a
// knob named 'coastK', which does not exist, saw no movement and blamed the
// split. Read the getter, do not guess what it reads.
const before = B.coastK;
ManualOverrides.set('dormancyCoastK', before === 3 ? 6 : 3);
const after = B.coastK;
if (after === before) bad.push('coastK did not follow its knob — the getter was flattened into data');
else ok.push(`coastK tracks ManualOverrides live: ${before} → ${after}`);
ManualOverrides.reset('dormancyCoastK');
if (B.coastK !== before) bad.push('coastK did not come back on reset');
else ok.push(`coastK returns to ${B.coastK} on reset`);
if (typeof B.stage2Enabled !== 'boolean') bad.push(`stage2Enabled is ${typeof B.stage2Enabled}, expected boolean`);
else ok.push(`stage2Enabled reads ${B.stage2Enabled}`);
ManualOverrides.set('dormancyStage2', 0);
if (B.stage2Enabled !== false) bad.push('stage2Enabled did not follow dormancyStage2');
else ok.push('stage2Enabled tracks dormancyStage2 live');
ManualOverrides.reset('dormancyStage2');
if (!B.debugInfo || typeof B.debugInfo !== 'object') bad.push('debugInfo getter did not survive');
else ok.push('debugInfo getter returns a live object');

report(ok, bad, skip);
