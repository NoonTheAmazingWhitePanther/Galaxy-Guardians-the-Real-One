#!/usr/bin/env node
/**
 * tools/map.mjs — THE MAP.
 *
 * Reads the whole repo and answers the only questions that matter before a
 * refactor is safe to attempt:
 *
 *   1. What is actually here?            (every file, its size, its lines)
 *   2. What does each file need?         (the import graph, resolved)
 *   3. What needs each file?             (the reverse graph — the blast radius)
 *   4. What is DANGLING?                 (an import that points at nothing)
 *   5. What is DEAD?                     (a file nothing imports, and that the
 *                                         entry point cannot reach)
 *
 * Run:  node tools/map.mjs            → the report
 *       node tools/map.mjs --json     → machine-readable, for the rename script
 *       node tools/map.mjs --verify   → exit 1 if ANY import is dangling
 *
 * THE VERIFY MODE IS THE POINT. This repo has no build step, so a bad import
 * is not a compile error — it is a 404 at runtime, behind ES-module URL caching,
 * on a phone. A rename that breaks one import string can hide for days. The
 * rename script will run --verify before and after, and it must come back ZERO
 * both times or the rename does not land.
 */
import fs from 'fs';
import path from 'path';

const ROOT  = process.cwd();
const ENTRY = 'js/main.js';
const ARG   = process.argv.slice(2);

// ── walk ──────────────────────────────────────────────────────────────────
function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name.startsWith('.')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const all   = walk('js').map(p => p.split(path.sep).join('/'));
const jsF   = all.filter(f => f.endsWith('.js'));
const jsonF = all.filter(f => f.endsWith('.json'));

// ── the import graph ──────────────────────────────────────────────────────
// Static `import ... from '…'`, bare `import '…'`, `export … from '…'`, and
// dynamic `import('…')`. Anything not starting with . or / is a bare specifier
// (a CDN/package) and is recorded but never resolved against the tree.
// ANCHORED AT LINE START (m flag), and the clause may not cross a quote or a
// semicolon. Without the anchor, the lazy [\s\S]*? happily starts at the word
// "import" inside a COMMENT and runs hundreds of lines to the next quoted
// string — which is exactly what the first run of this script did, inventing
// bare specifiers called "physSpeed" and "currently engaged.". A mapper that
// hallucinates edges is worse than no mapper: it would have sent the rename
// script chasing imports that were never there.
const IMPORT_RE = [
  /^\s*import\s+[^'";]*?\s*from\s*['"]([^'"]+)['"]/gm,   // import x from '…'
  /^\s*import\s*['"]([^'"]+)['"]/gm,                      // import '…'  (side-effect)
  /^\s*export\s+[^'";]*?\s*from\s*['"]([^'"]+)['"]/gm,   // export … from '…'
  /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g,             // dynamic import('…')
];

const imports  = new Map();   // file -> [{spec, resolved|null, bare}]
const rdeps    = new Map();   // file -> Set(importers)
const dangling = [];
const bare     = new Map();   // spec -> [files]

for (const f of jsF) rdeps.set(f, new Set());

for (const f of jsF) {
  const src = fs.readFileSync(f, 'utf8');
  const seen = new Set();
  const list = [];
  for (const re of IMPORT_RE) {
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(src))) {
      const spec = m[1];
      if (seen.has(spec)) continue;
      seen.add(spec);

      if (!spec.startsWith('.') && !spec.startsWith('/')) {
        bare.set(spec, [...(bare.get(spec) || []), f]);
        list.push({ spec, resolved: null, bare: true });
        continue;
      }
      const target = path.posix.normalize(path.posix.join(path.posix.dirname(f), spec));
      const hit = fs.existsSync(target) ? target
                : fs.existsSync(target + '.js') ? target + '.js'
                : null;
      list.push({ spec, resolved: hit, bare: false });
      if (!hit) dangling.push({ from: f, spec });
      else if (rdeps.has(hit)) rdeps.get(hit).add(f);
    }
  }
  imports.set(f, list);
}

// ── reachability from the entry point ─────────────────────────────────────
// A file with zero importers might still be alive (the entry itself). A file
// the entry cannot REACH is dead no matter how many other dead files import it —
// dead code importing dead code is still dead code, and counting importers alone
// would never catch a whole dead island.
const live = new Set();
(function reach(f) {
  if (!f || live.has(f) || !imports.has(f)) return;
  live.add(f);
  for (const i of imports.get(f)) if (i.resolved) reach(i.resolved);
})(ENTRY);

const dead = jsF.filter(f => !live.has(f));

// ── panels: manifest vs disk ──────────────────────────────────────────────
const PDIR = 'js/modules/debug/panels';
let orphanPanels = [], manifest = [];
try {
  manifest = JSON.parse(fs.readFileSync(`${PDIR}/manifest.json`, 'utf8'));
  const onDisk = fs.readdirSync(PDIR).filter(f => f.endsWith('.json') && f !== 'manifest.json');
  orphanPanels = onDisk.filter(f => !manifest.includes(f));
} catch (_) {}

