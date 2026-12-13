// Live surface check for the de_selection-panel-extras.js split (GG438).
// S.33: layout, hitTest and draw read ONE set of numbers, now in se_metrics.js.
// If they stop agreeing, the eye button draws where it cannot be pressed —
// so this check presses the middle of every rect layout describes.
import './_dom-shim.mjs';
import { mod, origin, report } from './lib/split-origin.mjs';
const O = origin('se', [["from '../", "js"], ["from './", "js/debug"]]);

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

const A = (await import(O.url)).SelectionPanelExtras;
const B = (await import(mod('js/debug/de_selection-panel-extras.js'))).SelectionPanelExtras;
const bad = [], ok = [];

const da = Object.getOwnPropertyDescriptors(A), db = Object.getOwnPropertyDescriptors(B);
const ka = Object.keys(da), kb = Object.keys(db);
if (ka.join() !== kb.join()) bad.push(`members or order differ: ${ka.length} vs ${kb.length}`);
else ok.push(`${kb.length} members, same names in the same order`);
for (const k of ka) {
  if (!db[k]) { bad.push(`member LOST: ${k}`); continue; }
  const kind = (d) => (d.get ? 'get' : typeof d.value === 'function' ? 'fn' : 'data');
  if (kind(da[k]) !== kind(db[k])) bad.push(`${k}: kind changed`);
  if (da[k].enumerable !== db[k].enumerable) bad.push(`${k}: enumerable moved`);
  if (kind(da[k]) === 'fn' && da[k].value.toString() !== db[k].value.toString()) bad.push(`${k}: body differs`);
  if (kind(da[k]) === 'data' && JSON.stringify(da[k].value) !== JSON.stringify(db[k].value)) bad.push(`${k}: value differs`);
}
ok.push('every body identical by toString()');

// The real signatures are layout(panel, w, h) and hitTest(panel, x, y, w, h).
// An earlier version of this check passed (x, y, w, h) to layout, got a null
// from hitTest at the eye's centre and called it a pass because BOTH sides
// returned null. Both being wrong is not agreement.
const panel = { x: 0, y: 0, w: 300, h: 220 };
const W = 300, H = 220;
const la = A.layout(panel, W, H), lb = B.layout(panel, W, H);
if (JSON.stringify(la) !== JSON.stringify(lb)) bad.push('layout differs');
else ok.push(`layout identical: ${Object.keys(lb).join(', ')}`);

const rects = [['eye', lb.eye]];
if (lb.controls) for (const [k, r] of Object.entries(lb.controls)) rects.push([k, r]);
let hit = 0;
for (const [name, r] of rects) {
  if (!r || typeof r.x !== 'number') { bad.push(`layout.${name} is not a rect: ${JSON.stringify(r)}`); continue; }
  const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
  const ha = A.hitTest(panel, cx, cy, W, H), hb = B.hitTest(panel, cx, cy, W, H);
  if (ha !== hb) { bad.push(`hitTest differs at ${name}: ${ha} vs ${hb}`); continue; }
  if (hb === null) { bad.push(`hitTest says null at the centre of layout.${name} — draw and hit disagree`); continue; }
  hit++;
}
ok.push(`${hit}/${rects.length} layout rects are hittable at their own centre, identically on both sides`);
if (hit === 0) bad.push('nothing was hittable — this check is not testing what it exists for');

for (const l of ok) console.log('  ok  ' + l);
if (bad.length) { console.log(''); for (const l of bad) console.log('  FAIL ' + l); process.exit(1); }
console.log('\n  SelectionPanelExtras surface identical.');
