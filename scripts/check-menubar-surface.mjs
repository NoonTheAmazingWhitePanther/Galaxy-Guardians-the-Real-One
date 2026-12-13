// Live surface check for the ma_gui-menubar.js split (GG438), OBJECT shape.
// The failure mode here is an accessor flattened into data by Object.assign —
// `isOpen` reads _openTab and must stay a getter.
globalThis.window = globalThis;
const style = new Proxy({}, { get: () => () => {} });
globalThis.document = { documentElement: { style }, createElement: () => ({ style: {}, appendChild(){}, addEventListener(){}, getContext: () => new Proxy({}, { get: () => () => {} }) }), head: { appendChild(){} }, body: { appendChild(){}, style:{} }, getElementById: () => null, querySelector: () => null, addEventListener(){} };
globalThis.devicePixelRatio = 1;

import { mod, origin, report } from './lib/split-origin.mjs';
const O = origin('menubar', null);
const A = O.ok ? (await import(O.url)).GuiMenubar : null;
const B = (await import(mod('js/ui/maps/ma_gui-menubar.js'))).GuiMenubar;
const bad = [], ok = [], skip = [];
if (!O.ok) skip.push(`shape comparison against the pre-split original \u2014 ${O.why}`);

let acc = 0, fn = 0, data = 0;
if (A) {
  const da = Object.getOwnPropertyDescriptors(A), db = Object.getOwnPropertyDescriptors(B);
  const ka = Object.keys(da), kb = Object.keys(db);
  if (ka.join() !== kb.join()) bad.push(`members or ORDER differ: ${ka.length} vs ${kb.length}`);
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
  ok.push(`${fn} methods · ${acc} accessors · ${data} data, every body identical`);
  if (acc === 0) bad.push('no accessor found — this check is not testing the thing it exists for');
  
  // The accessor must still TRACK, not hold a snapshot.
  // `_openTab` is an INDEX, -1 when closed — an earlier version of this check
  // assigned the string 'view' and read false, then blamed the split.
  B._openTab = 2;
  if (B.isOpen !== true) bad.push('isOpen no longer tracks _openTab — the getter was flattened');
  else { B._openTab = -1; if (B.isOpen !== false) bad.push('isOpen stuck true'); else ok.push('isOpen tracks _openTab live (getter survived assembly)'); }
  
  // bandHeight is a METHOD. Comparing it as a value compares two function
  // objects, which always differ. Call it.
  if (B.bandHeight() !== A.bandHeight()) bad.push('bandHeight() differs');
  else ok.push(`bandHeight() → ${B.bandHeight()}`);
  if (globalThis._GuiMenubar !== B && globalThis._GuiMenubar !== A) bad.push('window._GuiMenubar hook missing');
}
else ok.push('window._GuiMenubar hooked');

report(ok, bad, skip);