// ── stats ─────────────────────────────────────────────────────────────────
const stat = f => {
  const s = fs.readFileSync(f, 'utf8');
  return { lines: s.split('\n').length, bytes: Buffer.byteLength(s) };
};
const rows = jsF.map(f => ({
  file: f,
  dir: path.posix.dirname(f),
  ...stat(f),
  imports: imports.get(f).filter(i => !i.bare).length,
  importedBy: rdeps.get(f).size,
  live: live.has(f),
})).sort((a, b) => b.lines - a.lines);

// ── output ────────────────────────────────────────────────────────────────
if (ARG.includes('--verify')) {
  if (dangling.length) {
    console.error(`✗ ${dangling.length} DANGLING IMPORT(S):`);
    for (const d of dangling) console.error(`    ${d.from}  →  ${d.spec}`);
    process.exit(1);
  }
  console.log(`✓ ${jsF.length} modules, 0 dangling imports.`);
  process.exit(0);
}

if (ARG.includes('--json')) {
  console.log(JSON.stringify({
    entry: ENTRY,
    files: rows,
    graph: Object.fromEntries([...imports].map(([f, l]) => [f, l])),
    rdeps: Object.fromEntries([...rdeps].map(([f, s]) => [f, [...s]])),
    dangling, dead, orphanPanels, bare: Object.fromEntries(bare),
  }, null, 1));
  process.exit(0);
}

const B = s => `\x1b[1m${s}\x1b[0m`;
const totalLines = rows.reduce((a, r) => a + r.lines, 0);

console.log(B('\n═══ THE MAP ═══════════════════════════════════════════════'));
console.log(`  entry        ${ENTRY}`);
console.log(`  modules      ${jsF.length}   (${live.size} reachable, ${dead.length} dead)`);
console.log(`  panels       ${jsonF.length} json  (${manifest.length} in manifest, ${orphanPanels.length} orphan)`);
console.log(`  total lines  ${totalLines.toLocaleString()}`);

console.log(B('\n─── DANGLING IMPORTS ──────────────────────────────────────'));
if (!dangling.length) console.log('  none — every import resolves to a real file.');
for (const d of dangling) console.log(`  ✗ ${d.from}\n      → ${d.spec}`);

console.log(B('\n─── DEAD MODULES (entry cannot reach them) ────────────────'));
if (!dead.length) console.log('  none.');
for (const f of dead) {
  const r = rows.find(x => x.file === f);
  const by = [...rdeps.get(f)];
  console.log(`  ✗ ${f}  (${r.lines} lines)`);
  if (by.length) console.log(`      imported only by: ${by.join(', ')}  ← itself dead`);
}

console.log(B('\n─── ORPHAN PANEL JSON (on disk, not in manifest) ──────────'));
if (!orphanPanels.length) console.log('  none.');
for (const f of orphanPanels) {
  let id = '?';
  try { id = JSON.parse(fs.readFileSync(`${PDIR}/${f}`, 'utf8')).id; } catch (_) {}
  const clash = manifest.some(m => {
    try { return JSON.parse(fs.readFileSync(`${PDIR}/${m}`, 'utf8')).id === id; } catch (_) { return false; }
  });
  console.log(`  ✗ ${f}   id="${id}"${clash ? '   ⚠ ID COLLIDES WITH A LIVE PANEL' : ''}`);
}

console.log(B('\n─── SIZE BY DIRECTORY ─────────────────────────────────────'));
const byDir = {};
for (const r of rows) (byDir[r.dir] ??= { n: 0, lines: 0 }), byDir[r.dir].n++, byDir[r.dir].lines += r.lines;
for (const [d, v] of Object.entries(byDir).sort((a, b) => b[1].lines - a[1].lines))
  console.log(`  ${String(v.lines).padStart(6)} lines  ${String(v.n).padStart(3)} files  ${d}`);

console.log(B('\n─── THE HEAVY (top 20 by lines) ───────────────────────────'));
console.log('   lines   in  out  file');
for (const r of rows.slice(0, 20))
  console.log(`  ${String(r.lines).padStart(6)}  ${String(r.importedBy).padStart(3)}  ${String(r.imports).padStart(3)}  ${r.file}${r.live ? '' : '   ✗DEAD'}`);

console.log(B('\n─── THE LOAD-BEARING (top 15 by importers) ────────────────'));
console.log('  in   lines  file');
for (const r of [...rows].sort((a, b) => b.importedBy - a.importedBy).slice(0, 15))
  console.log(`  ${String(r.importedBy).padStart(3)}  ${String(r.lines).padStart(6)}  ${r.file}`);

console.log(B('\n─── BARE SPECIFIERS (external, not in the tree) ───────────'));
if (!bare.size) console.log('  none — the tree is fully self-contained.');
for (const [s, fs_] of bare) console.log(`  ${s}  ← ${fs_.length} file(s)`);
console.log('');
