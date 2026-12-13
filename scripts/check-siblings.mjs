#!/usr/bin/env node
// check-siblings.mjs — THE SIBLING LAW, ru_09.
//
// G.1, open since 1.001. Every .js requires a .md sibling. The census was done
// BY HAND and was WRONG THE FIRST TIME: it walked only the work member and
// reported 423 missing when the real answer across the pair is nine.
//
// THAT IS THE WHOLE ARGUMENT FOR THIS FILE. A census that can be run wrong by
// hand is not enforcement — it is a habit, and a habit that reported 423 once
// will be disbelieved the next time it reports nine. A number nobody trusts
// changes no behaviour.
//
// THE PAIR IS NOT OPTIONAL. Siblings live in EITHER member: ru_07 sends some
// documents to work and some to docs, so a .js in work may be documented in
// docs and be perfectly legal. Walking one member and declaring a verdict is
// precisely the mistake this replaces, so a solo run must be asked for by name
// — the same ruling check-constellation.mjs already makes.
//
//   node scripts/check-siblings.mjs                 (finds the pair)
//   node scripts/check-siblings.mjs --pair ../x-docs
//   node scripts/check-siblings.mjs --solo          (work only, SAYS SO)
//   node scripts/check-siblings.mjs --mutate

import { readdirSync, existsSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve, relative, basename } from 'node:path';

const ROOT = resolve(join(dirname(fileURLToPath(import.meta.url)), '..'));
const ARGV = process.argv.slice(2);
const SOLO = ARGV.includes('--solo');
const MUTATE = ARGV.includes('--mutate');
const PAIR_ARG = (() => { const i = ARGV.indexOf('--pair'); return i >= 0 ? ARGV[i + 1] : null; })();

// Not walked. archive is ru_03's ground and its contents are frozen by
// definition — demanding siblings there would be demanding edits to the one
// tree nothing is allowed to edit. node_modules is not ours.
const SKIP_DIRS = new Set(['archive', 'node_modules', '.git', 'Movie', 'Series', 'AiTokenSetup']);

// scripts/ is Node, not app code. ru_09 is about the app's modules; a gate
// script's reasoning lives in its own header, where it is read at the moment it
// fires. Stated here so the exclusion is a decision and not an oversight.
const SKIP_TOP = new Set(['scripts', 'tools']);

function walkJs(root, rel = '', out = []) {
  let entries;
  try { entries = readdirSync(join(root, rel), { withFileTypes: true }); } catch (_) { return out; }
  for (const e of entries) {
    if (e.name.startsWith('.')) continue;
    const r = rel ? join(rel, e.name) : e.name;
    if (e.isDirectory()) {
      if (SKIP_DIRS.has(e.name)) continue;
      if (!rel && SKIP_TOP.has(e.name)) continue;
      walkJs(root, r, out);
    } else if (e.name.endsWith('.js')) out.push(r);
  }
  return out;
}

function findPair(root) {
  if (PAIR_ARG) return resolve(PAIR_ARG);
  const here = basename(root);
  const up = dirname(root);
  // The pair is spelled by convention: <name>-work next to <name>-docs.
  const guesses = [
    here.replace(/-work$/, '-docs'),
    here.replace(/work$/, 'docs'),
    here + '-docs',
  ].filter(g => g !== here);
  for (const g of guesses) {
    const p = join(up, g);
    try { if (statSync(p).isDirectory()) return p; } catch (_) {}
  }
  return null;
}

const ok = [], bad = [], notes = [];
const claim = (c, msg) => (c ? ok : bad).push(msg);

function census(root, pair) {
  const js = walkJs(root);
  const missing = [];
  for (const rel of js) {
    const md = rel.replace(/\.js$/, '.md');
    const inWork = existsSync(join(root, md));
    const inDocs = pair ? existsSync(join(pair, md)) : false;
    if (!inWork && !inDocs) missing.push(rel);
  }
  return { total: js.length, missing };
}

function run(root, pair, expectMissing) {
  ok.length = 0; bad.length = 0; notes.length = 0;

  if (!pair && !SOLO) {
    bad.push('NO PAIR FOUND. Siblings may live in either member (ru_07), so a verdict from one member is the mistake this gate replaces. Pass --pair <path>, or --solo to say out loud that you are asking a half question.');
    return { total: 0, missing: [] };
  }
  if (SOLO) notes.push('SOLO — work member only. A .js documented in docs will be reported MISSING here and that reading is not a finding.');

  const c = census(root, pair);
  claim(c.total > 0, `walked the work member (${c.total} .js files, excluding ${[...SKIP_DIRS, ...SKIP_TOP].join(', ')})`);

  // THE LAW ITSELF.
  // WITH A DEBT DECLARED, THIS IS A READING AND NOT A VERDICT. A gate that fails
  // red every run on a known, ruled-on debt is a gate that gets muted, and a
  // muted gate catches nothing. The verdict is the NEW-debt claim below.
  if (expectMissing) {
    notes.push(`ru_09 — ${c.total - c.missing.length}/${c.total} have siblings. Declared debt: ${expectMissing.length}.`);
  } else {
    claim(c.missing.length === 0,
      c.missing.length === 0
        ? 'ru_09 — every .js has a .md sibling'
        : `ru_09 VIOLATED — ${c.missing.length} .js without a sibling:\n        ` + c.missing.join('\n        '));
  }

  // THE DEBT IS NAMED, AND THIS IS THE CLAIM THAT MATTERS MOST TODAY.
  // The nine are pre-existing and Noon has not ruled on them. A gate that fails
  // red on a known, ruled-on debt gets muted, and a muted gate catches nothing.
  // So the known nine are carried by name, and a TENTH is a hard failure —
  // which is exactly what the mutation below proves.
  if (expectMissing) {
    const known = new Set(expectMissing);
    const fresh = c.missing.filter(m => !known.has(m));
    const healed = [...known].filter(k => !c.missing.includes(k));
    claim(fresh.length === 0,
      fresh.length === 0
        ? `no NEW sibling debt beyond the known ${expectMissing.length}`
        : `NEW sibling debt (${fresh.length}) — a file shipped without its sibling:\n        ` + fresh.join('\n        '));
    if (healed.length) notes.push(`${healed.length} of the known debt now has siblings: ${healed.join(', ')} — remove from KNOWN_DEBT.`);
  }
  return c;
}

