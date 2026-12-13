#!/usr/bin/env node
// @role: THE CONCATENATION IDENTITY GATE — css/ joined must hash to the PRISTINE sheet recorded at the move, and styles.css must be a current build of it. Two separate claims: nothing was lost in the split, and the artifact on disk is not stale

import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

const ROOT  = process.cwd();
const OUT   = join(ROOT, 'css');
const ORDER = join(OUT, '_order.txt');
const BASE  = join(OUT, '_baseline.sha256');
const DEST  = join(ROOT, 'styles.css');

const OPEN = '/* @gg-stamp',  CLOSE = '@gg-stamp */';
const BOPEN = '/* @gg-built', BCLOSE = '@gg-built */';

let pass = 0, fail = 0;
const claim = (ok, msg) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };

// EXACTLY ONE STAMP, AT THE HEAD, AND NOWHERE ELSE. A second block is a FAIL
// rather than a second removal — that is the only thing stopping a stamp from
// becoming a place a rule can sit unseen by the hash below.
function strip(rel, text) {
  if (!text.startsWith(OPEN)) { claim(false, `${rel} does not open with a stamp block`); return text; }
  const e = text.indexOf(CLOSE);
  if (e < 0) { claim(false, `${rel} stamp block is never closed`); return text; }
  const rest = text.slice(e + CLOSE.length + 1);
  if (rest.includes(OPEN)) claim(false, `${rel} carries a SECOND stamp block — one file, one stamp`);
  return rest;
}

claim(existsSync(ORDER), 'css/_order.txt exists');
claim(existsSync(BASE),  'css/_baseline.sha256 exists — the pristine sheet was recorded');
claim(existsSync(DEST),  'styles.css exists at the repo root');
if (fail) { console.log(`\n${pass} PASS / ${fail} FAIL`); process.exit(1); }

const order = readFileSync(ORDER, 'utf8')
  .split('\n').map(s => s.trim()).filter(s => s && !s.startsWith('#'));
claim(order.length > 0, `_order.txt names ${order.length} parts`);

const dupes = order.filter((r, i) => order.indexOf(r) !== i);
claim(dupes.length === 0, `_order.txt lists each part once${dupes.length ? ` — repeated: ${dupes.join(', ')}` : ''}`);

let body = '', missing = 0;
for (const rel of order) {
  const p = join(OUT, rel);
  if (!existsSync(p)) { missing++; claim(false, `${rel} is named in _order.txt and is missing`); continue; }
  body += strip(rel, readFileSync(p, 'utf8'));
}
claim(missing === 0, 'every part named in _order.txt exists on disk');

// CLAIM ONE — NOTHING WAS LOST IN THE SPLIT. Measured against the hash of the
// hand-written sheet as it stood before the move, NOT against the file the
// builder last wrote. Checking a build against its own output is the
// empty-dataset false PASS wearing a hash.
const hash = createHash('sha256').update(body).digest('hex');
const want = readFileSync(BASE, 'utf8').split('\n')[0].trim();
if (hash !== want) {
  console.log(`      baseline ${want}`);
  console.log(`      built    ${hash}`);
  console.log(`      a RULE changed. If intended, bump css/_baseline.sha256 in the same commit.`);
}
claim(hash === want, `css/ joined hashes to the pristine sheet (${body.length} bytes)`);

// CLAIM TWO — THE ARTIFACT IS NOT STALE. A part edited without a rebuild leaves
// a styles.css the browser still loads and nobody's change is in. The banner is
// stripped and only the banner; the rest must match byte for byte.
const built = readFileSync(DEST, 'utf8');
let served = built;
if (built.startsWith(BOPEN)) {
  const e = built.indexOf(BCLOSE);
  served = e < 0 ? built : built.slice(e + BCLOSE.length + 1);
  claim(e >= 0, 'styles.css generated banner is closed');
} else {
  claim(false, 'styles.css does not open with the generated banner — hand-edited or predates the move');
}
const fresh = served === body;
if (!fresh) {
  const a = served.split('\n'), b = body.split('\n');
  let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++;
  console.log(`      first divergence at line ${i + 1}:`);
  console.log(`        styles.css : ${JSON.stringify((a[i] ?? '<eof>').slice(0, 88))}`);
  console.log(`        css/ parts : ${JSON.stringify((b[i] ?? '<eof>').slice(0, 88))}`);
  console.log(`      run: node scripts/gen-css.mjs`);
}
claim(fresh, 'styles.css is a current build of css/ — not stale');

// WHAT THIS DOES NOT PROVE, every run. It proves the bytes survived and the
// artifact is current. It does not prove the page renders: no browser has
// loaded this sheet, and the four injected widget stylesheets are not in it at
// all — those are still owned by their JS literals and are held by
// check-css-extracted.mjs.
console.log('\n  proves: nothing lost in the split, and styles.css is current.');
console.log('  does NOT prove the page renders. Four widget sheets remain in JS literals.\n');

console.log(`${pass} PASS / ${fail} FAIL`);
process.exit(fail ? 1 : 0);
