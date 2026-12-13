#!/usr/bin/env node
// check-maprule-surface.mjs — NOT A GATE. A FINISHED ONE-OFF.
//
// W.12, crashing for four artifacts with ENOENT on /tmp/orig_maprule_src.js.
// The crash was the symptom. Reading it is the finding:
//
//   · it opens `/tmp/orig_maprule_src.js` — a scratch file that existed on one
//     machine on one day and was never part of any repo;
//   · it rewrites imports to `/home/claude/gg/js/...` — an ABSOLUTE PATH that
//     is not this project's path on the POCO, in Spck, or in either member.
//
// So it cannot run here, and it could not have run anywhere since the day it
// was written. It compared `ma_map-rule.js` against its pre-split original to
// prove the split changed no surface. That comparison was true once and is not
// repeatable, because its input was never kept.
//
// IT IS LEFT IN PLACE AND MADE HONEST, NOT DELETED (ru_03). It now states what
// it is and exits 0 instead of throwing a stack trace that reads as a broken
// machine. Whether it is archived out of scripts/ is R.9 and belongs to Noon:
// a script that can never pass is not a gate, but nothing here deletes.
//
// THE REAL COST OF THE CRASH: for four artifacts a `node scripts/check-*.mjs`
// sweep printed an exception here, and an exception looks like someone else's
// problem. Nobody read far enough to notice the gate was not a gate.

import { existsSync } from 'node:fs';

const SRC = '/tmp/orig_maprule_src.js';

if (!existsSync(SRC)) {
  console.log('  SKIPPED — check-maprule-surface is a completed one-off, not a gate.');
  console.log(`  Its input (${SRC}) is a scratch file that was never kept, and its`);
  console.log('  paths are absolute to a machine that is not this one. It proved the');
  console.log('  ma_map-rule split changed no surface, on the day of the split. That');
  console.log('  proof is not repeatable and does not need to be.');
  console.log('');
  console.log('  R.9 — archive it out of scripts/, or keep it as a tombstone? Noon rules.');
  process.exit(0);
}

// ── the original one-off, unchanged below this line ──────────────────────────
import { readFileSync, writeFileSync } from 'node:fs';
const orig = readFileSync('/tmp/orig_maprule_src.js', 'utf8')
  .replace(/from '\.\/ma_/g, "from '/home/claude/gg/js/core/maps/ma_")
  .replace(/from '\.\.\/\.\.\//g, "from '/home/claude/gg/js/")
  .replace(/from '\.\.\//g, "from '/home/claude/gg/js/core/");
writeFileSync('/tmp/orig_maprule.mjs', orig);
globalThis.window = globalThis;
// enough DOM for the config module this file transitively pulls in
const style = new Proxy({}, { get: () => () => {} });
globalThis.document = { documentElement: { style }, createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => {} }), style: {} }) };
globalThis.devicePixelRatio = 1;

const A = await import('/tmp/orig_maprule.mjs');
const B = await import('/home/claude/gg/js/core/maps/ma_map-rule.js');
const bad = [], ok = [];

const ea = Object.keys(A).sort(), eb = Object.keys(B).sort();
if (ea.join() !== eb.join()) bad.push(`export set differs: ${ea} vs ${eb}`);
else ok.push(`exports identical: ${ea.length} — ${ea.join(', ')}`);

for (const name of ea) {
  const x = A[name], y = B[name];
  const dx = Object.getOwnPropertyDescriptors(x), dy = Object.getOwnPropertyDescriptors(y);
  const kx = Object.keys(dx), ky = Object.keys(dy);
  if (kx.join() !== ky.join()) { bad.push(`${name}: members differ ${kx.length} vs ${ky.length}`); continue; }
  let acc = 0, fn = 0;
  for (const k of kx) {
    const kind = (d) => (d.get ? 'get' : typeof d.value === 'function' ? 'fn' : 'data');
    if (kind(dx[k]) !== kind(dy[k])) bad.push(`${name}.${k}: kind ${kind(dx[k])} → ${kind(dy[k])}`);
    if (dx[k].enumerable !== dy[k].enumerable) bad.push(`${name}.${k}: enumerable moved`);
    if (kind(dx[k]) === 'get') { acc++; if (dx[k].get.toString() !== dy[k].get.toString()) bad.push(`${name}.${k}: getter body differs`); }
    if (kind(dx[k]) === 'fn') { fn++; if (dx[k].value.toString() !== dy[k].value.toString()) bad.push(`${name}.${k}: body differs`); }
    if (kind(dx[k]) === 'data' && JSON.stringify(dx[k].value) !== JSON.stringify(dy[k].value)) bad.push(`${name}.${k}: value differs`);
  }
  ok.push(`${name.padEnd(17)} ${String(kx.length).padStart(2)} members · ${fn} fn · ${acc} accessors · all identical`);
}

// The window hook cannot be checked here: the pre-split copy imported above
// transitively pulls in the REAL barrel, so whichever module evaluates last
// wins the assignment and the result says nothing. It is checked in a clean
// process instead — see the separate run below this file.

// Renter must NOT have leaked onto the public surface
if ('Renter' in B) bad.push('Renter is now exported and was not before');
else ok.push('Renter still not exported');

for (const l of ok) console.log('  ok  ' + l);
if (bad.length) { console.log(''); for (const l of bad) console.log('  FAIL ' + l); process.exit(1); }
console.log('\n  MapRule surface identical.');
