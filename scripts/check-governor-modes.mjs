#!/usr/bin/env node
// check-governor-modes.mjs — A MODE NOBODY IMPLEMENTS IS A DEAD BUTTON.
//
// FOUND ON THE DEVICE, ON THE FIRST RUN THAT EVER HAPPENED. The console printed
// nine `[Governor] unknown mode` warnings at boot and had been printing them for
// an unknown number of artifacts. Nothing failed, nothing threw, every gate was
// green, and the warnings scrolled past because no one had opened the console on
// a phone.
//
// WHAT THE NINE ACTUALLY WERE, which is the reason a warning is not enough:
//
//   7x 'step'   on 0..1 toggles. `add` with step 1 over min 0 max 1 does exactly
//               what 'step' was reaching for. HARMLESS BY ACCIDENT — and an
//               accident is not a design, so they are now spelled 'add'.
//   1x 'mul'    on sunAtlasMaxPx, range 100,000..20,000,000, step 1.5. A typo
//               for 'mult'. Falling back to 'add' meant the button added 1.5
//               PIXELS to a value in the millions — about 13 million presses to
//               cross its own range. A DEAD BUTTON that looked alive.
//   1x 'cycle'  on ColorPalette.current with an `options` array of six STRINGS.
//               'cycle' was unknown -> 'add' -> Number.isFinite('ember') is
//               false -> warn and return. THE PALETTE BUTTON HAS NEVER DONE
//               ANYTHING. Not misbehaved. Inert.
//
// So a console warning distinguished none of these from each other, and the one
// that mattered most looked identical to the seven that did not matter at all.
//
//   node scripts/check-governor-modes.mjs [--mutate]

import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PANELS = 'js/debug/panels';
const CLASS = 'js/core/governor/gv_class.js';
const R = (p) => readFileSync(join(ROOT, p), 'utf8');

const ok = [], bad = [];
const claim = (c, m) => (c ? ok : bad).push(m);

// The implemented set, read from the CLASS as text. Not imported: importing it
// would mean the gate and the class share one reading, and this whole fault was
// two sources of truth disagreeing in silence (ru_06).
function implementedModes(src) {
  const m = src.match(/static MODES = new Set\(\[([^\]]*)\]\)/);
  return m ? new Set([...m[1].matchAll(/'([^']+)'/g)].map(x => x[1])) : new Set();
}

