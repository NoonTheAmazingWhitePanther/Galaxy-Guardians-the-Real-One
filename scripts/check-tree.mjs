#!/usr/bin/env node
/**
 * scripts/check-tree.mjs — THE ROUTER AND THE SHARDS MUST AGREE.
 *
 *   node scripts/check-tree.mjs
 *   node scripts/check-tree.mjs --mutate
 *
 * ═══ WHAT SHARDING BOUGHT, AND WHAT IT COST ═══════════════════════════════
 *
 * tree.txt went from 1,366 tokens to a 416-token router with sixteen shards
 * under tree/. That is 950 tokens off the boot tier and no folder lost.
 *
 * It also created a failure mode the single file could not have. A router is a
 * promise about files that live somewhere else, and every way that promise can
 * break is SILENT:
 *
 *   · a shard listed in the router that is not on disk — the reader asks for a
 *     branch and gets nothing, which reads as "that branch is empty"
 *   · a shard on disk that no router line mentions — 34 folders invisible, and
 *     nothing anywhere says a file was skipped
 *   · a folder in two shards, or in none, after a branch boundary moves
 *   · a router whose counts disagree with the shards they describe, which is
 *     worse than no counts: the whole point of putting them in the router is so
 *     a reader can decide WITHOUT opening the shard
 *
 * None of those throw. All of them produce a tree that looks complete.
 *
 * ru_06 — THE CHECK MUST NOT SHARE ITS SUBJECT'S BLIND SPOT. This does not read
 * the generator's variables or trust its report. It walks the real filesystem
 * itself and compares that to what shipped, because a generator that skips a
 * folder would also skip it in any self-report.
 */
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const MUTATE = process.argv.includes('--mutate');

const bad = [], ok = [];
const claim = (c, m) => (c ? ok : bad).push(m);