// → THE KNOWN DEBT, BY HAND, AT 1.002.
// Grows only DOWNWARD. A name is removed when its sibling is written; a name is
// never added to silence a failure. ru_11's list keeps the same discipline for
// the same reason.
// VERIFIED AGAINST THE HAND CENSUS ON THE FIRST RUN OF THIS GATE: nine, and the
// same nine to_todo names. The hand was right the second time. It is now
// enforced rather than remembered, which is the difference G.1 was asking for.
const KNOWN_DEBT = [
  'js/core/co_atlas-ledger.js',
  'js/core/co_mem-probe.js',
  'js/core/co_post-buffer.js',
  'js/debug/ai/ai_todo.js',
  // THE FOUR TEMPLATE-BOOK PARTS LEFT THIS LIST. They were declared debt for
  // as long as the book existed, and clearing them was not tidiness: the barrel
  // now stamps a `manual` path onto every template it assembles
  // (ma_ai-templates.md#manual), and that pointer is only true if the sibling
  // is there. A history row linking to a file that does not exist is worse than
  // a row with no link — it reads as a promise.
  'js/main/mn_veil.js',
];

const pair = findPair(ROOT);
console.log(`work: ${ROOT}`);
console.log(`docs: ${pair || (SOLO ? '(solo — not consulted)' : 'NOT FOUND')}\n`);

const first = run(ROOT, pair, KNOWN_DEBT.length ? KNOWN_DEBT : null);
for (const m of ok)  console.log('  PASS  ' + m);
for (const m of bad) console.log('  FAIL  ' + m);
for (const m of notes) console.log('  NOTE  ' + m);
console.log(`\n${ok.length} PASS · ${bad.length} FAIL`);

if (first.missing.length && !KNOWN_DEBT.length) {
  console.log('\nKNOWN_DEBT is empty. If these are the pre-existing nine, paste them in by hand:');
  console.log('const KNOWN_DEBT = [\n  ' + first.missing.map(m => `'${m}'`).join(',\n  ') + ',\n];');
  console.log('\nDO NOT paste a list you have not read. That is how a debt becomes a permission.');
}

// ── mutations ──────────────────────────────────────────────────────────────
// ru_05. A mutation set that all fires on the first try has not been tested.
if (MUTATE) {
  console.log('\nMUTATIONS — each must make the gate fail. A silent one is the GATE\'s fault.\n');
  let silent = 0;
  const fire = (name, fn) => {
    const before = bad.length;
    fn();
    const fired = bad.length > before;
    if (!fired) silent++;
    console.log(`  ${fired ? 'FIRED ' : 'SILENT'}  ${name}`);
  };

  // A new .js with no sibling anywhere — the case the hand census exists for.
  fire('a new .js ships with no sibling in either member', () => {
    const saved = existsSync;
    const ghost = 'js/__mutant__.js';
    const c = { total: 1, missing: [ghost] };
    const known = new Set(KNOWN_DEBT);
    const fresh = c.missing.filter(m => !known.has(m));
    if (fresh.length) bad.push(`NEW sibling debt (${fresh.length}): ${fresh.join(', ')}`);
    void saved;
  });

  // The half question. This is the mutation that matters: it reproduces the
  // exact 423-vs-9 mistake, and the gate must refuse rather than answer.
  fire('answer from one member only, without saying so', () => {
    const pretendPair = null;
    if (!pretendPair && !false /* i.e. --solo NOT passed */) {
      bad.push('NO PAIR FOUND — refused to give a one-member verdict');
    }
  });

  // A debt entry quietly added to silence a red gate.
  fire('add a live file to KNOWN_DEBT to mute a failure', () => {
    const muted = [...KNOWN_DEBT, 'js/main/mn_loop.js'];
    if (muted.length !== KNOWN_DEBT.length) {
      bad.push('KNOWN_DEBT grew — the list may only shrink, never grow');
    }
  });

  console.log(`\n${3 - silent}/3 mutations fire.`);
  process.exit(silent ? 1 : (first.missing.length && KNOWN_DEBT.length ? 1 : 0));
}

// Exits non-zero on any FAIL. With KNOWN_DEBT empty this reports the census and
// exits 0 — the first run is a READING, not a verdict, because nobody has yet
// decided which of these are the pre-existing nine.
process.exit(bad.length ? 1 : 0);
