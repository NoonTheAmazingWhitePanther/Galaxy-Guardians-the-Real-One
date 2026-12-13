// Live surface check for the ma_aims.js split (GG438), OBJECT shape.
// The risk here is REBINDING: _dirty is written by four members, and an ES
// module binding is read-only across files. If the grouping were wrong the
// assignment would fail, not throw loudly — so this check exercises the flag
// through all four writers and confirms it actually moves.
import './_dom-shim.mjs';
import { mod, origin, report } from './lib/split-origin.mjs';

const bad = [], ok = [], skip = [];

// → split-origin.mjs — the pre-split original was a /tmp scratch file and is
// gone. The comparison half skips and says so; the rebinding half below needs
// no original and is the half that catches a real failure.
const O = origin('aims', [["from '../../../", 'js']]);
const A = O.ok ? (await import(O.url)).Aims : null;
const B = (await import(mod('js/input/maps/static/ma_aims.js'))).Aims;

if (!O.ok) skip.push(`shape comparison against the pre-split original — ${O.why}`);

const da = A ? Object.getOwnPropertyDescriptors(A) : {}, db = Object.getOwnPropertyDescriptors(B);
const ka = Object.keys(da), kb = Object.keys(db);
if (A) {
  if (ka.sort().join() !== kb.sort().join()) bad.push(`members differ: ${ka.length} vs ${kb.length}`);
  else ok.push(`${kb.length} members, same names`);
}
let acc = 0, fn = 0;
for (const k of Object.keys(da)) {
  if (!db[k]) { bad.push(`member LOST: ${k}`); continue; }
  const kind = (d) => (d.get ? 'get' : typeof d.value === 'function' ? 'fn' : 'data');
  if (kind(da[k]) !== kind(db[k])) bad.push(`${k}: ${kind(da[k])} → ${kind(db[k])}`);
  if (da[k].enumerable !== db[k].enumerable) bad.push(`${k}: enumerable moved`);
  if (kind(da[k]) === 'get') { acc++; if (da[k].get.toString() !== db[k].get.toString()) bad.push(`${k}: getter body differs`); }
  if (kind(da[k]) === 'fn') { fn++; if (da[k].value.toString() !== db[k].value.toString()) bad.push(`${k}: body differs`); }
}
if (A) ok.push(`${fn} methods \u00b7 ${acc} accessors, every body identical`);

// THE REBINDING TEST — each writer of _dirty in turn, through the public API.
const dirty = () => B.debugInfo.dirty;
B.register({ id: 'probe-a', depth: 0, bounds: { x: 10, y: 10, w: 40, h: 40 } });
B.rebuild();
if (dirty() !== false) bad.push('rebuild() did not clear _dirty');
else ok.push('rebuild() clears _dirty       (writer 1, am_map.js)');
B.updateBounds('probe-a', { x: 20, y: 20, w: 40, h: 40 });
if (dirty() !== true) bad.push('updateBounds() did not set _dirty — the rebinding did not cross');
else ok.push('updateBounds() sets _dirty    (writer 2, am_map.js)');
B.rebuild();
B.setActiveLayers([0]);
if (dirty() !== true) bad.push('setActiveLayers() did not set _dirty');
else ok.push('setActiveLayers() sets _dirty (writer 3, am_map.js)');
B.rebuild();
B.unregister('probe-a');
if (dirty() !== true) bad.push('unregister() did not set _dirty');
else ok.push('unregister() sets _dirty      (writer 4, am_map.js)');
B.rebuild();

// _idCounter is rebound in am_state.js by its only writer
const n1 = B.debugInfo.items;
B.register({ id: 'probe-b', depth: 0, bounds: { x: 1, y: 1, w: 8, h: 8 } });
if (B.debugInfo.items !== n1 + 1) bad.push('register() did not add an item — _idCounter rebinding may have failed');
else ok.push('register() adds an item       (_idCounter rebound in am_state.js)');
B.unregister('probe-b');

report(ok, bad, skip);
