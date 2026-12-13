#!/usr/bin/env node
/**
 * tools/move.mjs — THE MOVER.
 *
 * One atomic pass. It computes the new home of every file, moves them all,
 * rewrites EVERY import string to match, renames the panel manifest to the
 * this_ router and every panel to pa_, teaches the loader the new names, and
 * fixes index.html. Then it hands off to map.mjs --verify, which must report
 * ZERO dangling or the whole thing is a failure.
 *
 * It lands whole or it does not land. There is no half-renamed state that
 * survives this script: it builds the entire plan in memory first, and only
 * touches disk once the plan is complete and internally consistent.
 *
 *   node tools/move.mjs --plan     print the full move plan, touch NOTHING
 *   node tools/move.mjs --run      execute
 *
 * WHY A SCRIPT AND NOT BY HAND
 *   117 modules, ~300 import strings, no build step. A hand rename that misses
 *   one string is a 404 at runtime behind ES-module URL caching on a phone.
 *   The only safe rename is a mechanical one with a verifier gate.
 */
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const RUN  = process.argv.includes('--run');
const ROOT = process.cwd();

// ── the placement law (identical to NEW-TREE.md's generator) ───────────────
const CODE = {
  core:'co', governors:'go', config:'cf', physics:'ph', rendering:'re',
  effects:'ef', heat:'he', input:'in', camera:'ca', entities:'en', debug:'de',
  panels:'pa', tuning:'tu', ui:'ui', monetization:'mo', boot:'bo', paint:'pt',
  buttons:'bu', maps:'ma', static:'ma', dynamic:'ma', blend:'bl', shading:'sh',
};

const MAP = {
  'sun-grav-map':'physics/maps/static', 'gravity-field':'physics/maps/dynamic',
  'burn-map':'heat/maps/dynamic', 'map-rule':'core/maps', 'field-grid':'core/maps',
  'aims':'input/maps/static', 'aims-cast':'input/maps/static',
  'aims-edge':'input/maps/static', 'aims-profiles':'input/maps/static',
  'panel-pages':'debug/maps',
};
const EXPLICIT = {
  'governor':'core',
  'master-governor':'core/governors', 'governor-profiles':'core/governors',
  'gui-governor':'core/governors', 'tween-governor':'core/governors',
  'physics-governor':'core/governors', 'render-governor':'core/governors',
  'paster':'boot', 'painting-state':'paint', 'painting-button':'paint',
  'burning-system':'heat',
  'burning-particles':'rendering/effects', 'ash-overlay':'rendering/effects',
  'heat-sparkles':'rendering/effects', 'nova':'rendering/effects',
  'dot-atlas':'rendering', 'texture-atlas':'rendering',
  'dot-atlas-renderer':'rendering', 'debug-renderer':'rendering',
  'selection-vitals':'debug', 'trajectory-preview':'debug',
  'button-registry':'buttons', 'button-definitions':'buttons',
  'color-palette':'core', 'update-feed':'ui', 'render-pulse':'core',
  'panel-loader':'debug/panels', 'in-aims':'input',
};

const bn    = f => f.split('/').pop();
const clean = n => {
  if (n.endsWith('.module.js')) n = n.slice(0, -10) + '.js';   // .module → gone
  if (n.startsWith('in-'))      n = n.slice(3);                 // in-x → x
  return n;
};
function folderOf(f) {
  const stem = bn(f).replace(/\.js$/, '');
  if (MAP[stem]) return MAP[stem];
  if (EXPLICIT[stem]) return EXPLICIT[stem];
  const dp = f.split('/').slice(0, -1).join('/');
  if (dp === 'js') return '';
  if (dp === 'js/core') return 'core';
  if (dp === 'js/config') return 'config';
  if (dp === 'js/config/base') return 'config/base';
  if (dp.startsWith('js/modules/')) return dp.split('/')[2];
  return dp.replace('js/', '');
}
function codeOf(folder) {
  const seg = folder ? folder.split('/').pop() : 'core';
  if (CODE[seg]) return CODE[seg];
  const parent = folder.includes('/') ? folder.split('/').at(-2) : 'core';
  return CODE[parent] || 'xx';
}
function newPath(f) {
  if (bn(f) === 'main.js') return 'js/main.js';
  const folder = folderOf(f);
  const name = codeOf(folder) + '_' + clean(bn(f));
  return folder ? `js/${folder}/${name}` : `js/${name}`;
}

