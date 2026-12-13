#!/usr/bin/env node
// gen-knowledge.mjs — THE BUNDLE HAS TWO TIERS AND ONLY ONE OF THEM IS A COST.
//
// The knowledge zip may be large. The SESSION may not. What matters is the BOOT
// tier — the files read before any work starts, every time, whether or not they
// turn out to be relevant. At 41004 that tier was 70,305 tokens and two files
// were 75% of it.
//
// THE CUT IS NOT A SUMMARY. Nothing here shortens an argument. It removes a fact
// that was being paid for TWICE:
//
//   bx_files.list  43,130 tok  one line per module: path, lines, hash, exports,
//                              AND the full @role prose for all 497 modules.
//   tree.txt        9,485 tok  every filename again, in a different shape.
//
// A reader needs the SPINE at boot — what exists and where. It needs one
// module's role only when it opens that module, and it needs one folder's
// listing only when it works in that folder. So:
//
//   boot      bx_files.list   spine only, no role text        43,130 -> 13,720
//             tree.txt        folders and counts, no files     9,485 ->    954
//   on demand ondemand/bx_ro_<pre>.list   roles, one file per prefix
//             ondemand/tree_full.txt      the full tree, unchanged
//
// NOTHING IS LOST AND NOTHING IS REWRITTEN. Every byte cut is still shipped in
// the same zip, one directory over, addressed by the prefix the reader already
// has from bx_map.list. ru_03 — this is a move, not a deletion.
//
// ru_08 — THE ROLE TEXT STILL HAS ONE PRODUCER. gen-brain writes it. This script
// only re-shards what gen-brain wrote. If a role differs between the spine and a
// shard, this script is the bug, not gen-brain.
//
//   node scripts/gen-knowledge.mjs              assemble into knowledge/
//   node scripts/gen-knowledge.mjs --check      measure, write nothing

import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { join, basename, extname } from 'node:path';

const ROOT = process.cwd();
const OUT  = join(ROOT, 'knowledge');
const DRY  = process.argv.includes('--check');

// Measured with the real BPE tokenizer over this repo, 2026-07-31. One flat
// ratio under-reports .list files by a third, and under-reporting is the
// direction that overflows a context window without a warning.
const CPT = { '.list': 2.28, '.md': 3.42, '.txt': 3.42 };
const tok = (s, e) => Math.round(s.length / (CPT[e] || 3.42));

const at = (f) =>
  f.startsWith('bx_') ? join(ROOT, 'brain', f)
  : f.startsWith('ru_') ? join(ROOT, 'docs/rules', f)
  : join(ROOT, f);

const BOOT = [
  'readme1st.md', 'bx_router.md', 'CLAUDE.md', 'todo_claude.md',
  'bx_map.list', 'bx_files.list', 'tree.txt',
  'readme_claude.md', 'ru_12_two_answers.md', 'ru_negative.md',
];

const files = new Map();
for (const f of BOOT) {
  if (!existsSync(at(f))) { console.log(`  STOP  ${f} absent — the bundle cannot be assembled short a member`); process.exit(2); }
  files.set(f, readFileSync(at(f), 'utf8'));
}
const before = [...files].reduce((n, [f, t]) => n + tok(t, extname(f)), 0);

/* ── the role shards are COPIED, not reconstructed ─────────────────────── */
// B16 sharded bx_files.list, and this block used to rebuild the roles from its
// sixth column. That column is gone, so reconstruction quietly produced ZERO
// shards — a five-column row took the `< 6` branch meant for headers, and the
// bundle shipped one on-demand file instead of seventy with no error anywhere.
//
// ru_08 — gen-brain has the roles and now writes brain/ro/bx_ro_<prefix>.list
// itself. This script copies them. A bundle that RE-DERIVES a fact from a file
// that used to carry it is a bundle that goes silent the day the shape changes.
const roles = new Map();
const RO = join(ROOT, 'brain/ro');

/* → the fi/ shards must SHIP, or the index points into nothing.
 * bx_files.list is an index after B16: every row names fi/bx_fi_<pre>.list.
 * The bundle ships only boot files and ondemand/, so an index copied in
 * unchanged points a reader at 69 files that are not in the zip — the exact
 * failure the role shards had, in the file that was supposed to fix it.
 * They go to ondemand/ beside the roles, and the index is rewritten to say so. */
const fileShards = new Map();
const FI = join(ROOT, 'brain/fi');
if (existsSync(FI)) {
  for (const f of readdirSync(FI).filter(n => /^bx_fi_.*\.list$/.test(n))) {
    fileShards.set(f.replace(/^bx_fi_|\.list$/g, ''), readFileSync(join(FI, f), 'utf8'));
  }
}
if (!fileShards.size) {
  console.error('  FAIL  brain/fi/ holds no shards. Run gen-brain.mjs first.');
  process.exit(1);
}
files.set('bx_files.list', files.get('bx_files.list')
  .replace(/\bfi\/bx_fi_/g, 'ondemand/bx_fi_')
  .replace('the rows live in fi/', 'the rows live in ondemand/'));
