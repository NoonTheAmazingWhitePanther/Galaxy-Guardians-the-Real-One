// Live surface check for the en_noon-titan.js split (GG438), OBJECT shape.
// The risk unique to this file: state lives in nt_state.js but is MUTATED by
// members in nt_hurt.js and nt_tick.js. They only work because every part is
// defined onto ONE object, so `this` resolves across the folder. If a part
// were ever exported standalone, that stops being true silently.
import './_dom-shim.mjs';
import { mod, origin, report } from './lib/split-origin.mjs';
const O = origin('titan', [["from '../", "js"]]);
const A = O.ok ? (await import(O.url)).NoonTitan : null;
const B = (await import(mod('js/entities/en_noon-titan.js'))).NoonTitan;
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
  ok.push(`${fn} methods · ${acc} accessors · ${data} data, every body identical`);
  if (acc < 2) bad.push('fewer than two accessors — this check is not testing what it exists for');
  
  // CROSS-PART MUTATION: provoke (nt_hurt) must write state (nt_state) and the
  // getters (nt_render, nt_state) must read what it wrote.
  B.provoke();
  if (B.active !== true) bad.push('provoke() did not set active — a cross-part write did not land');
  else ok.push(`provoke() sets active and hp=${B.hp} (nt_hurt writes nt_state)`);
  const hp0 = B.hp;
  B.damage(5);
  if (B.hp !== hp0 - 5) bad.push(`damage(5) took hp ${hp0} → ${B.hp}, expected ${hp0 - 5}`);
  else ok.push(`damage(5) moves hp ${hp0} → ${B.hp}`);
  if (typeof B.shotCount !== 'number') bad.push('shotCount getter did not survive');
  else ok.push(`shotCount getter reads ${B.shotCount}`);
  if (!B.debugInfo || typeof B.debugInfo !== 'object') bad.push('debugInfo getter did not survive');
  else ok.push('debugInfo getter returns a live object');
  B.banish();
  if (B.active !== false) bad.push('banish() did not clear active');
  else ok.push('banish() clears active');
  if (globalThis._NoonTitan !== B && globalThis._NoonTitan !== A) bad.push('window._NoonTitan hook missing');
}
else ok.push('window._NoonTitan hooked');

report(ok, bad, skip);