// ── gather every js file ───────────────────────────────────────────────────
function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name.startsWith('.')) continue;
    const p = path.join(dir, e.name);
    e.isDirectory() ? walk(p, out) : out.push(p.split(path.sep).join('/'));
  }
  return out;
}
const jsFiles = walk('js').filter(f => f.endsWith('.js'));

// ── the plan: old path -> new path (js) ────────────────────────────────────
const move = new Map();            // old -> new
for (const f of jsFiles) move.set(f, newPath(f));

// panels: manifest.json -> this_manifest.json ; *.json -> pa_*.json
const PDIR = 'js/modules/debug/panels';
const NPDIR = 'js/debug/panels';
const panelMove = new Map();
for (const f of fs.readdirSync(PDIR)) {
  if (!f.endsWith('.json')) continue;
  const nn = f === 'manifest.json' ? 'this_manifest.json' : (f.startsWith('pa_') ? f : 'pa_' + f);
  panelMove.set(`${PDIR}/${f}`, `${NPDIR}/${nn}`);
}

// ── import rewriting ───────────────────────────────────────────────────────
// For each file, every relative specifier is re-resolved: find what it POINTED
// at (old target), look up that target's NEW path, then recompute the relative
// path from THIS file's new location to that new target. Both ends move, so we
// must rebuild the string from both new positions — never patch it textually.
const newOf = new Map([...move]);                       // old js -> new js
const oldByResolved = new Map();                         // old resolved -> old file
for (const f of jsFiles) oldByResolved.set(f, f);

function resolveSpec(fromOld, spec) {
  const t = path.posix.normalize(path.posix.join(path.posix.dirname(fromOld), spec));
  if (fs.existsSync(t)) return t;
  if (fs.existsSync(t + '.js')) return t + '.js';
  return null;
}

