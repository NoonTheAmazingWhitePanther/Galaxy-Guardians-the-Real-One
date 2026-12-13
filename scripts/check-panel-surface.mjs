// the pre-split original, re-rooted so its relative imports still resolve

import { mod, origin, report } from './lib/split-origin.mjs';
const O = origin('panel', [["from './", "js/debug"], ["from '../", "js"]]);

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

const A = (await import(O.url)).Panel;
const B = (await import(mod('js/debug/de_panel.js'))).Panel;
const bad = [], ok = [];

const da = Object.getOwnPropertyDescriptors(A.prototype);
const db = Object.getOwnPropertyDescriptors(B.prototype);
const ka = Object.keys(da), kb = Object.keys(db);
ok.push(`prototype members ${ka.length} → ${kb.length}`);
if (ka.length !== kb.length) bad.push(`member COUNT moved ${ka.length} → ${kb.length}`);

let getters = 0, methods = 0;
for (const k of ka) {
  if (!(k in db)) { bad.push(`member LOST: ${k}`); continue; }
  const x = da[k], y = db[k];
  const kind = (d) => (d.get ? 'get' : d.set ? 'set' : typeof d.value === 'function' ? 'fn' : 'data');
  if (kind(x) !== kind(y)) bad.push(`${k}: descriptor kind ${kind(x)} → ${kind(y)}`);
  if (kind(x) === 'get') getters++; else if (kind(x) === 'fn') methods++;
  if (x.enumerable !== y.enumerable) bad.push(`${k}: enumerable ${x.enumerable} → ${y.enumerable} (class methods must stay non-enumerable)`);
  if (x.writable !== y.writable) bad.push(`${k}: writable ${x.writable} → ${y.writable}`);
  if (x.configurable !== y.configurable) bad.push(`${k}: configurable ${x.configurable} → ${y.configurable}`);
  // `constructor` on a prototype IS the class, so toString() returns the whole
  // class source and must differ — the barrel's class declares only the ctor.
  // Its body is covered by split-file.mjs's BYTE-IDENTITY on @@RANGE 19 68;
  // here we check the two things that range check cannot see.
  if (k === 'constructor') {
    if (x.value.name !== y.value.name) bad.push('constructor.name differs');
    if (x.value.length !== y.value.length) bad.push(`constructor arity ${x.value.length} → ${y.value.length}`);
    const bodyOf = (f) => f.toString().slice(f.toString().indexOf('constructor('));
    const ba = bodyOf(x.value).slice(0, bodyOf(x.value).indexOf('\n  }') + 4);
    const bb = bodyOf(y.value).slice(0, bodyOf(y.value).indexOf('\n  }') + 4);
    if (ba !== bb) bad.push('constructor BODY differs'); else ok.push(`constructor body byte-identical, arity ${x.value.length}`);
  } else if (kind(x) === 'fn' && x.value.toString() !== y.value.toString()) bad.push(`${k}: BODY DIFFERS`);
  if (kind(x) === 'get' && x.get.toString() !== y.get.toString()) bad.push(`${k}: GETTER BODY DIFFERS`);
  if (kind(x) === 'fn' && x.value.length !== y.value.length) bad.push(`${k}: arity ${x.value.length} → ${y.value.length}`);
}
for (const k of kb) if (!(k in da)) bad.push(`member NEW: ${k}`);
ok.push(`${methods} methods and ${getters} accessors, every body identical by toString()`);
ok.push(`enumerable/writable/configurable identical on all ${ka.length}`);

// minimal DOM so the real constructor can run — the panel makes a scratch canvas
const ctx2d = new Proxy({}, { get: () => () => ctx2d });
globalThis.document = { createElement: () => ({ getContext: () => ctx2d, width: 0, height: 0, style: {} }) };
globalThis.window = globalThis;
globalThis.devicePixelRatio = 1;

// for..in must still see nothing from the prototype
const cfg = { title: 'T', lines: [] };
const pa = new A(cfg, 10, 20), pb = new B(cfg, 10, 20);
const ea = [], eb = [];
for (const k in pa) ea.push(k);
for (const k in pb) eb.push(k);
if (ea.join() !== eb.join()) bad.push(`for..in over an instance differs: ${ea.length} vs ${eb.length} keys`);
else ok.push(`for..in over an instance: ${ea.length} own keys, prototype invisible in both`);

// instance shape after the real constructor
const ia = Object.keys(pa), ib = Object.keys(pb);
if (ia.join() !== ib.join()) bad.push(`constructed instance fields differ`);
else ok.push(`constructor produces ${ia.length} identical instance fields`);
if (!(pb instanceof B)) bad.push('instanceof broken');
else ok.push('instanceof Panel holds');
if (pa.constructor.name !== pb.constructor.name) bad.push('constructor.name differs');
else ok.push(`constructor.name === ${pb.constructor.name}`);

// a live method and a live accessor
if (String(pa.isMixer()) !== String(pb.isMixer())) bad.push('isMixer() differs');
else ok.push(`isMixer() → ${pb.isMixer()}`);
if (String(pa.summaryLabel) !== String(pb.summaryLabel)) bad.push('summaryLabel accessor differs');
else ok.push(`summaryLabel accessor → ${JSON.stringify(pb.summaryLabel)}`);
pb.togglePin();
if (!pb.pinned) bad.push('togglePin() no longer mutates the instance');
else ok.push('togglePin() mutates the instance');

for (const l of ok) console.log('  ok  ' + l);
if (bad.length) { console.log(''); for (const l of bad) console.log('  FAIL ' + l); process.exit(1); }
console.log('\n  Panel surface identical.');
