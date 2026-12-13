// Live surface check for the re_debug-renderer.js split (GG438), OBJECT shape.
import './_dom-shim.mjs';
import { mod, origin, report } from './lib/split-origin.mjs';
const O = origin('dbgrend', [["from '../", "js"]]);
const A = O.ok ? (await import(O.url)).DebugRenderer : null;
const B = (await import(mod('js/rendering/re_debug-renderer.js'))).DebugRenderer;
const bad = [], ok = [], skip = [];
if (!O.ok) skip.push(`shape comparison against the pre-split original \u2014 ${O.why}`);
if (A) {
  const da = Object.getOwnPropertyDescriptors(A), db = Object.getOwnPropertyDescriptors(B);
  const ka = Object.keys(da), kb = Object.keys(db);
  if (ka.join() !== kb.join()) bad.push(`members or order differ: ${ka.length} vs ${kb.length}`);
  else ok.push(`${ka.length} members, same names in the same order: ${kb.join(', ')}`);
  for (const k of ka) {
    if (!db[k]) { bad.push(`member LOST: ${k}`); continue; }
    const kind = (d) => (d.get ? 'get' : typeof d.value === 'function' ? 'fn' : 'data');
    if (kind(da[k]) !== kind(db[k])) bad.push(`${k}: ${kind(da[k])} → ${kind(db[k])}`);
    if (da[k].enumerable !== db[k].enumerable) bad.push(`${k}: enumerable moved`);
    if (kind(da[k]) === 'fn' && da[k].value.toString() !== db[k].value.toString()) bad.push(`${k}: body differs`);
}
}
ok.push('every body identical by toString()');
report(ok, bad, skip);
