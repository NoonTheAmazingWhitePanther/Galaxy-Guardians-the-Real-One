#!/usr/bin/env node
/**
 * scripts/gen-tree.mjs — THE TREE, REGENERATED.
 *
 * tree.txt was hand-maintained and went stale by three versions: it still
 * announced 1.006 and 418 js files at 1.008 and 450. A file that has to be
 * edited by hand every close is a file that will be wrong at some close.
 *
 * The hiding rules are the ones tree.txt already declared for itself:
 *   · an `x.md` sitting beside an `x.js` is hidden — assume one exists
 *   · generated brain shard folders collapse to a count
 *   · docs/todo/ and archive/ collapse to one line each, they have own indexes
 *
 * One rule is new and is stated in the header it writes: brain/_stale/ also
 * collapses to a count. It is generated, retired, and it was 700 of the 1211
 * lines of the old file.
 *
 * usage: node scripts/gen-tree.mjs [--write]
 */

import { readdirSync, readFileSync, writeFileSync, statSync, mkdirSync, rmSync } from 'node:fs';
import { join, dirname, basename, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const WRITE = process.argv.includes('--write');

const SKIP_ENTRY = new Set(['.git', 'node_modules', '.DS_Store']);
const COLLAPSE = new Map([
  ['archive', 'nothing is ever deleted - retired files live here'],
  ['docs/todo', 'one file per item - see docs/todo/to_tree.txt'],
  ['brain/_stale', 'retired shards'],
  ['brain/cm', 'per-module comment shards'],
  ['brain/fn', 'per-prefix function lists'],
  ['brain/ms', 'per-label probe stamps'],
]);

function version() {
  try {
    const v = readFileSync(join(ROOT, 'VERSION.txt'), 'utf8');
    const name = /version:\s*(.+)/.exec(v)?.[1]?.trim() ?? 'unknown';
    return name;
  } catch { return 'unknown'; }
}

let jsCount = 0, jsLines = 0, roleCount = 0;

function scanStats(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_ENTRY.has(e.name)) continue;
    const p = join(dir, e.name);
    const rel = p.slice(ROOT.length + 1).replace(/\\/g, '/');
    if (e.isDirectory()) {
      if (rel === 'archive' || rel.startsWith('archive/')) continue;
      if (rel === 'brain/_stale') continue;
      scanStats(p);
    } else if (extname(e.name) === '.js' && rel.startsWith('js/')) {
      jsCount++;
      const src = readFileSync(p, 'utf8');
      jsLines += src.split('\n').length;
      if (/^\/\/ @role:/m.test(src.split('\n').slice(0, 8).join('\n'))) roleCount++;
    }
  }
}

function collapseNote(rel) {
  for (const [k, note] of COLLAPSE) if (rel === k) return note;
  return null;
}

function countAll(dir) {
  let n = 0;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_ENTRY.has(e.name)) continue;
    n += e.isDirectory() ? countAll(join(dir, e.name)) : 1;
  }
  return n;
}

const out = [];
const full = [];

/* → gen-tree.md#branches
 * THE ROUTER, AND WHY THE BRANCH IS RECORDED DURING THE WALK.
 *
 * tree.txt was 1,366 tokens against a 1,200 budget, and it was not
 * over-produced: it lists 128 folders and no filenames, exactly as its own law
 * says. 128 folders is simply 1,186 tokens, and no header trim reaches that.
 *
 * So the file is SHARDED, the way brain/ already is: a router at the root and
 * one file per branch under tree/. `js/rendering/` becomes
 * `tree/rendering_tree.txt`; the eleven non-js top-level folders share
 * `tree/root_tree.txt`. Largest shard is 345 tokens, the router is under 300,
 * and nothing at boot is larger than a branch anybody actually asked for.
 *
 * ONE WALK, ONE PRODUCER. The branch is stamped on each row as the walk emits
 * it, rather than parsed back out of the finished text afterwards. Re-deriving
 * the grouping from the rendered indentation would be a second producer of "what
 * is in which branch", and the two would agree until the tree characters changed
 * (ru_08). */
const branchOf = [];        // parallel to out[]: which shard each row belongs to
let CURRENT = 'root';