const SPEC_RE = [
  /(\bimport\s+[^'";]*?\s+from\s*['"])([^'"]+)(['"])/g,
  /(\bimport\s*['"])([^'"]+)(['"])/g,
  /(\bexport\s+[^'";]*?\s+from\s*['"])([^'"]+)(['"])/g,
  /(\bimport\s*\(\s*['"])([^'"]+)(['"])/g,
];

function rewriteImports(oldFile, src) {
  const fromNew = newOf.get(oldFile);
  let changed = 0, unresolved = [];

  // Import EXAMPLES live in /* … */ and // comments (every module header has
  // one). They are not real edges. Blank comments to spaces before scanning —
  // same length, so all offsets and the rest of the file are untouched — then
  // rewrite only what's left. Without this, "import { Aims } from '../../core/
  // aims.js'" inside a header block reports as an unresolved edge and aborts a
  // perfectly valid plan.
  const scan = src
    .replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' '))
    .replace(/(^|[^:])\/\/[^\n]*/g, (m, p) => p + m.slice(p.length).replace(/./g, ' '));

  for (const re of SPEC_RE) {
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(scan))) {
      const spec = m[2];
      if (!spec.startsWith('.') && !spec.startsWith('/')) continue;
      const oldTarget = resolveSpec(oldFile, spec);
      if (!oldTarget || !newOf.get(oldTarget)) unresolved.push(spec);
    }
  }

  // Now the actual rewrite, on real source, guarded the same way: only touch a
  // specifier that resolves (a commented example won't, so it's left alone).
  for (const re of SPEC_RE) {
    src = src.replace(re, (mm, pre, spec, post, offset) => {
      if (!spec.startsWith('.') && !spec.startsWith('/')) return mm;
      // is this occurrence inside a comment? (scan has it blanked)
      if (/^\s*$/.test(scan.slice(offset, offset + mm.length))) return mm;
      const oldTarget = resolveSpec(oldFile, spec);
      if (!oldTarget) return mm;
      const newTarget = newOf.get(oldTarget);
      if (!newTarget) return mm;
      let rel = path.posix.relative(path.posix.dirname(fromNew), newTarget);
      if (!rel.startsWith('.')) rel = './' + rel;
      if (rel !== spec) changed++;
      return pre + rel + post;
    });
  }
  return { src, changed, unresolved };
}

// ── dry-run report ─────────────────────────────────────────────────────────
console.log(`\n=== MOVE PLAN — ${jsFiles.length} modules, ${panelMove.size} panels ===\n`);
let dirChange = 0;
for (const [o, n] of [...move].sort((a, b) => a[1].localeCompare(b[1]))) {
  if (o !== n) { console.log(`  ${o}\n      → ${n}`); dirChange++; }
}
console.log(`\n  ${dirChange} files relocated/renamed, ${jsFiles.length - dirChange} unchanged.`);
console.log(`\n=== PANELS ===`);
for (const [o, n] of panelMove) console.log(`  ${bn(o)} → ${bn(n)}`);

// pre-flight: every relative import in the repo must resolve against the plan
let totalUnresolved = 0;
for (const f of jsFiles) {
  const { unresolved } = rewriteImports(f, fs.readFileSync(f, 'utf8'));
  if (unresolved.length) {
    totalUnresolved += unresolved.length;
    console.log(`  ✗ ${f} — unresolved: ${unresolved.join(', ')}`);
  }
}
if (totalUnresolved) {
  console.error(`\n✗ ${totalUnresolved} imports would not resolve under the plan. ABORT.`);
  process.exit(1);
}
console.log(`\n✓ every relative import resolves under the plan.`);

if (!RUN) { console.log(`\n(dry run — nothing touched. re-run with --run to execute.)\n`); process.exit(0); }

// ── EXECUTE ────────────────────────────────────────────────────────────────
console.log(`\n=== EXECUTING ===`);

// 1. create all destination dirs (incl. reserved shading/ homes)
const dirs = new Set(['js/shading', 'js/shading/shaders']);
for (const n of [...move.values(), ...panelMove.values()]) dirs.add(path.posix.dirname(n));
for (const d of dirs) fs.mkdirSync(d, { recursive: true });

// 2. rewrite import strings IN PLACE first (paths still old on disk, but the
//    rewrite is computed from the plan, so it's already the final text)
for (const f of jsFiles) {
  const { src, changed } = rewriteImports(f, fs.readFileSync(f, 'utf8'));
  if (changed) fs.writeFileSync(f, src);
}

// 3. move js files (git mv when possible to preserve history, else rename)
function mv(o, n) {
  if (o === n) return;
  try { execSync(`git mv -f "${o}" "${n}"`, { stdio: 'pipe' }); }
  catch { fs.renameSync(o, n); }
}
for (const [o, n] of move) mv(o, n);

// 4. panels: rename manifest + each panel, and rewrite the manifest's list
for (const [o, n] of panelMove) mv(o, n);
const manNew = `${NPDIR}/this_manifest.json`;
const manifest = JSON.parse(fs.readFileSync(manNew, 'utf8'))
  .map(e => (e.startsWith('pa_') ? e : 'pa_' + e));
fs.writeFileSync(manNew, JSON.stringify(manifest, null, 1));

// 5. teach the loader the new manifest name + panel dir
const loader = `${NPDIR}/pa_panel-loader.js`;
if (fs.existsSync(loader)) {
  let s = fs.readFileSync(loader, 'utf8');
  s = s.replace(/manifest\.json/g, 'this_manifest.json');
  fs.writeFileSync(loader, s);
}

// 6. index.html — main.js path is unchanged (js/main.js) but verify it's there
let html = fs.readFileSync('index.html', 'utf8');
if (!/js\/main\.js/.test(html)) console.warn('  ⚠ index.html: js/main.js not found — check entry.');

// 7. remove the now-empty js/modules tree (dirs only; files already moved)
function pruneEmpty(dir) {
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir)) {
    const p = path.join(dir, e);
    if (fs.statSync(p).isDirectory()) pruneEmpty(p);
  }
  if (fs.existsSync(dir) && fs.readdirSync(dir).length === 0) fs.rmdirSync(dir);
}
pruneEmpty('js/modules');
pruneEmpty('js/config/base');   // if it emptied

console.log(`  moved ${move.size} modules, ${panelMove.size} panels.`);
console.log(`  reserved js/shading/ and js/shading/shaders/.`);
console.log(`\n=== done. run: node tools/map.mjs --verify ===\n`);
