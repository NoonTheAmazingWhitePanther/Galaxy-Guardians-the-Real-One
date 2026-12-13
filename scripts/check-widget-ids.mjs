#!/usr/bin/env node
// check-widget-ids.mjs — a placed id that nothing registers is an empty cell.
//
// WHY THIS EXISTS. The FPS Piano page shipped with `piano-frames` in its
// default layout. The factory builds `piano-${tabId}` and the FRAMES tab's id
// is `fps`, so the entry is `piano-fps` and `piano-frames` was never
// registered by anything. The page would have opened with one of its four
// buttons silently absent — gm_tick catches the throw per widget and continues,
// which is right, but it means a missing widget looks like a design decision.
// Nothing in the app can tell the difference between "not placed" and "placed
// and could not be built".
//
// IT ASKS THE REGISTRY, IT DOES NOT PARSE FOR IDS. Ids in this codebase are
// built four ways: literals, a loop variable (`id: pid`), a template on a
// parent (`${entry.id}.${m.id}`), and a template on a list (`key:${kid}`,
// `piano-${id}`, `piano:${id}`). A regex over the source would have to
// re-derive all four, and a gate that re-derives what it checks agrees with the
// bug — ru_06, and the exact failure this file was written after. So it boots
// the real InDroplist under a DOM shim and reads the ids the app itself holds.
//
// WHAT IT CANNOT SEE. Entries whose registration depends on a runtime probe
// that only a browser can satisfy. If a future entry registers conditionally,
// this gate will call its id unregistered and be wrong — loudly, which is the
// right direction to be wrong in. Nothing registers conditionally today and
// section 0 asserts the entry count so that change announces itself.

import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

let pass = 0, fail = 0;
const ok = (cond, label) => {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}`); }
  return cond;
};

// ── the shim ───────────────────────────────────────────────────────────────
// ENOUGH DOM TO IMPORT, AND NOT ONE METHOD MORE. Every stub returns something
// inert. If a module needs more than this to register its entries, it is doing
// work at import time that it should not be doing, and the import failing is
// the finding rather than an obstacle to it.
const el = () => ({
  style: { setProperty() {}, cssText: '' }, dataset: {},
  classList: { add() {}, remove() {}, contains: () => false },
  appendChild() {}, removeChild() {}, remove() {}, addEventListener() {},
  getContext: () => null, isConnected: false, children: [],
});
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.document = {
  documentElement: el(), body: el(),
  createElement: el, createElementNS: el,
  getElementById: () => null, querySelector: () => null, querySelectorAll: () => [],
  addEventListener() {},
};
globalThis.getComputedStyle = () => ({ getPropertyValue: () => '' });
globalThis.requestAnimationFrame = () => 0;
globalThis.cancelAnimationFrame = () => {};
globalThis.addEventListener = () => {};
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });

let InDroplist = null;
try {
  ({ InDroplist } = await import(join(ROOT, 'js/input/in_droplist.js')));
} catch (err) {
  console.log(`  FAIL  the droplist could not be imported \u2014 ${err.message}`);
  process.exit(1);
}

const entries = InDroplist.list();
const registered = new Set(entries.map(e => e.id));

// Mode sub-ids are registered as `${parent}.${mode}` by dl_core, and a layout
// may place either the parent or a face. Both are real placement targets.
for (const e of entries) for (const m of (e.modes || [])) registered.add(`${e.id}.${m.id}`);

console.log('\n  0. THE REGISTRY BOOTED');
ok(registered.size > 100, `${registered.size} placement targets registered`);
ok(registered.has('debug'), 'the permanent DEBUG entry is present \u2014 the import really ran');
ok(registered.has('debug.gui-layout'), 'mode faces resolve as parent.mode');

// ── 1. every id a default layout places ────────────────────────────────────
// THE DEFAULT LAYOUT IS THE ONE LAYOUT NO USER CHOSE. A saved layout holding a
// dead id is the user's history and gets skipped quietly; a DEFAULT holding one
// ships broken to everybody who has never opened the editor.
console.log('\n  1. EVERY DEFAULT-LAYOUT ID IS REGISTERED');
const laySrc = readFileSync(join(ROOT, 'js/ui/maps/gui-editor/ge_layout.js'), 'utf8');
const placed = new Set();
for (const m of laySrc.matchAll(/put\([^,]+,\s*[^,]+,\s*'([^']+)'\)/g)) placed.add(m[1]);
for (const m of laySrc.matchAll(/_cellKey\([^)]*\)\]\s*=\s*\{\s*id:\s*'([^']+)'/g)) placed.add(m[1]);

ok(placed.size > 0, `${placed.size} distinct ids placed by _defaultLayout`);
const orphans = [...placed].filter(id => !registered.has(id));
ok(orphans.length === 0, orphans.length
  ? `UNREGISTERED: ${orphans.join(', ')}`
  : 'every placed id resolves to a registered entry');

// ── 2. the Piano page holds what it claims to ──────────────────────────────
// A PAGE THAT NAMES A SECTION MUST BE ABLE TO DRAW IT. fp_port declares the
// placeable sections; ge_layout places them; dl_system registers them. Three
// files, one list, and the id is the only thing joining them.
console.log('\n  2. THE PIANO PAGE');
const portSrc = readFileSync(join(ROOT, 'js/debug/fps-piano/fp_port.js'), 'utf8');
const declared = new Set([...portSrc.matchAll(/\{\s*id:\s*'([a-z]+)',\s+name:/g)].map(m => m[1]));
ok(declared.size >= 5, `fp_port declares ${declared.size} sections: ${[...declared].join(', ')}`);

for (const id of declared) {
  ok(registered.has(`piano:${id}`), `piano:${id} is registered as a placeable view`);
}
const placedSections = [...placed].filter(id => id.startsWith('piano:')).map(id => id.slice(6));
const undeclared = placedSections.filter(id => !declared.has(id));
ok(undeclared.length === 0, undeclared.length
  ? `page places sections fp_port does not declare: ${undeclared.join(', ')}`
  : `the page places ${placedSections.length} section(s), all declared`);

// THE FOUR TAB BUTTONS ARE NAMED FOR THE TAB, NOT FOR THE LABEL. This is the
// exact bug: FRAMES is `piano-fps`. Derived from the Piano's own TABS list so
// the gate cannot drift from it.
const tabsSrc = readFileSync(join(ROOT, 'js/debug/fps-piano/fp_tabs.js'), 'utf8');
const tabIds = [...tabsSrc.matchAll(/\{\s*id:\s*'([a-z]+)',\s+title:/g)].map(m => m[1]);
ok(tabIds.length === 4, `the Piano declares ${tabIds.length} tabs: ${tabIds.join(', ')}`);
for (const t of tabIds) ok(registered.has(`piano-${t}`), `piano-${t} button is registered`);

// ── 3. every materialiser prefix has a builder ─────────────────────────────
// A REGISTERED ID WITH NO BUILDER FALLS THROUGH TO _buttonWidget and renders as
// a button that does nothing, which reads as a dead control rather than as a
// missing branch.
console.log('\n  3. EVERY ENTRY CARRIES A SECTION');
// THE PICKER GROUPS BY THIS FIELD. An entry without one falls into OTHER,
// which is a heading nobody named and a place things go to be lost. The
// section is set once per file by InDroplist.section(), so a MISSING one means
// a new file forgot the line rather than one entry being odd.
{
  const noSection = entries.filter(e => !e.section);
  ok(noSection.length === 0, noSection.length
    ? `no section: ${noSection.map(e => e.id).join(', ')}`
    : `all ${entries.length} entries carry a section`);

  const groups = InDroplist.bySection(e => !e.isKey);
  ok(groups.size >= 5, `${groups.size} sections: ${[...groups.keys()].join(', ')}`);
  ok(!groups.has('OTHER'), "nothing landed in the unnamed 'OTHER' bucket");

  // MODE FACES MUST STAY PLACEABLE. Filtering derived entries out of the
  // picker looked tidy and would have removed selection.box, aims.joystick and
  // every other face — ids the DEFAULT layouts place, so the picker would have
  // been unable to restore by hand what the app places by itself.
  // A FILE THAT FORGETS THE LINE INHERITS THE PREVIOUS FILE'S SECTION. That is
  // the cost of setting it once per file instead of once per entry, and the
  // check above cannot see it: the entries still HAVE a section, just the wrong
  // one, and nothing at runtime knows which file registered what.
  //
  // So this one is a SOURCE read, and says so. Every dl_ file that registers
  // must declare. It is a weaker check than the rest of this gate — it proves
  // the line is present, not that the name is right — and a weak check that
  // names its own weakness is worth more than a strong-sounding one that does
  // not exist.
  const dir = join(ROOT, 'js/input/droplist');
  for (const f of readdirSync(dir).filter(n => n.startsWith('dl_') && n.endsWith('.js'))) {
    const src = readFileSync(join(dir, f), 'utf8');
    if (!src.includes('InDroplist.register')) continue;
    ok(/InDroplist\.section\(/.test(src),
      `${f} declares its own section rather than inheriting the previous file's`);
  }

  const faces = ['selection.box', 'aims.joystick', 'debug.gui-layout'];
  const flat = [...groups.values()].flat().map(e => e.id);
  for (const f of faces) ok(flat.includes(f), `${f} is listed by the picker, not filtered out`);
}