function walk(dir, prefix) {
  let entries = readdirSync(dir, { withFileTypes: true })
    .filter((e) => !SKIP_ENTRY.has(e.name));

  const names = new Set(entries.map((e) => e.name));
  entries = entries.filter((e) => {
    if (extname(e.name) !== '.md') return true;
    return !names.has(basename(e.name, '.md') + '.js');   // hide the sibling
  });

  entries.sort((a, b) => {
    if (a.isDirectory() !== b.isDirectory()) return a.isDirectory() ? -1 : 1;
    return a.name.localeCompare(b.name);
  });

  entries.forEach((e, i) => {
    const last = i === entries.length - 1;
    const branch = last ? '└── ' : '├── ';
    const p = join(dir, e.name);
    const rel = p.slice(ROOT.length + 1).replace(/\\/g, '/');

    if (e.isDirectory()) {
      // A top-level folder under js/ opens a branch. js/ itself, and every
      // other root folder, belongs to the root shard.
      if (rel.startsWith('js/') && rel.split('/').length === 2) CURRENT = e.name;
      else if (!rel.includes('/')) CURRENT = 'root';

      const note = collapseNote(rel);
      if (note) {
        out.push(`${prefix}${branch}${e.name}/   [${countAll(p)} files - ${note}]`);
        branchOf.push(CURRENT);
        full.push(`${prefix}${branch}${e.name}/   [${countAll(p)} files - ${note}]`);
        return;
      }
      out.push(`${prefix}${branch}${e.name}/`);
      branchOf.push(CURRENT);
      full.push(`${prefix}${branch}${e.name}/`);
      walk(p, prefix + (last ? '    ' : '│   '));
    } else {
      /* → gen-tree.md#folders-only
       * FILENAMES GO TO full, NOT TO out. Every filename in this repo is
       * already in brain/fi/, with path, line count and exports. The header
       * has claimed FOLDERS ONLY since 1.005 and this generator kept emitting
       * 1,202 rows anyway — the cut was made in the SHIPPED tree.txt by hand
       * and never in the producer, so every regeneration silently undid it.
       * That is the same fault bx_files.list had, in a second file, and it is
       * what a hand-edited generated file always does. */
      full.push(`${prefix}${branch}${e.name}`);
    }
  });
}

scanStats(ROOT);
walk(ROOT, '');

/* → gen-tree.md#header
 * THIRTEEN LINES OF PROSE IN A FILE WHOSE JOB IS A FOLDER LIST.
 *
 * The old header cost 180 tokens — 13% of tree.txt — and it was rewritten in
 * full at every close, in a boot-tier file with a 1,200 token budget it was
 * missing by 166. Every sentence in it was true; none of it was a folder.
 *
 * What is kept is what a reader cannot reconstruct: the counts, the fact that
 * it is generated, and the one non-obvious thing — that some entries are
 * collapsed, so an absent folder is not a missing folder. The explanations of
 * WHY each is collapsed moved to gen-tree.md, which is where a reason belongs;
 * this file is read by something with a token budget, its sibling is not. */
const header = [
  `Galaxy-Guardians-the-Real-One/   ${version()}   ${jsCount} js - ${jsLines.toLocaleString('en-US')} lines`,
  `#  FOLDERS ONLY - ${roleCount}/${jsCount} carry @role. Files: brain/bx_files.list`,
  '#  GENERATED by scripts/gen-tree.mjs at every close. Do not hand-edit.',
  '#  COLLAPSED to a count: x.md siblings, brain shards, _stale, docs/todo,',
  '#  archive. Absent here is not missing - see gen-tree.md.',
  '',
].join('\n');

/* → gen-tree.md#shard
 * SHARDS BUILT FROM THE TAGGED ROWS, AND THE ROUTER BUILT FROM THE SHARDS.
 * Neither is written by hand and neither is parsed back out of the other. */
const shards = new Map();               // branch -> rows[]
out.forEach((row, i) => {
  const b = branchOf[i] || 'root';
  if (!shards.has(b)) shards.set(b, []);
  shards.get(b).push(row);
});

const shardName = (b) => `${b}_tree.txt`;
const tok = (t) => Math.round(t.length / 3.42);   // same rough measure as elsewhere

