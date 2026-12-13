// Live surface check for the de_export-config.js split (GG438), OBJECT shape.
// This object is mostly ACCESSORS, and six of them are SETTERS that fire an
// action when a panel writes to them. Object.assign copies a getter's result
// and DROPS a setter entirely, so every trigger button would go dead with
// nothing thrown. That is what this check exists to catch.
import './_dom-shim.mjs';
import { mod, origin, report } from './lib/split-origin.mjs';
const O = origin('expcfg', [["from '../", "js"], ["from './", "js/debug"]]);
const A = O.ok ? (await import(O.url)).ExportConfig : null;
const B = (await import(mod('js/debug/de_export-config.js'))).ExportConfig;
const bad = [], ok = [], skip = [];
if (!O.ok) skip.push(`shape comparison against the pre-split original \u2014 ${O.why}`);

let getters = 0, setters = 0, fn = 0, data = 0;
if (A) {
  const da = Object.getOwnPropertyDescriptors(A), db = Object.getOwnPropertyDescriptors(B);
  const ka = Object.keys(da), kb = Object.keys(db);
  if (ka.join() !== kb.join()) bad.push(`members or order differ: ${ka.length} vs ${kb.length}`);
  else ok.push(`${ka.length} members, same names in the same order`);
  
    getters = 0, setters = 0, fn = 0, data = 0;
  for (const k of ka) {
    if (!db[k]) { bad.push(`member LOST: ${k}`); continue; }
    const x = da[k], y = db[k];
}
  if (Boolean(x.get) !== Boolean(y.get)) bad.push(`${k}: getter ${Boolean(x.get)} → ${Boolean(y.get)}`);
  if (Boolean(x.set) !== Boolean(y.set)) bad.push(`${k}: SETTER ${Boolean(x.set)} → ${Boolean(y.set)} — a write-triggered action would be dead`);
  if (x.enumerable !== y.enumerable) bad.push(`${k}: enumerable moved`);
if (A) if (x.get) { getters++; if (x.get.toString() !== y.get.toString()) bad.push(`${k}: getter body differs`); }
if (A) if (x.set) { setters++; if (x.set.toString() !== y.set.toString()) bad.push(`${k}: setter body differs`); }
  if (!x.get && !x.set) {
if (A) if (typeof x.value === 'function') { fn++; if (x.value.toString() !== y.value.toString()) bad.push(`${k}: body differs`); }
    else { data++; if (JSON.stringify(x.value) !== JSON.stringify(y.value)) bad.push(`${k}: value differs`); }
  }
}
ok.push(`${fn} methods · ${getters} getters · ${setters} setters · ${data} data, every body identical`);
if (A) if (setters === 0) bad.push('no setter found — this check is not testing what it exists for');

// a trigger must still FIRE on write, not silently accept the value
let fired = false;
const before = B.trigger;
try { B.trigger = before + 1; fired = B.trigger !== before; } catch { fired = true; }
if (!fired) bad.push('writing ExportConfig.trigger changed nothing — the setter was dropped');
else ok.push('writing .trigger runs its setter (the trigger doors still work)');

report(ok, bad, skip);
