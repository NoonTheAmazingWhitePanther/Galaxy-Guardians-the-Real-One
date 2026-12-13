// Live surface check for the de_panel-master.js split (GG438), OBJECT shape.
// S.33: render and hitTest read the same geometry. The split put those numbers
// in pm_metrics.js so there is one copy — this check confirms the two still
// agree by asking hitTest about a point getBounds says is inside.
import './_dom-shim.mjs';
import { mod, origin, report } from './lib/split-origin.mjs';
const O = origin('pm', [["from '../", "js"], ["from './", "js/debug"]]);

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

const A = (await import(O.url)).PanelMasterSlider;
const B = (await import(mod('js/debug/de_panel-master.js'))).PanelMasterSlider;
const bad = [], ok = [];
const da = Object.getOwnPropertyDescriptors(A), db = Object.getOwnPropertyDescriptors(B);
const ka = Object.keys(da), kb = Object.keys(db);
if (ka.join() !== kb.join()) bad.push(`members or order differ: ${ka.length} vs ${kb.length}`);
else ok.push(`${kb.length} members, same names in the same order: ${kb.join(', ')}`);
for (const k of ka) {
  if (!db[k]) { bad.push(`member LOST: ${k}`); continue; }
  const kind = (d) => (d.get ? 'get' : typeof d.value === 'function' ? 'fn' : 'data');
  if (kind(da[k]) !== kind(db[k])) bad.push(`${k}: kind changed`);
  if (da[k].enumerable !== db[k].enumerable) bad.push(`${k}: enumerable moved`);
  if (kind(da[k]) === 'fn' && da[k].value.toString() !== db[k].value.toString()) bad.push(`${k}: body differs`);
  if (kind(da[k]) === 'data' && JSON.stringify(da[k].value) !== JSON.stringify(db[k].value)) bad.push(`${k}: value differs`);
}
ok.push('every body identical by toString()');

// THE ONE-COPY TEST (S.33): getBounds and hitTest must still read the same
// geometry constants. The real signatures are
//   getBounds(panelX, panelY, panelW, panelH, minimized)
//   hitTest(panel, x, y, panelX, panelY, panelW, panelH, minimized)
// An earlier version of this check passed a single {x,y,w,h} object and got
// `{"x":"[object Object]undefined6"}` from BOTH sides — identical garbage,
// reported as a pass. A check that cannot tell garbage from geometry is not
// a check.
const PX = 100, PY = 50, PW = 300, PH = 200;
const panel = { config: {}, isMixer: () => false, _minVertical: false };
const ga = A.getBounds(PX, PY, PW, PH, false), gb = B.getBounds(PX, PY, PW, PH, false);
if (typeof gb.x !== 'number' || !Number.isFinite(gb.x)) bad.push(`getBounds returned a non-number x: ${JSON.stringify(gb)}`);
if (JSON.stringify(ga) !== JSON.stringify(gb)) bad.push(`getBounds differs: ${JSON.stringify(ga)} vs ${JSON.stringify(gb)}`);
else ok.push(`getBounds identical and numeric: ${JSON.stringify(gb)}`);

// A point in the middle of the slider track getBounds just described must be
// reported as a slider hit — that is the two halves agreeing on one geometry.
const mx = gb.x + gb.w / 2, my = gb.y + gb.h / 2;
const ha = A.hitTest(panel, mx, my, PX, PY, PW, PH, false);
const hb = B.hitTest(panel, mx, my, PX, PY, PW, PH, false);
if (JSON.stringify(ha) !== JSON.stringify(hb)) bad.push(`hitTest differs: ${JSON.stringify(ha)} vs ${JSON.stringify(hb)}`);
else if (!hb || hb.type !== 'slider') bad.push(`hitTest says ${JSON.stringify(hb)} at the centre of its own getBounds — the two halves disagree`);
else ok.push(`hitTest returns ${hb.type} value ${hb.value} at the centre of getBounds (one geometry, two readers)`);

// and just outside the track it must miss
const outside = B.hitTest(panel, gb.x + gb.w + 25, my, PX, PY, PW, PH, false);
if (outside !== null) bad.push(`hitTest claims a point 25px past the track: ${JSON.stringify(outside)}`);
else ok.push('hitTest misses 25px past the track');

for (const l of ok) console.log('  ok  ' + l);
if (bad.length) { console.log(''); for (const l of bad) console.log('  FAIL ' + l); process.exit(1); }
console.log('\n  PanelMasterSlider surface identical.');
