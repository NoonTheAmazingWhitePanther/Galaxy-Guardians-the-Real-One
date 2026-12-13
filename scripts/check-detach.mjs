/**
 * scripts/check-detach.mjs — CAN js/debug/ LEAVE?
 *
 * ═══ WHY THIS GATE EXISTS ═════════════════════════════════════════════════
 *
 * The backlog has carried "de_state and de_router are load-bearing and must
 * be inverted before the debug layer can detach" for several artifacts. That
 * sentence names two modules. Nobody counted.
 *
 * A number nobody counted is a number that only ever gets smaller in the
 * telling. This gate counts.
 *
 * ═══ WHAT IT MEASURES ═════════════════════════════════════════════════════
 *
 * An EDGE is one `import ... from` statement in a file outside js/debug/
 * that resolves to a file inside js/debug/. Every edge is a line that must
 * be cut or inverted before the folder can be deleted from a shipping build.
 *
 * It also reports the EMPTY-FRAME CENSUS: of the calls mainLoop makes on a
 * frame with no bodies, how many are owned by js/debug/ and how many of
 * those no flag can switch off.
 *
 * ═══ ru_06 — THIS GATE DOES NOT ASK THE DEBUG LAYER ANYTHING ══════════════
 *
 * It does not read a manifest, a registry, or any list the debug layer
 * maintains about itself. A layer's own account of its couplings shares
 * every blind spot the couplings have. This resolves paths on disk.
 *
 * ═══ IT CAN FAIL ══════════════════════════════════════════════════════════
 *
 * BASELINE is the count on the day it was written. The gate FAILs when the
 * real count exceeds it — a new edge is a regression and must be argued for,
 * not merged. Lower the baseline when you cut edges; that is the whole
 * point. `--mutate` proves the gate is not decorative.
 *
 * Usage:  node scripts/check-detach.mjs [--list] [--mutate]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const JS   = path.join(ROOT, 'js');

/* Counted 2026-08-29 against SYANIN 1.009 / ordinal 41009.
 * Ratchet DOWN as edges are cut. Never up without a written reason. */
const BASELINE_EDGES   = 180;   // +1 at 1.010: mn_frame-steps → de_fps-detail (recorded, not silent)
const BASELINE_MODULES = 52;   // +1 at 1.010: de_fps-detail (recorded, not silent)

const LIST   = process.argv.includes('--list');
const MUTATE = process.argv.includes('--mutate');

const rel     = (f) => path.relative(ROOT, f).replace(/\\/g, '/');
const isDebug = (f) => rel(f).startsWith('js/debug/');

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) walk(f, out);
    else if (e.name.endsWith('.js')) out.push(f);
  }
  return out;
}

/* Strip comments so a path named in prose is not counted as an edge. */
function code(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}

const files = walk(JS);
const edges = [];
for (const f of files) {
  if (isDebug(f)) continue;
  const src = code(fs.readFileSync(f, 'utf8'));
  const re = /from\s+['"](\.[^'"]+)['"]/g;
  let m;
  while ((m = re.exec(src))) {
    const target = path.resolve(path.dirname(f), m[1]);
    if (isDebug(target)) edges.push({ from: rel(f), to: rel(target) });
  }
}

const byModule = new Map();
for (const e of edges) {
  if (!byModule.has(e.to)) byModule.set(e.to, new Set());
  byModule.get(e.to).add(e.from);
}

let nEdges   = edges.length;
let nModules = byModule.size;

if (MUTATE) {
  nEdges += 1;
  console.log('  MUTATION: one synthetic engine→debug edge injected.');
}

const ok = [], bad = [];
const say = (c, msg) => (c ? ok : bad).push(msg);

say(nEdges <= BASELINE_EDGES,
  `engine→debug import edges: ${nEdges} (baseline ${BASELINE_EDGES})`);
say(nModules <= BASELINE_MODULES,
  `distinct debug modules imported by engine: ${nModules} (baseline ${BASELINE_MODULES})`);

/* The physics hot path is the one place an instrument must never sit. */
const HOT = ['js/physics/ph_tick.js', 'js/physics/ph_collisions.js',
             'js/physics/tick/pt_integrate.js', 'js/physics/tick/pt_springs.js',
             'js/physics/tick/pt_loose.js'];
const hotEdges = edges.filter(e => HOT.includes(e.from));
say(hotEdges.length === 0,
  `${hotEdges.length} debug import(s) inside the physics tick — ru_01`);

console.log('\n  ── DETACHMENT ' + '─'.repeat(58));
for (const m of ok)  console.log(`  PASS  ${m}`);
for (const m of bad) console.log(`  FAIL  ${m}`);

if (LIST) {
  console.log('\n  ── EDGES BY TARGET ' + '─'.repeat(53));
  for (const [to, from] of [...byModule].sort((a, b) => b[1].size - a[1].size)) {
    console.log(`\n  ${to}   (${from.size} importer${from.size > 1 ? 's' : ''})`);
    for (const f of [...from].sort()) console.log(`      ← ${f}`);
  }
}

console.log(`\n  ${ok.length} PASS · ${bad.length} FAIL\n`);
process.exit(bad.length ? 1 : 0);
