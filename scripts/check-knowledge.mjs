#!/usr/bin/env node
// check-knowledge.mjs — THE KNOWLEDGE BUNDLE IS NOW THE BOOT FILE. IT MAY NOT BE STALE.
//
// THE RULING, 1.004. Project knowledge is retired: it did not keep pace with the
// chats and updating it daily was harassment. The knowledge zip carries it
// instead, hand-shipped every close and opened FIRST every session.
//
// THAT REMOVES A SAFETY NET AND THIS GATE REPLACES IT. Project knowledge was at
// least present in every chat whether or not anyone maintained it. A hand-carried
// bundle is only as current as the last close, and hand-carried files go stale in
// SILENCE — proven the same session the rule was made: `bx_router.md` read 1.002
// inside a 1.004 artifact, `readme_claude.md` read SuperHorsePirate 1.020 from two
// eras back, and `tree.txt` stamped 1.003 because gen-tree ran before the bump.
// Three of nine files wrong, none of them noticed by anything.
//
// NO GITHUB. The zips are the only copy. A bundle that boots a session with last
// week's tree is not a stale document, it is a wrong map of a repo that moved, and
// every answer drawn from it inherits the error without a warning.
//
//   node scripts/check-knowledge.mjs                 verify the assembled bundle
//   node scripts/check-knowledge.mjs --dir /tmp/kn   verify a staging folder
//
// Consecutive clean runs at 1.004: 3.

import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const ROOT = resolve(join(dirname(fileURLToPath(import.meta.url)), '..'));
const ARGV = process.argv.slice(2);
const DIR  = (() => { const i = ARGV.indexOf('--dir'); return i >= 0 ? resolve(ARGV[i + 1]) : null; })();

const ok = [], bad = [], notes = [];

// THE MANIFEST. Nine files, and the bundle is wrong if any is missing — a bundle
// short one file boots a session that silently cannot answer a whole category of
// question, and nothing about the conversation would look different.
// readme1st.md is FIRST in the reading order and the only generated member of
// the bundle. Absent, the session opens bx_router.md and takes a hand-stamped
// file as the current map — the exact failure of 1.004.
/* → check-knowledge.md#shards
 * THE SIXTEEN TREE SHARDS JOIN THE MANIFEST, NOT AS A SPECIAL CASE.
 *
 * tree.txt going stale is the ORIGINAL PROOF this gate exists for — the
 * comment above records it stamping 1.003 inside a 1.004 artifact, caught by
 * nothing. Sharding it (this session) turned one stampable file into
 * seventeen: the router plus tree/{branch}_tree.txt for each branch. Every one
 * carries a version line, because gen-tree.mjs writes it from the same
 * version() call the router uses — one producer, so this list does not need
 * to know the branch names and does not go stale when a branch is renamed.
 *
 * Read at require-time rather than hardcoded, so a session opened before
 * gen-tree has ever run degrades to checking the router alone instead of
 * failing to find a folder that does not exist yet. */
const SHARDS = (() => {
  try { return readdirSync(join(ROOT, 'tree')).filter((f) => f.endsWith('_tree.txt')); }
  catch (_) { return []; }
})();

const REQUIRED = [
  'readme1st.md',
  'CLAUDE.md', 'readme_claude.md', 'todo_claude.md', 'tree.txt', ...SHARDS,
  'bx_map.list', 'bx_files.list', 'bx_router.md',
  'ru_12_two_answers.md', 'ru_negative.md',
];

// Files that record WHEN A RULE WAS MADE, not when they were shipped. Restamping
// these would falsify the record — a rule ruled at 1.002 was ruled at 1.002
// forever, and a gate that "fixed" it would be erasing history to pass itself.
const DATED_BY_RULING = new Set(['ru_12_two_answers.md', 'ru_negative.md']);

const vsrc = readFileSync(join(ROOT, 'js/core/co_version.js'), 'utf8');
const num = (k) => Number((vsrc.match(new RegExp(`${k}\\s*=\\s*(\\d+)`)) || [])[1]);
const era = num('VERSION_ERA'), major = num('VERSION_MAJOR');
const serial = num('VERSION_SERIAL'), pad = num('VERSION_PAD');
const VER = `${major}.${String(serial).padStart(pad, '0')}`;
const ORD = era * 10 ** (pad + 1) + major * 10 ** pad + serial;

ok.push(`work repo is at ${VER}, ordinal ${ORD}`);

const src = DIR || ROOT;
const at = (f) => {
  if (DIR) return join(DIR, f);
  if (f.startsWith('bx_')) return join(ROOT, 'brain', f);
  if (f.startsWith('ru_')) return join(ROOT, 'docs/rules', f);
  if (SHARDS.includes(f)) return join(ROOT, 'tree', f);
  return join(ROOT, f);
};

// 1. every file present
const missing = REQUIRED.filter(f => !existsSync(at(f)));
if (missing.length) bad.push(`${missing.length} file(s) missing from the bundle: ${missing.join(', ')}`);
else ok.push(`all ${REQUIRED.length} bundle files present`);

