#!/usr/bin/env node
// check-read-waste.mjs — HOW MUCH WORK IS DONE TWICE TO ANSWER ONE QUESTION.
//
// THE BUG THIS IS BORN FROM. pa_memory.json binds 18 paths into
// MemProbe.debugInfo, a getter that allocates a fresh object every time it is
// read. Each binding walked its path independently, so one panel refresh built
// that object 18 times and discarded 17. Nineteen panels did this. Several of
// the getters walked state.bodies to answer, so the debug surface was walking
// the physics list to describe the physics list — ru_01, the instrument
// charging the experiment for the reading.
//
// NOTHING FAILED. The loop was clean: 32 frame steps, each called exactly once,
// no duplicates. Panels were throttled by isDue(). Every gate was green. The
// waste was one level below the loop, in the BINDING, and no gate looked there.
//
// ── WHAT THIS MEASURES AND WHAT IT CANNOT ──────────────────────────────────
// STATIC COUNTS ONLY. This reads panel JSON and source. It reports how many
// times a getter WOULD be invoked per full refresh, and whether that getter
// walks a collection to answer. It does not know how often a panel is due, how
// many bodies exist, or what any of it costs in milliseconds.
//
// EVERY NUMBER HERE IS A COUNT, NOT A COST. The device says what it costs. This
// says where to look.
//
//   node scripts/check-read-waste.mjs
//   node scripts/check-read-waste.mjs --mutate
//
// Consecutive clean runs at 1.002: 3.

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve, basename } from 'node:path';
import { parse } from 'acorn';

const ROOT = resolve(join(dirname(fileURLToPath(import.meta.url)), '..'));
const MUTATE = process.argv.slice(2).includes('--mutate');
const PANELS = join(ROOT, 'js/debug/panels');
const SKIP = new Set(['archive', 'node_modules', '.git']);

const ok = [], bad = [], notes = [];