if (existsSync(RO)) {
  for (const f of readdirSync(RO).filter(n => /^bx_ro_.*\.list$/.test(n))) {
    roles.set(f.replace(/^bx_ro_|\.list$/g, ''), readFileSync(join(RO, f), 'utf8').split('\n').filter(Boolean));   // header included, on purpose
  }
}
if (!roles.size) {
  console.error('  FAIL  brain/ro/ holds no role shards. Run gen-brain.mjs first — this script copies, it does not reconstruct.');
  process.exit(1);
}

/* ── tree.txt -> folders and counts ────────────────────────────────────── */
const treeFull = files.get('tree.txt');
const keep = [];
for (const L of treeFull.split('\n')) {
  const t = L.trimEnd();
  if (!t) continue;
  if (t.startsWith('#') || /\[[^\]]*\]\s*$/.test(t) || t.endsWith('/')) keep.push(t);
}
// THE STAMP LINE MUST SURVIVE THE CUT. Caught by check-knowledge on this
// script's first assembled bundle: the folder filter kept only lines ending in
// `/` or `[...]` or starting with `#`, and gen-tree's first line — the one
// carrying "SYANIN 1.004" — is none of those. The bundle assembled clean and
// stamped nothing, which is precisely the silent staleness this whole tier
// exists to stop. A filter that drops the header is not a summary.
// AND THE TEST IS FOR THE CURRENT VERSION, NOT FOR A VERSION. The first form
// asked whether the header contained anything version-shaped and passed on
// gen-tree's own sentence about comments that left the code in 1.002 — a true
// statement about history, satisfying a test about the present. check-knowledge
// was rewritten for this exact fault at 1.004 and this script reintroduced it
// twenty minutes later. Presence of the RIGHT number, never presence of A number.
const vsrc = readFileSync(join(ROOT, 'js/core/co_version.js'), 'utf8');
const vnum = (k) => Number((vsrc.match(new RegExp(`${k}\\s*=\\s*(\\d+)`)) || [])[1]);
const VER  = `${vnum('VERSION_MAJOR')}.${String(vnum('VERSION_SERIAL')).padStart(vnum('VERSION_PAD'), '0')}`;
if (!keep.slice(0, 12).some(L => L.includes(VER))) {
  const stamp = (treeFull.split('\n').find(L => L.includes(VER)) || '').trim();
  if (!stamp) { console.log(`  STOP  tree.txt nowhere stamps ${VER} — run gen-tree.mjs after the bump, not before`); process.exit(2); }
  keep.unshift(stamp);
}
keep.splice(1, 0,
  '#',
  '#  FOLDERS ONLY. Every filename in this repo is already in brain/bx_files.list,',
  '#  with its path, line count and exports. Listing them here as well was the same',
  '#  fact bought twice and it cost 8,531 tokens at every session boot (ru_08).',
  '#  The full tree is ondemand/tree_full.txt — shipped, one directory over.');
files.set('tree.txt', keep.join('\n') + '\n');

/* ── write ─────────────────────────────────────────────────────────────── */
const after = [...files].reduce((n, [f, t]) => n + tok(t, extname(f)), 0);
const onDemandTok =
  [...roles].reduce((n, [, ls]) => n + tok(ls.join('\n'), '.list'), 0) + tok(treeFull, '.txt');

const rows = [...files].map(([f, t]) => [f, tok(t, extname(f))]).sort((a, b) => b[1] - a[1]);
for (const [f, n] of rows) console.log(`  ${String(n).padStart(6)}  ${f}`);
console.log(`  ------  boot ${after.toLocaleString()} tok  (was ${before.toLocaleString()}, cut ${Math.round((1 - after / before) * 100)}%)`);
console.log(`          on demand ${onDemandTok.toLocaleString()} tok in ${roles.size + 1} file(s) — shipped, not read`);

if (DRY) process.exit(0);

mkdirSync(join(OUT, 'ondemand'), { recursive: true });
for (const [f, t] of files) writeFileSync(join(OUT, f), t);
// The shards arrive from brain/ro/ WITH their own header. Wrapping them in a
// second one is what a copy step does when it was written as a build step:
// two #date lines, two #shard lines, and a row count that counts the header.
for (const [pre, ls] of roles) {
  writeFileSync(join(OUT, 'ondemand', `bx_ro_${pre}.list`), ls.join('\n') + '\n');
}
for (const [pre, body] of fileShards) writeFileSync(join(OUT, 'ondemand', `bx_fi_${pre}.list`), body);
writeFileSync(join(OUT, 'ondemand', 'tree_full.txt'), treeFull);
console.log(`  wrote knowledge/ — ${files.size} boot file(s), ${roles.size + fileShards.size + 1} on demand`);
