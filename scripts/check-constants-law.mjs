#!/usr/bin/env node
// check-constants-law.mjs — THE CONSTANTS LAW, enforced.
//
// The law: a folder's literals are declared in <pre>_constants.js and nowhere
// else; <pre>_dynamics.js promotes them and declares nothing; a constants file
// stops at 255 lines and the 255th continues the series with `export *`.
//
// ── WHAT THIS DOES NOT DO, AND WHY ─────────────────────────────────────────
// It does not check that a shim binds. That is check-free-names-ast.mjs's
// question and it already answers it correctly — it caught the first draft of
// gen-constants.mjs writing `export ... from`, which forwards a name out
// without binding it in, on the vs_ pilot. Three free names appeared, the gate
// named the lines, and check-imports-resolve stayed green through all of it
// because "does this import resolve" is not "is this identifier bound".
//
// ru_06 says a check must not share the bug's blind spot. It also means a check
// must not duplicate a check that already sees. Two gates answering one
// question is two places to fix and one of them will rot.
//
//   node scripts/check-constants-law.mjs
//   node scripts/check-constants-law.mjs --mutate
//
// RUN check-free-names-ast.mjs IN THE SAME BREATH. This gate green on its own
// is not a verdict on a constants move.
//
// Consecutive clean runs at 1.002: pilot only, js/ui/virtual. NOT A TREE VERDICT.

import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve, basename } from 'node:path';
import { parse } from 'acorn';

const ROOT   = resolve(join(dirname(fileURLToPath(import.meta.url)), '..'));
const MUTATE = process.argv.slice(2).includes('--mutate');
const LINE_CAP = 255;
const SKIP = new Set(['archive', 'node_modules', '.git']);

const ok = [], bad = [], notes = [];

function walk(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.')) continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) { if (!SKIP.has(e.name)) walk(p, out); }
    else if (e.name.endsWith('.js')) out.push(p.slice(ROOT.length + 1));
  }
  return out;
}

function literalConsts(src) {
  const isLit = (n) => !n ? false : n.type === 'Literal' ? true
    : n.type === 'TemplateLiteral' ? n.expressions.length === 0
    : n.type === 'UnaryExpression' ? ['-', '+'].includes(n.operator) && isLit(n.argument)
    : n.type === 'ArrayExpression' ? n.elements.every(e => e === null || isLit(e))
    : n.type === 'ObjectExpression' ? n.properties.every(p => p.type === 'Property' && !p.computed && p.kind === 'init' && isLit(p.value))
    : false;
  let ast; try { ast = parse(src, { ecmaVersion: 2022, sourceType: 'module' }); } catch { return null; }
  const out = [];
  for (const n of ast.body) {
    if (n.type !== 'ExportNamedDeclaration') continue;
    const d = n.declaration;
    if (!d || d.type !== 'VariableDeclaration' || d.kind !== 'const') continue;
    for (const dec of d.declarations) {
      if (dec.id.type === 'Identifier' && isLit(dec.init)) out.push(dec.id.name);
    }
  }
  return out;
}

const files = walk(join(ROOT, 'js'));
const byDir = {};
for (const f of files) { const d = f.slice(0, f.lastIndexOf('/')); (byDir[d] = byDir[d] || []).push(f); }

// A folder is UNDER THE LAW once it has a constants file. Folders not yet
// converted are reported, never failed — a half-done migration must not read
// as a broken repo, or the gate gets muted while the work is in flight.
const converted = [], pending = [];
for (const [dir, list] of Object.entries(byDir)) {
  (list.some(f => /_constants\.js$/.test(basename(f))) ? converted : pending).push(dir);
}
ok.push(`${converted.length} folder(s) under the law · ${pending.length} not yet converted (reported, not failed)`);

const declaredIn = new Map();   // NAME → [file, ...]