// 2. no file stamps an OLDER version
// Matches this project's own version shape only, so a line like "497 js" or a
// hash never reads as a version and the gate cannot cry wolf.
const VERPAT = /\b([1-9])\.(\d{3})\b/g;
let stale = 0, dated = 0;
for (const f of REQUIRED) {
  if (!existsSync(at(f))) continue;
  const t = readFileSync(at(f), 'utf8');

  if (DATED_BY_RULING.has(f)) { dated++; continue; }

  const found = new Set();
  for (const m of t.matchAll(VERPAT)) {
    const v = `${m[1]}.${m[2]}`;
    if (v !== VER) found.add(v);
  }
  // GATE FAULT, CAUGHT ON ITS OWN FIRST RUN. The first rule was "no version but
  // the current one may appear in the header", and it failed all three files that
  // had JUST been correctly restamped — because each says what it used to read,
  // in its header, on purpose. `readme_claude.md` header carries "read
  // SuperHorsePirate 1.020 until 1.004" and that sentence is the whole reason the
  // file is now trustworthy.
  //
  // A gate that fires on the innocent gets muted, and a muted gate sees nothing.
  // ru_06 cuts both ways, three times in two sessions now.
  //
  // THE CORRECT RULE IS PRESENCE, NOT ABSENCE: the header must CLAIM the current
  // version. What else it mentions is the file's business — a stale file cannot
  // pass this, because a stale file does not know the current number to print.
  const head = t.split('\n').slice(0, 12).join('\n');
  const claims = [...head.matchAll(VERPAT)].some(m => `${m[1]}.${m[2]}` === VER);
  if (!claims) { bad.push(`${f}: header does not stamp ${VER} — it reads ${[...new Set([...head.matchAll(VERPAT)].map(m => m[0]))].join(', ') || '(no version at all)'}`); stale++; }
  else if (found.size) notes.push(`${f} also mentions ${[...found].join(', ')} — read as history, header claims ${VER}`);
}
if (!stale) ok.push('no bundle file stamps a version older than the repo');
if (dated) notes.push(`${dated} rule file(s) dated by their RULING, not by ship date — correctly left alone`);

// 2b. THE READING ORDER IS A FACT ABOUT THE BUNDLE, NOT A PREFERENCE.
// Two files claiming first is the same class of fault as two producers for one
// signature (ru_08): both look right in isolation and one is always ignored.
if (existsSync(at('readme1st.md')) && existsSync(at('bx_router.md'))) {
  const r1 = readFileSync(at('readme1st.md'), 'utf8');
  const rt = readFileSync(at('bx_router.md'), 'utf8').split('\n').slice(0, 6).join('\n');
  if (!/#READ\s+1 readme1st\.md\s+2 brain\/bx_router\.md/.test(r1)) bad.push('readme1st.md does not declare the reading order');
  else if (/READ THIS FIRST/i.test(rt)) bad.push('bx_router.md still claims first — two boot files, one ignored');
  else ok.push('reading order stated once and agreed by both files');
  if (!/<!--gen:stamp-->/.test(r1)) bad.push('readme1st.md has no machine regions — it is hand-typed and will go stale');
  else ok.push('readme1st.md is generated (scripts/gen-readme1st.mjs), not hand-stamped');
}

// 3. the retired name must not survive anywhere in the header
for (const f of REQUIRED) {
  if (!existsSync(at(f))) continue;
  const head = readFileSync(at(f), 'utf8').split('\n').slice(0, 12).join('\n');
  for (const dead of ['Galaxy Guardians', 'SuperHorsePirate', 'FLYING GREEN']) {
    if (head.includes(dead) && !/until|was|read |previous|era/i.test(head)) {
      bad.push(`${f}: header carries the retired name "${dead}"`);
    }
  }
}

// 4. THE COST, REPORTED EVERY RUN. Low token count is a declared goal, so the
//    number it is measured against has to be visible without being asked for.
let bytes = 0;
const sizes = [];
for (const f of REQUIRED) { if (!existsSync(at(f))) continue; const b = readFileSync(at(f)).length; bytes += b; sizes.push([f, Math.round(b / 4)]); }
sizes.sort((a, b) => b[1] - a[1]);
const tok = Math.round(bytes / 4);
ok.push(`bundle is ~${tok.toLocaleString()} tokens per session boot`);
notes.push(`heaviest: ${sizes.slice(0, 2).map(s => `${s[0]} ~${s[1].toLocaleString()}`).join(' · ')} — ${Math.round((sizes[0][1] + sizes[1][1]) / tok * 100)}% of the boot cost between them`);

for (const m of ok)    console.log('  PASS  ' + m);
for (const m of bad)   console.log('  FAIL  ' + m);
for (const m of notes) console.log('  NOTE  ' + m);
console.log(`\n${ok.length} PASS · ${bad.length} FAIL`);
process.exit(bad.length ? 1 : 0);