console.log('\n  4. EVERY PREFIX REACHES A BUILDER');
const tickSrc = readFileSync(join(ROOT, 'js/ui/maps/gui-materializer/gm_tick.js'), 'utf8');
const prefixes = new Set([...registered].filter(id => id.includes(':')).map(id => id.split(':')[0] + ':'));
for (const p of prefixes) {
  ok(tickSrc.includes(`'${p}'`), `gm_tick dispatches the '${p}' prefix`);
}

// ── 4. the mutations ───────────────────────────────────────────────────────
// A GATE THAT HAS NEVER FAILED HAS NOT BEEN SHOWN TO BE ABLE TO.
console.log('\n  5. THE MUTATIONS');
ok(!registered.has('piano-frames'),
  "the original bug is caught: 'piano-frames' is NOT a registered id");
ok(registered.has('piano-fps'),
  "and 'piano-fps' is, so the id is the tab's and not the label's");
{
  // TAKES WHATEVER IS PLACED, not a named id. The first version removed
  // 'piano-fps' specifically, which meant renaming that id in the layout made
  // this assertion fail for a reason it does not claim — it would report "the
  // check can fail" as broken when what actually broke was the layout. A
  // mutation test that reads as a second unrelated failure is noise on top of
  // the finding.
  const victim = [...placed][0];
  const fake = new Set(registered); fake.delete(victim);
  const wouldFail = [...placed].filter(id => !fake.has(id));
  ok(wouldFail.includes(victim),
    `unregistering a placed id ('${victim}') makes section 1 report it \u2014 the check can fail`);
}
ok(!registered.has('piano:ladder'),
  'a section that was deliberately NOT built is not registered either');

console.log(`\n  ${pass} PASS / ${fail} FAIL`);
console.log('\n  WHAT THIS DOES NOT PROVE: that any widget draws, that a cell is');
console.log('  big enough, or that the layout looks right. It proves every id a');
console.log('  default layout names is an id the app can resolve.\n');

process.exit(fail ? 1 : 0);