// Which modes the class actually BRANCHES ON in the arithmetic. A mode listed in
// MODES but never branched on passes the constructor's check and then silently
// behaves like the default — the same dead-button shape, one layer deeper.
function branchedModes(src) {
  return new Set([...src.matchAll(/this\.mode === '([^']+)'/g)].map(m => m[1]));
}

function run(files) {
  ok.length = 0; bad.length = 0;

  const impl = implementedModes(files[CLASS]);
  const branched = branchedModes(files[CLASS]);
  claim(impl.size > 0, `the Governor declares ${impl.size} modes: ${[...impl].join(', ')}`);

  // 1 · EVERY MODE ANY PANEL DECLARES MUST EXIST.
  const seen = new Map();
  for (const [rel, src] of Object.entries(files)) {
    if (!rel.startsWith(PANELS)) continue;
    for (const m of src.matchAll(/"mode"\s*:\s*"([^"]+)"/g)) {
      if (!seen.has(m[1])) seen.set(m[1], []);
      seen.get(m[1]).push(rel.split('/').pop());
    }
  }
  const unknown = [...seen.keys()].filter(k => !impl.has(k));
  claim(unknown.length === 0,
    unknown.length === 0
      ? `every mode declared across the panel JSON is implemented (${[...seen.keys()].join(', ')})`
      : `UNKNOWN MODE(S): ` + unknown.map(u => `'${u}' in ${[...new Set(seen.get(u))].join(', ')}`).join('; '));

  // 2 · A DECLARED MODE MUST DO SOMETHING. 'add' is the else-branch and is not
  // expected to appear in a comparison.
  const inert = [...impl].filter(m => m !== 'add' && !branched.has(m));
  claim(inert.length === 0,
    inert.length === 0
      ? 'every non-default mode is branched on in the arithmetic'
      : `MODE(S) IN THE SET BUT NEVER BRANCHED ON: ${inert.join(', ')} — they pass the constructor and then behave like 'add'`);

  // 3 · 'cycle' NEEDS SOMETHING TO CYCLE THROUGH. A cycle with neither options
  // nor a finite range has no wrap point, which is what made it 'add'.
  for (const [rel, src] of Object.entries(files)) {
    if (!rel.startsWith(PANELS)) continue;
    let json;
    try { json = JSON.parse(src); } catch (e) { bad.push(`${rel} is not valid JSON: ${e.message}`); continue; }
    const walk = (o) => {
      if (Array.isArray(o)) return o.forEach(walk);
      if (!o || typeof o !== 'object') return;
      if (o.mode === 'cycle') {
        const hasOptions = Array.isArray(o.options) && o.options.length > 1;
        const hasRange = Number.isFinite(o.min) && Number.isFinite(o.max) && o.max > o.min;
        claim(hasOptions || hasRange,
          hasOptions || hasRange
            ? `${rel.split('/').pop()}: cycle has ${hasOptions ? o.options.length + ' options' : 'a finite range'}`
            : `${rel.split('/').pop()}: cycle has NEITHER options NOR a finite range — nothing to wrap around`);
      }
      Object.values(o).forEach(walk);
    };
    walk(json);
  }

  // 4 · THE FIELD THAT READS AS IF IT WERE HONOURED. 'mult' is hardcoded x2 and
  // never consults `step`. pa_sun declared step 1.5 beside mode 'mul' and would
  // not have got 1.5 even spelled correctly. Nothing is wrong today; this fails
  // the moment someone writes a mult step again believing it works.
  for (const [rel, src] of Object.entries(files)) {
    if (!rel.startsWith(PANELS)) continue;
    let json; try { json = JSON.parse(src); } catch (_) { continue; }
    const walk = (o) => {
      if (Array.isArray(o)) return o.forEach(walk);
      if (!o || typeof o !== 'object') return;
      // A DECLARED mult STEP IS NOW HONOURED, so the claim inverts: what is
      // wrong is a step of 1 or below, which would be a no-op button.
      if (o.mode === 'mult' && o.step != null && o.step <= 1) {
        bad.push(`${rel.split('/').pop()}: mode 'mult' declares step ${o.step} — x${o.step} is a button that does nothing`);
      }
      Object.values(o).forEach(walk);
    };
    walk(json);
  }
  if (!bad.some(b => /does nothing/.test(b))) ok.push("every 'mult' step is above 1 — no no-op buttons");

  // 5 · THE OPTIONS FIELD IS READ. It sat in pa_planetbrush unread for the whole
  // life of the panel.
  claim(/this\.options/.test(files[CLASS]), "the class reads config.options — the field is not decoration");
}

const files = {};
files[CLASS] = R(CLASS);
for (const f of readdirSync(join(ROOT, PANELS))) {
  if (f.endsWith('.json')) files[`${PANELS}/${f}`] = R(`${PANELS}/${f}`);
}

const MUTATIONS = [
  ['a panel declares a mode nobody implements (the real bug)',
    f => ({ ...f, [`${PANELS}/pa_sun.json`]: f[`${PANELS}/pa_sun.json`].replace('"mode": "mult"', '"mode": "mul"') })],
  ["'cycle' is listed but never branched on",
    f => ({ ...f, [CLASS]: f[CLASS].replace("if (this.mode === 'cycle') {", 'if (false) {') })],
  ["a cycle knob loses the list it cycles through",
    f => ({ ...f, [`${PANELS}/pa_planetbrush.json`]: f[`${PANELS}/pa_planetbrush.json`].replace('"options": [', '"unused": [') })],
  ["a mult knob declares a no-op step",
    f => ({ ...f, [`${PANELS}/pa_sun.json`]: f[`${PANELS}/pa_sun.json`].replace('"step": 1.5', '"step": 1') })],
  ['the class stops reading config.options',
    f => ({ ...f, [CLASS]: f[CLASS].replace(/this\.options/g, 'this.x_') })],
];

run(files);
for (const m of ok)  console.log('  PASS  ' + m);
for (const m of bad) console.log('  FAIL  ' + m);
console.log(`\n${ok.length} PASS \u00b7 ${bad.length} FAIL`);

let silent = 0;
if (process.argv.includes('--mutate')) {
  console.log('\nMUTATIONS \u2014 each must make the gate fail.\n');
  for (const [name, fn] of MUTATIONS) {
    run(fn(files));
    const fired = bad.length > 0;
    if (!fired) silent++;
    console.log(`  ${fired ? 'FIRED ' : 'SILENT'}  ${name}${fired ? ` (${bad.length})` : ''}`);
  }
  console.log(`\n${MUTATIONS.length - silent}/${MUTATIONS.length} mutations fire.`);
  run(files);
}
process.exit(bad.length || silent ? 1 : 0);