const shardFiles = new Map();
for (const [b, rows] of [...shards].sort((a, b2) => a[0].localeCompare(b2[0]))) {
  shardFiles.set(shardName(b), [
    `${b}/   ${version()}   ${rows.length} folder rows`,
    `#  ONE BRANCH of tree.txt. Routed from tree.txt at the repo root.`,
    `#  FOLDERS ONLY. Filenames are in brain/bx_files.list.`,
    '',
    ...rows,
    '',
  ].join('\n'));
}

/* → gen-tree.md#router
 * THE ROUTER CARRIES THE COUNTS SO A READER CAN CHOOSE BEFORE LOADING.
 * A router that only lists names forces a reader to open a shard to find out
 * whether it was worth opening — which is the cost the sharding was meant to
 * remove. */
const rows = [...shardFiles].sort((a, b) => a[0].localeCompare(b[0]));
const wName = Math.max(...rows.map(([n]) => n.length));
const routerBody = rows.map(([n, t]) => {
  const b = n.replace(/_tree\.txt$/, '');
  const lines = (shards.get(b) || []).length;
  return `  tree/${n.padEnd(wName)}  ${String(lines).padStart(3)} folders  ~${String(tok(t)).padStart(4)} tok`;
});

const text = [
  `Galaxy-Guardians-the-Real-One/   ${version()}   ${jsCount} js - ${jsLines.toLocaleString('en-US')} lines`,
  `#  ROUTER. The tree is sharded under tree/ — one file per branch.`,
  `#  ${roleCount}/${jsCount} carry @role. Filenames: brain/bx_files.list.`,
  `#  GENERATED by scripts/gen-tree.mjs at every close. Do not hand-edit.`,
  `#  A branch is a top-level folder under js/. Everything else is root.`,
  `#  COLLAPSED to a count inside the shards: x.md siblings, brain shards,`,
  `#  _stale, docs/todo, archive. Absent is not missing - see gen-tree.md.`,
  '',
  ...routerBody,
  '',
  `#  ${out.length} folder rows across ${rows.length} shards. Whole tree, every`,
  `#  file: ondemand/tree_full.txt.`,
  '',
].join('\n');

const fullText = header.replace('FOLDERS ONLY', 'EVERY FILE') + full.join('\n') + '\n';

if (WRITE) {
  writeFileSync(join(ROOT, 'tree.txt'), text);
  mkdirSync(join(ROOT, 'tree'), { recursive: true });

  /* → gen-tree.md#stale
   * A SHARD FOR A BRANCH THAT NO LONGER EXISTS IS AN ADDRESS THAT LIES.
   * Rename js/rendering/ and rendering_tree.txt keeps sitting there describing a
   * folder that is gone, with no error and every gate green (ru_11). It is moved
   * to archive/tree/ rather than deleted — ru_03, maximum is orphanage — and the
   * move is REPORTED, because a silent tidy-up is how a reader stops trusting
   * the counts in the router. */
  const stale = readdirSync(join(ROOT, 'tree'))
    .filter((f) => f.endsWith('_tree.txt') && !shardFiles.has(f));
  if (stale.length) {
    mkdirSync(join(ROOT, 'archive/tree'), { recursive: true });
    for (const f of stale) {
      writeFileSync(join(ROOT, 'archive/tree', f), readFileSync(join(ROOT, 'tree', f), 'utf8'));
      rmSync(join(ROOT, 'tree', f));
    }
    console.log(`  archived ${stale.length} stale shard(s) -> archive/tree/: ${stale.join(', ')}`);
  }

  for (const [name, body] of shardFiles) writeFileSync(join(ROOT, 'tree', name), body);
  mkdirSync(join(ROOT, 'ondemand'), { recursive: true });
  writeFileSync(join(ROOT, 'ondemand/tree_full.txt'), fullText);
  console.log(`\n  wrote tree.txt router: ${shardFiles.size} shards · ${out.length} folder rows · ondemand/tree_full.txt: ${full.length} rows`);
  console.log(`  ${jsCount} js · ${jsLines.toLocaleString('en-US')} lines · roles ${roleCount}/${jsCount}\n`);
} else {
  console.log(text.split('\n').slice(0, 24).join('\n'));
  console.log(`\n  (dry run — ${out.length} rows. pass --write)\n`);
}