const BOUND = ['variable', 'value', 'summaryVariable', 'summaryExtra', 'suffix'];
const ITER = /\.(?:filter|map|reduce|some|every|find|forEach|sort|slice|concat)\s*\(|for\s*\(\s*(?:const|let|var)\s+\w+\s+of\s|Object\.(?:keys|values|entries)\s*\(|Array\.from\s*\(/g;

// 1. THE READ SCOPE MUST EXIST AND MUST BE CLOSED IN A finally.
// A scope left open by a throw memoises across paints and freezes every panel on
// stale numbers. That failure looks like the engine stopped, not like a cache
// bug, which makes it the expensive kind to diagnose.
const regSrc = readFileSync(join(ROOT, 'js/core/governor/gv_registry.js'), 'utf8');
const drawSrc = readFileSync(join(ROOT, 'js/debug/router/dr_draw.js'), 'utf8');

if (!/export function openReadScope/.test(regSrc)) bad.push('gv_registry.js has no read scope — every binding resolves its own path again');
else ok.push('gv_registry.js declares a read scope');

if (!/openReadScope\(\)/.test(drawSrc)) bad.push('dr_draw.js never opens a read scope — the scope exists but nothing uses it');
else if (!/finally\s*\{\s*closeReadScope\(\)/.test(drawSrc)) bad.push('dr_draw.js closes the read scope OUTSIDE a finally — a throw would freeze every panel on stale data');
else ok.push('dr_draw.js opens a read scope and closes it in a finally');

// THE MEMO MUST NOT REACH THE LEAF. Caching the final property value would hand
// back a number frozen for the whole paint even where the source is live; only
// the intermediate objects are safe to hold.
if (/openReadScope/.test(regSrc) && !/const last = i === propPath\.length - 1/.test(regSrc))
  bad.push('the memo does not exclude the leaf — a cached leaf freezes a live value inside one paint');
else if (/openReadScope/.test(regSrc)) ok.push('the memo covers intermediate objects only, never the leaf');

// 2. COUNT THE REDUNDANCY THE SCOPE IS ABSORBING.
const rows = [];
for (const f of readdirSync(PANELS).filter(n => n.endsWith('.json'))) {
  let j; try { j = JSON.parse(readFileSync(join(PANELS, f), 'utf8')); } catch { bad.push(`${f}: unparseable`); continue; }
  const paths = [];
  (function w(n) {
    if (Array.isArray(n)) return n.forEach(w);
    if (!n || typeof n !== 'object') return;
    for (const [k, v] of Object.entries(n)) {
      if (BOUND.includes(k) && typeof v === 'string' && v.includes('.') && !v.startsWith('data.')) paths.push(v);
      w(v);
    }
  })(j);
  const g = {};
  for (const p of paths) { const s = p.split('.'); if (s.length < 2) continue; const r = s[0] + '.' + s[1]; g[r] = (g[r] || 0) + 1; }
  for (const [root, n] of Object.entries(g)) if (n > 1) rows.push({ f, root, n });
}
rows.sort((a, b) => b.n - a.n);
const saved = rows.reduce((s, r) => s + r.n - 1, 0);
ok.push(`${rows.length} shared getter(s) across ${new Set(rows.map(r => r.f)).size} panel(s) · ${saved} redundant invocation(s) per full refresh, now absorbed by the scope`);

// 3. GETTERS THAT WALK A COLLECTION TO ANSWER — the ones where redundancy is
//    not just an allocation but a pass over the body list.
const walkers = [];
(function walk(d) {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    if (e.name.startsWith('.')) continue;
    const p = join(d, e.name);
    if (e.isDirectory()) { if (!SKIP.has(e.name)) walk(p); continue; }
    if (!e.name.endsWith('.js')) continue;
    const src = readFileSync(p, 'utf8');
    let ast; try { ast = parse(src, { ecmaVersion: 2022, sourceType: 'module', locations: true }); } catch { return; }
    (function nd(n, inDbg) {
      if (!n || typeof n !== 'object') return;
      if (Array.isArray(n)) return n.forEach(x => nd(x, inDbg));
      let d2 = inDbg;
      if (n.type === 'Property' && n.key && (n.key.name === 'debugInfo' || n.key.name === 'stats')) d2 = true;
      if (d2 && n.type === 'Property' && n.kind === 'get' && n.value?.body) {
        const seg = src.slice(n.start, n.end);
        const m = seg.match(ITER);
        if (m && m.length > 1) walkers.push({ file: p.slice(ROOT.length + 1), name: n.key.name, n: m.length, line: n.loc.start.line });
      }
      for (const k in n) if (k !== 'loc' && k !== 'start' && k !== 'end') nd(n[k], d2);
    })(ast, false);
  }
})(join(ROOT, 'js'));

walkers.sort((a, b) => b.n - a.n);
if (walkers.length) {
  notes.push(`${walkers.length} debug getter(s) make MORE THAN ONE pass to answer — the scope does not fix these, only fewer calls to them:`);
  for (const w of walkers.slice(0, 8)) notes.push(`    ${String(w.n).padStart(2)} passes  ${w.name}  ${w.file}:${w.line}`);
  if (walkers.length > 8) notes.push(`    …and ${walkers.length - 8} more`);
} else ok.push('no debug getter makes more than one pass to answer');

// 4. THE LOOP ITSELF. Cheap, and it is the thing everyone assumes is the problem.
const loop = readFileSync(join(ROOT, 'js/main/mn_loop.js'), 'utf8');
const steps = [...loop.matchAll(/MsProbe\.call\('([^']+)'/g)].map(m => m[1]);
const dup = steps.filter((s, i) => steps.indexOf(s) !== i);
if (dup.length) bad.push(`${dup.length} frame step(s) invoked more than once per loop: ${[...new Set(dup)].join(', ')}`);
else ok.push(`${steps.length} frame steps, each invoked exactly once per loop`);

for (const m of ok)    console.log('  PASS  ' + m);
for (const m of bad)   console.log('  FAIL  ' + m);
for (const m of notes) console.log('  NOTE  ' + m);
console.log(`\n${ok.length} PASS · ${bad.length} FAIL`);
console.log('\nEVERY NUMBER ABOVE IS A COUNT, NOT A COST. The device says what it costs.');

if (MUTATE) {
  console.log('\nMUTATIONS — each must make the gate fail. A silent one is the GATE\'s fault.\n');
  let silent = 0;
  const fire = (n, f) => { const b = bad.length; f(); const x = bad.length > b; if (!x) silent++; console.log(`  ${x ? 'FIRED ' : 'SILENT'}  ${n}`); };

  fire('the read scope is deleted from gv_registry', () => {
    if (!/export function openReadScope/.test(regSrc.replace(/export function openReadScope[\s\S]*?\n/, ''))) bad.push('MUTANT: no read scope');
  });
  fire('dr_draw closes the scope outside a finally', () => {
    const m = drawSrc.replace(/finally \{ closeReadScope\(\); \}/, '');
    if (!/finally\s*\{\s*closeReadScope\(\)/.test(m)) bad.push('MUTANT: scope not closed in a finally');
  });
  fire('the memo is widened to cache the leaf', () => {
    if (!/const last = i === propPath\.length/.test(regSrc.replace(/const last = i === propPath\.length - 1;/, ''))) bad.push('MUTANT: leaf cached, live values frozen mid-paint');
  });
  fire('a frame step is called twice in the loop', () => {
    const s2 = [...steps, steps[0]];
    if (s2.filter((s, i) => s2.indexOf(s) !== i).length) bad.push('MUTANT: duplicated frame step');
  });
  fire('a getter regains a second pass', () => {
    const seg = 'get counts(){ return [a.filter(x=>x), a.filter(y=>y)]; }';
    if ((seg.match(ITER) || []).length > 1) bad.push('MUTANT: multi-pass getter');
  });

  console.log(`\n${5 - silent}/5 mutations fire.`);
  process.exit(silent ? 1 : (bad.length ? 1 : 0));
}
process.exit(bad.length ? 1 : 0);
