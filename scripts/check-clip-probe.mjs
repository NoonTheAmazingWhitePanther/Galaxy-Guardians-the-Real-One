#!/usr/bin/env node
// check-clip-probe.mjs — D.3's INSTRUMENT MUST NOT LIE ABOUT ITSELF.
//
// This gate does not measure a clipboard; Node has none. It checks the thing a
// device run cannot: that the probe's ARITHMETIC is right and that its two modes
// stay distinguishable.
//
// WHY THAT SECOND ONE IS THE POINT. AUTO measures three links of a four-link
// chain and is blind to the destination app — which is the most likely place a
// page is being cut. If an AUTO figure could ever be presented without its mode,
// the project would replace a guess (8000) with a measurement of the wrong
// thing, and feel it had made progress. That is worse than the guess, because a
// guess knows it is one.
//
//   node scripts/check-clip-probe.mjs
//   node scripts/check-clip-probe.mjs --mutate

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const P_PROBE = 'js/debug/checks/ck_clip-probe.js';
const P_VERB  = 'js/debug/ai/ai_clip.js';
const R = (p) => readFileSync(join(ROOT, p), 'utf8');

const ok = [], bad = [];
const claim = (c, m) => (c ? ok : bad).push(m);

async function run(files) {
  ok.length = 0; bad.length = 0;

  // Load the real module rather than reading it as text — the arithmetic claims
  // below need it executed, and this file is pure and imports nothing of the app.
  const url = 'data:text/javascript;base64,' + Buffer.from(files[P_PROBE]).toString('base64');
  let M;
  try { M = await import(url); } catch (e) { bad.push('ck_clip-probe.js does not load: ' + e.message); return; }
  const P = M.ClipProbe;

  // 1 · THE PAYLOAD IS EXACTLY THE LENGTH ASKED FOR. A probe that sends 8032
  // when told 8000 measures a boundary that is off by a block.
  claim([1, 31, 32, 33, 1000, 8000].every(n => P.makePayload(n).length === n),
    'makePayload returns exactly the requested length at every size');

  // 2 · IT CONTAINS NOTHING A DESTINATION NORMALISES. A newline or a tab would
  // come back changed and be read as a cut at the first changed byte.
  const big = P.makePayload(4000);
  claim(!/[\n\r\t"'\\]/.test(big), 'the payload has no newline, tab, quote or backslash');
  claim(/^\[00000\]/.test(big), 'the payload opens with its own offset marker');

  // 3 · ROUND TRIP.
  claim(P.readPayload(big, big).exact === true, 'an intact round trip reports exact');

  // 4 · THE CUT IS LOCATED, NOT ESTIMATED. This is the whole reason the payload
  // is marked instead of random.
  const at = P.readPayload(big, big.slice(0, 1500));
  claim(at.cut === 1504 || (at.cut % P.BLOCK === 0 && at.cut <= 1500 + P.BLOCK && at.cut >= 1500 - P.BLOCK),
    `a cut at 1500 is located to the block (got ${at.cut})`);
  claim(P.readPayload(big, big.slice(0, 2048)).cut === 2048, 'a cut on a block boundary is exact');

  // 5 · ALTERED IS NOT CUT, AND THIS IS THE SUBTLE ONE. A destination that
  // strips spaces returns something SHORTER — which a length check reads as
  // truncation and which would set a cap that fixes nothing, because the text
  // was never too long.
  claim(P.readPayload(big, big.replace(/ /g, '')).altered === true,
    'whitespace collapsing reports ALTERED, not a cut');
  claim(P.readPayload(big, 'X' + big).altered === true,
    'a prepended character reports ALTERED — the markers moved');
  claim(P.readPayload(big, big + 'tail').grew === true,
    'a longer reply reports grew — the destination added something');

  // 6 · MODE IS ALWAYS CARRIED. See the header.
  claim(files[P_PROBE].includes('mode:') && /mode: \(/.test(files[P_PROBE]),
    'clipCaps() derives a mode rather than assuming one');
  claim(files[P_PROBE].includes('BLINDSPOT'),
    'the blind spot is a named export, not a comment someone can skip');
  claim((files[P_VERB].match(/mode/gi) || []).length >= 3 && files[P_VERB].includes('blindspot'),
    'every report states which mode produced the number');

  // 7 · THREE RUNS, AND DISAGREEMENT REFUSES TO SET A CAP. One run is not a
  // result — and neither are three that do not agree.
  claim(P.RUNS >= 3, `RUNS is at least three (${P.RUNS})`);
  claim(/unstable\s*\?\s*null|!unstable/.test(files[P_PROBE]),
    'an unstable ladder yields no suggested cap');
  claim(files[P_VERB].includes('NOT applied'),
    'the verb says out loud that an unstable result was not applied');

  // 8 · THE SUGGESTION LEAVES ROOM. Landing a page exactly on the boundary means
  // any header the exporter adds pushes it over.
  claim(/\* 0\.9/.test(files[P_PROBE]), 'the suggested cap is below the measured boundary, not equal to it');

  // 9 · THE LADDER CLIMBS PAST THE CURRENT GUESS. A ladder topping out at 8000
  // could only ever confirm 8000.
  claim(P.LADDER[P.LADDER.length - 1] > 8000,
    `the ladder goes past the 8000 guess (tops at ${P.LADDER[P.LADDER.length - 1]})`);
  claim(P.LADDER.includes(8000), 'the ladder tests the current guess itself');
}

const MUTATIONS = [
  ['payload length drifts by a block',
    f => ({ ...f, [P_PROBE]: f[P_PROBE].replace('return out.slice(0, n);', 'return out;') })],
  ['a newline enters the payload',
    f => ({ ...f, [P_PROBE]: f[P_PROBE].replace("const FILLER = 'abcdefghijklmnopqrstuvwxyz0123456789 ';", "const FILLER = 'abcdefghijklmnopqrstuvwxyz0123456789 \\n';") })],
  ['altered is reported as a cut — a stripped space sets a cap that fixes nothing',
    f => ({ ...f, [P_PROBE]: f[P_PROBE].replace('altered: altered || got.length > sent.length,', 'altered: false,') })],
  ['one run instead of three',
    f => ({ ...f, [P_PROBE]: f[P_PROBE].replace('export const RUNS = 3;', 'export const RUNS = 1;') })],
  ['an unstable ladder sets a cap anyway',
    f => ({ ...f, [P_PROBE]: f[P_PROBE].replace('exact && !unstable ?', 'exact ?') })],
  ['the suggestion lands exactly on the boundary',
    f => ({ ...f, [P_PROBE]: f[P_PROBE].replace('Math.floor(exact * 0.9 / BLOCK)', 'Math.floor(exact / BLOCK)') })],
  ['the ladder tops out at the guess it is meant to test',
    f => ({ ...f, [P_PROBE]: f[P_PROBE].replace('export const LADDER = [1000, 2000, 4000, 8000, 16000, 32000, 64000];', 'export const LADDER = [1000, 2000, 4000, 8000];') })],
  ['the blind spot stops being carried into the report',
    f => ({ ...f, [P_VERB]: f[P_VERB].replace(/blindspot/g, 'note_') })],
];

const BASE = Object.fromEntries([P_PROBE, P_VERB].map(p => [p, R(p)]));
await run(BASE);
for (const m of ok)  console.log('  PASS  ' + m);
for (const m of bad) console.log('  FAIL  ' + m);
console.log(`\n${ok.length} PASS · ${bad.length} FAIL`);

let silent = 0;
if (process.argv.includes('--mutate')) {
  console.log('\nMUTATIONS — each must make the gate fail. A silent one is the GATE\'s fault.\n');
  for (const [name, fn] of MUTATIONS) {
    await run(fn(BASE));
    const fired = bad.length > 0;
    if (!fired) silent++;
    console.log(`  ${fired ? 'FIRED ' : 'SILENT'}  ${name}${fired ? ` (${bad.length})` : ''}`);
  }
  console.log(`\n${MUTATIONS.length - silent}/${MUTATIONS.length} mutations fire.`);
  await run(BASE);
}
process.exit(bad.length || silent ? 1 : 0);
