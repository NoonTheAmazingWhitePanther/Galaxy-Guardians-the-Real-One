// Live surface check for the in_droplist.js split (GG438).
// The CALL shape's failure mode is not a missing member — it is a REORDERED or
// MISSING registration. Registration order is picker order on the device, so
// the list and its sequence are the surface.
const style = new Proxy({}, { get: () => () => {} });
globalThis.window = globalThis;
globalThis.document = { documentElement: { style }, createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => {} }), style: {}, addEventListener(){} }), addEventListener(){}, body: { appendChild(){}, style:{} }, getElementById: () => null, querySelector: () => null };
globalThis.devicePixelRatio = 1;
globalThis.addEventListener = () => {};
globalThis.matchMedia = () => ({ matches: false, addEventListener(){} });
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'node' }, configurable: true });


import { mod, origin, report } from './lib/split-origin.mjs';
const O = origin('droplist', [["from '../", "js"], ["from './", "js/input"]]);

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

const A = await import(O.url);
const B = await import(mod('js/input/in_droplist.js'));
const bad = [], ok = [];

const ea = Object.keys(A).sort(), eb = Object.keys(B).sort();
if (ea.join() !== eb.join()) bad.push(`exports differ: ${ea} vs ${eb}`);
else ok.push(`exports identical: ${ea.join(', ')}`);

// list() is the real accessor. An earlier version of this check guessed
// `all()`, got undefined, and reported PASS while testing nothing — a check
// that cannot fail is worse than no check.
const ids = (M) => M.InDroplist.list().map((e) => e.id);
const la = ids(A), lb = ids(B);
if (!la.length) bad.push('the pre-split copy registered NOTHING — the check is not running');
{
  ok.push(`entries ${la.length} → ${lb.length}`);
  if (la.join('|') !== lb.join('|')) {
    bad.push('REGISTRATION ORDER OR SET CHANGED');
    for (let i = 0; i < Math.max(la.length, lb.length); i++) if (la[i] !== lb[i]) { bad.push(`  first divergence at ${i}: ${la[i]} vs ${lb[i]}`); break; }
  } else ok.push('registration order identical, entry for entry');
}
if (A.InDroplist.default !== undefined || true) {
  if (B.default !== B.InDroplist) bad.push('default export is not InDroplist');
  else ok.push('default export === InDroplist');
}
if (typeof B.syncDebugDial !== 'function') bad.push('syncDebugDial is not a function');
else ok.push('syncDebugDial exported and callable');

for (const l of ok) console.log('  ok  ' + l);
if (bad.length) { console.log(''); for (const l of bad) console.log('  FAIL ' + l); process.exit(1); }
console.log('\n  InDroplist surface identical.');
