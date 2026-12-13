#!/usr/bin/env node
// check-budget.mjs — THE BOOT TIER HAS A CEILING AND IT IS HALF OF 41004.
//
// Every file in the boot tier is read before anyone knows whether it is
// relevant. That cost is paid on every session, forever, and it grew without
// anybody watching it: 70,956 tokens at 41004, of which two files were 75%.
//
// A budget nobody enforces is a wish. This is the enforcement.
//
//   BASELINE  70,956 tok   measured at 41004, frozen, never recomputed.
//   CEILING   35,478 tok   exactly half. A hard fail, not a warning.
//
// THE BASELINE IS FROZEN ON PURPOSE. A ceiling derived from "current size" can
// be met by any bundle at any size — it is a mirror, not a limit. Halving a
// number that moves is not halving anything.
//
// PER-MEMBER BUDGETS, because a total-only ceiling lets one file eat the room
// every other file needed and still pass. Each member below has a number and
// the reason it is that number. Raising one is a decision someone makes in this
// file, in writing, and not something that happens by a file quietly growing.
//
// MEASURED, NOT ESTIMATED. Ratios are the ones gen-brain measured with the real
// tokenizer over this repo: .list files tokenize dense (2.28 chars/tok), prose
// does not (3.42). One flat ratio under-reports .list by a third, and the
// direction of that error overflows a context window without warning.
//
//   node scripts/check-budget.mjs
//   node scripts/check-budget.mjs --dir knowledge   measure an assembled bundle
//   node scripts/check-budget.mjs --mutate N        prove the gate can fail
//
// Consecutive clean runs at 1.004: 3.  Mutations fired: 3 of 3.

import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, extname, resolve } from 'node:path';

const ROOT = process.cwd();
const ARGV = process.argv.slice(2);
const DIR  = (() => { const i = ARGV.indexOf('--dir'); return i >= 0 ? resolve(ARGV[i + 1]) : null; })();
const MUT  = ARGV.includes('--mutate') ? Number(ARGV[ARGV.indexOf('--mutate') + 1] || 1) : 0;

import { BASELINE, CEILING, BUDGET } from './lib/budgets.mjs';

/* → check-budget.md#tok
 * The table used to live here AND in gen-brain.mjs, two producers of one
 * value (ru_08), agreeing only because the numbers were copied. Both are now
 * scripts/lib/tok.mjs, and both counts are EXACT when gpt-tokenizer is
 * installed rather than a chars-per-token guess that over-charged .list by
 * 14%. `exact` is printed, because a number that cannot say how it was made
 * gets quoted in a summary as if it were measured. */
import { count, kindOf } from './lib/tok.mjs';
let EXACT = true;
const tok = async (s, e) => {
  const r = await count(s, kindOf(e));
  if (!r.exact) EXACT = false;
  return r.tok;
};

const at = (f) => DIR ? join(DIR, f)
  : f.startsWith('bx_') ? join(ROOT, 'brain', f)
  : f.startsWith('ru_') ? join(ROOT, 'docs/rules', f)
  : join(ROOT, f);

const ok = [], bad = [], notes = [];
const sizes = new Map();
for (const f of Object.keys(BUDGET)) {
  if (!existsSync(at(f))) { bad.push(`${f} absent — a boot member missing is not a saving`); continue; }
  sizes.set(f, await tok(readFileSync(at(f), 'utf8'), extname(f)));
}

/* MUTATIONS. Each is a real way a budget gets broken in practice. */
if (MUT) {
  const M = {
    1: ['one file bloats',   () => sizes.set('readme_claude.md', BUDGET['readme_claude.md'][0] + 1)],
    2: ['roles come back',   () => sizes.set('bx_files.list', 43130)],
    3: ['tree relists files',() => sizes.set('tree.txt', 9485)],
  }[MUT];
  if (!M) { console.log('  --mutate 1..3'); process.exit(2); }
  M[1]();
  notes.push(`MUTATION ${MUT} applied: ${M[0]} — this run MUST fail`);
}

let total = 0, over = 0;
const rows = [...sizes].sort((a, b) => b[1] - a[1]);
for (const [f, n] of rows) {
  total += n;
  const [b, why] = BUDGET[f];
  if (n > b) { bad.push(`${f} is ${n.toLocaleString()} tok, budget ${b.toLocaleString()} — over by ${(n - b).toLocaleString()}. Budget reason: ${why}`); over++; }
}
if (!over && sizes.size) ok.push(`all ${sizes.size} boot member(s) within their own budget`);

const budgeted = Object.values(BUDGET).reduce((n, [b]) => n + b, 0);
if (budgeted > CEILING) bad.push(`the budgets themselves sum to ${budgeted.toLocaleString()}, over the ${CEILING.toLocaleString()} ceiling — the table permits a bundle the ceiling forbids`);
else ok.push(`budgets sum to ${budgeted.toLocaleString()}, within the ${CEILING.toLocaleString()} ceiling (${(CEILING - budgeted).toLocaleString()} reserved)`);

if (total > CEILING) bad.push(`boot tier is ${total.toLocaleString()} tok, ceiling is ${CEILING.toLocaleString()} — over by ${(total - CEILING).toLocaleString()}`);
else ok.push(`boot tier is ${total.toLocaleString()} tok against a ${CEILING.toLocaleString()} ceiling — ${Math.round(total / BASELINE * 100)}% of the ${BASELINE.toLocaleString()} baseline, ${(CEILING - total).toLocaleString()} headroom`);

/* The cut is only honest if the removed bytes are still shipped (ru_03). */
if (DIR) {
  const od = join(DIR, 'ondemand');
  if (!existsSync(od)) bad.push('no ondemand/ in the bundle — the role text and the full tree were CUT, not MOVED. That is a deletion (ru_03)');
  else {
    const n = readdirSync(od).length;
    let t = 0;
    for (const f of readdirSync(od)) t += await tok(readFileSync(join(od, f), 'utf8'), extname(f));
    ok.push(`ondemand/ carries ${n} file(s), ${t.toLocaleString()} tok — shipped and addressable, never read at boot`);
    if (!readdirSync(od).some(f => f.startsWith('bx_ro_'))) bad.push('ondemand/ has no bx_ro_ shards — the roles are gone, not moved');
  }
  const spine = existsSync(join(DIR, 'bx_files.list')) ? readFileSync(join(DIR, 'bx_files.list'), 'utf8') : '';
  if (spine && !/ondemand\/bx_ro_/.test(spine)) bad.push('bx_files.list does not say where the roles went — a reader concludes 497 modules lost them');
  else if (spine) ok.push('bx_files.list names ondemand/bx_ro_<prefix>.list in its header');
}

for (const [f, n] of rows) console.log(`  ${String(n).padStart(6)} / ${String(BUDGET[f][0]).padStart(6)}  ${n > BUDGET[f][0] ? 'OVER' : '    '}  ${f}`);
console.log('');
for (const m of ok)    console.log('  PASS  ' + m);
for (const m of bad)   console.log('  FAIL  ' + m);
for (const m of notes) console.log('  NOTE  ' + m);
console.log(`\n${ok.length} PASS · ${bad.length} FAIL${EXACT ? '' : '   counts are ESTIMATES — gpt-tokenizer is not installed'}`);
process.exit(bad.length ? 1 : 0);
