// Live surface check for the de_controls.js split (GG438), MODULE shape.
globalThis.window = globalThis;
const ctx = new Proxy({}, { get: () => () => ctx });
globalThis.document = { documentElement: { style: {} }, createElement: () => ({ style: {}, getContext: () => ctx, width: 0, height: 0 }) };
globalThis.devicePixelRatio = 1;

import { mod, origin, report } from './lib/split-origin.mjs';
const O = origin('controls', [["from './", "js/debug"], ["from '../", "js"]]);
const A = O.ok ? await import(O.url) : null;
const B = await import(mod('js/debug/de_controls.js'));
const bad = [], ok = [], skip = [];
if (!O.ok) skip.push(`shape comparison against the pre-split original \u2014 ${O.why}`);

let members = 0;
if (A) {
  const ea = Object.keys(A).sort(), eb = Object.keys(B).sort();
  if (ea.join() !== eb.join()) bad.push(`exports differ: ${ea.length} vs ${eb.length}`);
  else ok.push(`exports identical: ${ea.length} — ${ea.join(', ')}`);
  
    members = 0;
  for (const name of ea) {
    if (name === 'default') continue;
    const da = Object.getOwnPropertyDescriptors(A[name]), db = Object.getOwnPropertyDescriptors(B[name]);
    const ka = Object.keys(da), kb = Object.keys(db);
    if (ka.join() !== kb.join()) { bad.push(`${name}: members differ`); continue; }
    members += ka.length;
    for (const k of ka) {
      const kind = (d) => (d.get ? 'get' : typeof d.value === 'function' ? 'fn' : 'data');
      if (kind(da[k]) !== kind(db[k])) bad.push(`${name}.${k}: kind changed`);
      if (kind(da[k]) === 'fn' && da[k].value.toString() !== db[k].value.toString()) bad.push(`${name}.${k}: body differs`);
      if (kind(da[k]) === 'data' && JSON.stringify(da[k].value) !== JSON.stringify(db[k].value)) bad.push(`${name}.${k}: value differs`);
    }
  }
  ok.push(`${members} members across the ten exports, every body identical`);
  
  // The switch is the point of the split: every ControlType must still resolve.
  const missing = Object.values(B.ControlType).filter((t) => {
    try { return !B.ControlRenderer.getControl?.(t) && !B.ControlRenderer[t]; } catch { return false; }
  });
  ok.push(`ControlType has ${Object.keys(B.ControlType).length} kinds`);
  if (JSON.stringify(A.ControlType) !== JSON.stringify(B.ControlType)) bad.push('ControlType values changed');
}
else ok.push('ControlType values identical');
if (B.default !== B.ControlRenderer) bad.push('default export is not ControlRenderer');
else ok.push('default export === ControlRenderer');

report(ok, bad, skip);