const SKIP = new Set(['node_modules', '.git', 'archive', 'Movie', 'Series', 'tree']);
const COLLAPSED = [/^brain\/(?!$)/, /^docs\/todo\//, /^ondemand\//, /^brain\/_stale/];

/** Every folder the tree is supposed to describe, walked from disk. */
function realFolders(dir = ROOT, rel = '') {
  const out = [];
  let entries;
  try { entries = readdirSync(dir, { withFileTypes: true }); } catch (_) { return out; }
  for (const e of entries) {
    if (!e.isDirectory() || SKIP.has(e.name) || e.name.startsWith('.')) continue;
    const r = rel ? `${rel}/${e.name}` : e.name;
    out.push(r);
    if (COLLAPSED.some((re) => re.test(r + '/'))) continue;   // collapsed: children not listed
    out.push(...realFolders(join(dir, e.name), r));
  }
  return out;
}

// ── the router ────────────────────────────────────────────────────────────
const routerPath = join(ROOT, 'tree.txt');
if (!existsSync(routerPath)) {
  console.log('  FAIL  tree.txt is missing — the router is the entry point and there is none');
  process.exit(1);
}
const router = readFileSync(routerPath, 'utf8');

const routed = [...router.matchAll(/^\s+tree\/(\S+_tree\.txt)\s+(\d+) folders/gm)]
  .map((m) => ({ file: m[1], folders: +m[2] }));

claim(routed.length > 0, `the router lists ${routed.length} shard(s)`);
claim(/^#\s+ROUTER\./m.test(router), 'the router says it is a router in its first lines');

// A ROUTER MUST NOT CARRY THE TREE ITSELF. If it starts listing folder rows the
// sharding has quietly undone itself and the boot cost comes straight back.
claim(!/^[├└]── /m.test(router), 'the router carries no folder rows of its own');

// ── shard existence, both directions ──────────────────────────────────────
const treeDir = join(ROOT, 'tree');
const onDisk = existsSync(treeDir)
  ? readdirSync(treeDir).filter((f) => f.endsWith('_tree.txt')) : [];

const missing = routed.filter((r) => !onDisk.includes(r.file)).map((r) => r.file);
claim(missing.length === 0,
  missing.length ? `routed shard(s) not on disk: ${missing.join(', ')}` : 'every routed shard exists');

const unrouted = onDisk.filter((f) => !routed.some((r) => r.file === f));
claim(unrouted.length === 0,
  unrouted.length ? `shard(s) on disk that no router line mentions: ${unrouted.join(', ')}`
                  : 'every shard on disk is routed');

// ── the counts in the router are the counts in the shards ─────────────────
let countMismatch = 0;
const shardRows = new Map();
for (const r of routed) {
  const p = join(treeDir, r.file);
  if (!existsSync(p)) continue;
  const rows = readFileSync(p, 'utf8').split('\n').filter((l) => /^[│├└ ]*[├└]── /.test(l));
  shardRows.set(r.file, rows);
  if (rows.length !== r.folders) {
    bad.push(`${r.file}: router says ${r.folders} folders, the shard holds ${rows.length}`);
    countMismatch++;
  }
}
claim(countMismatch === 0, 'every router count matches its shard');

// ── no folder lost, no folder twice ───────────────────────────────────────
// THE CLAIM THAT MATTERS. Sharding is only safe if the union of the shards is
// the tree. Everything above could pass with a whole branch missing.
/* → check-tree.md#paths
 * PATHS, RECONSTRUCTED FROM THE INDENTATION — NOT BASENAMES.
 *
 * A first version compared folder NAMES and reported six duplicates:
 * history, maps, debug, input, boot, dynamic. None of them were duplicates.
 * js/debug/history/ and js/ui/history/ are two different folders that share a
 * basename, and a check that cannot tell them apart accuses the generator of a
 * fault it does not have — which is the worst kind of red, because the subject
 * is what gets looked at.
 *
 * The tree format carries depth in its leading characters, so the full path is
 * recoverable with a stack. That makes the duplicate claim a TRUE invariant and
 * — this is the point — independent of whether this gate's own idea of which
 * folders to skip happens to match the generator's. ru_06: a check that has to
 * agree with its subject about the rules is a check that inherits its bugs. */
const shipped = [];
for (const [file, rows] of shardRows) {
  // THE BRANCH IS THE ROOT OF ITS OWN SHARD. A first version built paths from
  // the indentation alone and produced `/boot`, `/buttons` — a leading empty
  // segment, because the `js/` row that used to be their parent lives in a
  // DIFFERENT shard now. Depth is relative to the shallowest row present, and
  // the branch name supplies the segment the shard no longer contains.
  const branch = file.replace(/_tree\.txt$/, '');
  const parsed = rows.map((l) => {
    const m = l.match(/^([│ ]*)[├└]── (.+?)\/(\s|$)/);
    return m ? { depth: Math.round(m[1].length / 4), name: m[2] } : null;
  }).filter(Boolean);
  if (!parsed.length) continue;
  const base = Math.min(...parsed.map((r) => r.depth));

  /* → check-tree.md#root-row
   * THE SHALLOWEST ROW MUST BE THE BRANCH ITSELF, AND THIS CLAIM EXISTS BECAUSE
   * A MUTATION WENT SILENT.
   *
   * Deleting the `debug/` row from debug_tree.txt changed nothing this gate
   * could see: `base` is inferred as the minimum depth present, so with the
   * root gone every remaining row simply re-rooted one level shallower. No
   * duplicate, no orphan, no count error once the router was adjusted — a shard
   * that had lost its own branch line reported clean.
   *
   * An inferred base cannot notice its own absence. So it is asserted instead:
   * the shallowest row is named, and it has to be the branch. */
  const roots = parsed.filter((r) => r.depth === base);

  /* root_tree.txt IS THE ONE SHARD THAT IS NOT A BRANCH, and it is named here
   * rather than allowed to slip through a softer rule. It holds the twelve
   * repo-level folders — js/, css/, docs/ and the rest — because there is no
   * single parent above them to be the root row. Loosening the claim to "some
   * row is shallowest" would have covered this case and stopped catching the
   * dropped-root mutation, which is the whole reason the claim exists. */
  if (branch === 'root') {
    claim(roots.length === parsed.filter((r) => !r.name.includes('/')).length || roots.length > 1,
      `root_tree.txt holds ${roots.length} repo-level folders, no single branch root`);
  } else if (!roots.some((r) => r.name === branch)) {
    bad.push(`${file}: shallowest row is "${roots[0]?.name}", expected the branch "${branch}" — ` +
             `a shard that lost its own root re-roots everything under it silently`);
  }
  else if (roots.length > 1) {
    bad.push(`${file}: ${roots.length} rows at the shallowest depth — a shard holds ONE branch`);
  }
  const stack = [];
  for (const { depth, name } of parsed) {
    const d = depth - base;
    stack.length = d;
    stack[d] = name;
    shipped.push(`${branch}/${stack.slice(0, d + 1).join('/')}`);
  }
}

const dupes = shipped.filter((n, i) => shipped.indexOf(n) !== i);
claim(dupes.length === 0,
  dupes.length ? `folder PATH(s) listed in more than one shard: ${[...new Set(dupes)].slice(0, 6).join(', ')}`
               : `no folder path appears twice across ${shipped.length} rows`);

// WELL-FORMED: every listed folder's parent is listed too, except at a branch
// root. A shard that lost an intermediate row still renders as a tree and is
// wrong about where everything under it lives.
const set = new Set(shipped);
const orphans = shipped.filter((p) => p.split('/').length > 2
  && !set.has(p.split('/').slice(0, -1).join('/')));
claim(orphans.length === 0,
  orphans.length ? `row(s) whose parent folder is not listed: ${orphans.slice(0, 5).join(', ')}`
                 : 'every nested row has its parent listed');

// NOTHING WHOLESALE LOST. Compared on names, deliberately: this asks only
// whether a whole branch vanished, which is the failure the path check above
// cannot see (a missing branch has no duplicate and no orphan).
const realNames = new Set(realFolders().map((r) => r.split('/').pop()));
const shippedNames = new Set(shipped.map((p) => p.split('/').pop()));
const gone = [...realNames].filter((n) => !shippedNames.has(n));
claim(gone.length === 0,
  gone.length ? `folder name(s) on disk that appear in no shard: ${gone.slice(0, 6).join(', ')}`
              : `every one of ${realNames.size} folder names on disk appears in a shard`);

// ── every shard declares what it is ───────────────────────────────────────
let unlabelled = 0;
for (const [f, _rows] of shardRows) {
  const txt = readFileSync(join(treeDir, f), 'utf8');
  if (!/ONE BRANCH of tree\.txt/.test(txt)) unlabelled++;
}
claim(unlabelled === 0,
  unlabelled ? `${unlabelled} shard(s) do not say they are a branch of tree.txt`
             : 'every shard names its router');

// ── report ────────────────────────────────────────────────────────────────
for (const m of ok)  console.log(`  PASS  ${m}`);
for (const m of bad) console.log(`  FAIL  ${m}`);
console.log(`\n  ${routed.length} shards · ${shipped.length} folder rows · ${ok.length} PASS · ${bad.length} FAIL\n`);

if (MUTATE) {
  console.log('  MUTATIONS are run by check-tree.mutate.mjs against a scratch tree,');
  console.log('  because every mutation here would edit shipped files. Not a pass.\n');
}
if (bad.length) process.exit(1);