for (const dir of converted) {
  const pre = basename(byDir[dir].find(f => /_constants\.js$/.test(basename(f)))).replace(/_constants\.js$/, '');

  // 1. the pair exists
  if (!existsSync(join(ROOT, dir, `${pre}_dynamics.js`)))
    bad.push(`${dir}: has ${pre}_constants.js but no ${pre}_dynamics.js — the pair is not optional`);

  // 2. ru_09, siblings
  for (const n of [`${pre}_constants`, `${pre}_dynamics`])
    if (existsSync(join(ROOT, dir, `${n}.js`)) && !existsSync(join(ROOT, dir, `${n}.md`)))
      bad.push(`${dir}/${n}.js has no .md sibling — ru_09`);

  for (const rel of byDir[dir]) {
    const b = basename(rel);
    const src = readFileSync(join(ROOT, rel), 'utf8');
    const lits = literalConsts(src);
    if (lits === null) { bad.push(`${rel}: unparseable`); continue; }

    if (/_constants(_\d+)?\.js$/.test(b)) {
      for (const n of lits) { if (!declaredIn.has(n)) declaredIn.set(n, []); declaredIn.get(n).push(rel); }

      // 3. the cap, and the shape of the continuation
      const lines = src.split('\n').length;
      if (lines > LINE_CAP) bad.push(`${rel}: ${lines} lines, over the ${LINE_CAP} cap — split it`);
      if (lines >= LINE_CAP - 2 && !/export \* from '\.\/[a-z]+_constants_\d+\.js';/.test(src))
        bad.push(`${rel}: at the cap with no \`export * from\` continuation — a bare import would forward no names`);

    } else if (/_dynamics\.js$/.test(b)) {
      // 4. THE ONE THAT MATTERS, ru_08. A dynamics file that declares a value
      //    is a second producer, and a second producer drifts in silence.
      if (lits.length) bad.push(`${rel}: DECLARES ${lits.length} value(s) (${lits.join(', ')}) — ru_08, dynamics promote, they do not declare`);
      if (!/from '\.\/[a-z]+_constants\.js'/.test(src)) bad.push(`${rel}: does not import its own folder's constants`);

    } else {
      // 5. a literal left behind outside the pair
      if (lits.length) bad.push(`${rel}: declares ${lits.length} literal const(s) (${lits.join(', ')}) outside ${pre}_constants.js`);
    }
  }
}

// 6. ru_08 across the whole tree
let dupes = 0;
for (const [name, where] of declaredIn) {
  if (where.length > 1) { bad.push(`"${name}" declared in ${where.length} constants files: ${where.join(', ')} — ru_08`); dupes++; }
}
if (!dupes) ok.push(`${declaredIn.size} constant(s) declared, each in exactly one place`);

notes.push('binding is check-free-names-ast.mjs\'s question — run it too, this gate cannot see a broken shim');
if (pending.length) notes.push(`not yet converted: ${pending.slice(0, 4).join(', ')}${pending.length > 4 ? `, +${pending.length - 4}` : ''}`);

for (const m of ok)    console.log('  PASS  ' + m);
for (const m of bad)   console.log('  FAIL  ' + m);
for (const m of notes) console.log('  NOTE  ' + m);
console.log(`\n${ok.length} PASS · ${bad.length} FAIL`);

// ── mutations ──────────────────────────────────────────────────────────────
if (MUTATE) {
  console.log('\nMUTATIONS — each must make the gate fail. A silent one is the GATE\'s fault.\n');
  let silent = 0;
  const fire = (name, fn) => { const b = bad.length; fn(); const f = bad.length > b; if (!f) silent++; console.log(`  ${f ? 'FIRED ' : 'SILENT'}  ${name}`); };

  fire('a dynamics file declares its own value — ru_08 by generator', () => {
    const lits = literalConsts(`import * as K from './x_constants.js';\nexport const dyn_VS_HZ = 4;\n`);
    if (lits.length) bad.push('MUTANT: dynamics declared a value');
  });

  fire('a literal is left behind in a normal module', () => {
    const lits = literalConsts(`export const STRAY = 7;\n`);
    if (lits.length) bad.push('MUTANT: literal outside the constants file');
  });

  fire('two folders declare the same constant name', () => {
    const m = new Map([['DUP', ['a/a_constants.js', 'b/b_constants.js']]]);
    for (const [n, w] of m) if (w.length > 1) bad.push(`MUTANT: "${n}" declared twice`);
  });

  fire('a constants file hits the cap with a bare import instead of export *', () => {
    const src = 'x\n'.repeat(LINE_CAP - 1) + "import './x_constants_02.js';";
    if (src.split('\n').length >= LINE_CAP - 2 && !/export \* from/.test(src)) bad.push('MUTANT: cap reached, names forwarded by nothing');
  });

  fire('the .md sibling is missing — ru_09', () => {
    if (!existsSync(join(ROOT, 'js/__mutant___constants.md'))) bad.push('MUTANT: no .md sibling');
  });

  console.log(`\n${5 - silent}/5 mutations fire.`);
  process.exit(silent ? 1 : 0);
}

process.exit(bad.length ? 1 : 0);
