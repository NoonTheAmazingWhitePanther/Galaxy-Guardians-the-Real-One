#!/usr/bin/env node
// check-imports-resolve.mjs — EVERY NAMED IMPORT MUST EXIST WHERE IT IS TAKEN FROM.
//
// WRITTEN THE DAY IT COST A BOOT, on the device, on the first run.
//
// `ai_clip.js` imported `MeasureStore` from `mx_pages.js`, which has never
// exported it. A missing named export is a PARSE-TIME error in an ES module, so
// the AI console barrel never assembled and the whole app died at boot with a
// SyntaxError — after eight gates had passed it.
//
// WHY NOTHING CAUGHT IT. `check-clip-probe` imports the pure module and reads
// the verb file AS TEXT. **Text cannot fail an import.** Every claim it made
// about `ai_clip.js` was true of a file that could not be loaded. That is ru_06
// in its purest form: the check never executed the thing it was checking, so it
// shared the blind spot completely.
//
// AND `check-dropped-imports` COULD NOT HELP: it compares split outputs against
// pre-split originals, and its originals are gone (R.10). It has been inert for
// artifacts. This asks a different and simpler question of EVERY file.
//
// The DOM is never touched — this reads and resolves, it does not execute. A
// module needing `document` is checked exactly as well as one that does not,
// which is the whole reason it can cover the whole tree.
//
//   node scripts/check-imports-resolve.mjs [--mutate]

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve, relative } from 'node:path';
import * as acorn from 'acorn';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SKIP = new Set(['archive', 'node_modules', '.git', 'Movie', 'Series', 'AiTokenSetup']);

function walk(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') || SKIP.has(e.name)) continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.js')) out.push(p);
  }
  return out;
}

const parse = (src, file) => {
  try { return acorn.parse(src, { ecmaVersion: 2022, sourceType: 'module' }); }
  catch (e) { return { __err: `${e.message} (line ${e.loc?.line})` }; }
};

// → What a module ACTUALLY exports. Every form, because missing one would make
// this gate produce false failures, and a gate that cries wolf gets switched off
// — which is how the original fault survived in the first place.
function exportsOf(ast) {
  const names = new Set();
  let star = false, def = false;
  for (const n of ast.body) {
    if (n.type === 'ExportNamedDeclaration') {
      if (n.declaration) {
        if (n.declaration.type === 'VariableDeclaration')
          for (const d of n.declaration.declarations) collect(d.id, names);
        else if (n.declaration.id) names.add(n.declaration.id.name);
      }
      for (const sp of n.specifiers || []) names.add(sp.exported.name);
      if (n.source) star = star;   // re-export of named — handled by the specifiers above
    } else if (n.type === 'ExportDefaultDeclaration') def = true;
    else if (n.type === 'ExportAllDeclaration') star = true;   // export * — cannot resolve statically
  }
  return { names, star, def };
}

function collect(id, out) {
  if (!id) return;
  if (id.type === 'Identifier') out.add(id.name);
  else if (id.type === 'ObjectPattern') for (const p of id.properties) collect(p.value || p.argument, out);
  else if (id.type === 'ArrayPattern') for (const el of id.elements) el && collect(el, out);
}

function importsOf(ast) {
  const out = [];
  for (const n of ast.body) {
    if (n.type !== 'ImportDeclaration') continue;
    for (const sp of n.specifiers || []) {
      if (sp.type === 'ImportSpecifier') out.push({ name: sp.imported.name, from: n.source.value, kind: 'named', line: n.loc?.start.line });
      else if (sp.type === 'ImportDefaultSpecifier') out.push({ name: 'default', from: n.source.value, kind: 'default', line: n.loc?.start.line });
    }
  }
  return out;
}

function run(files) {
  const ok = [], bad = [];
  const asts = new Map();
  const exp = new Map();

  for (const [rel, src] of files) {
    const ast = parse(src, rel);
    if (ast.__err) { bad.push(`${rel} DOES NOT PARSE — ${ast.__err}`); continue; }
    asts.set(rel, ast);
    exp.set(rel, exportsOf(ast));
  }

  let checked = 0, external = 0;
  for (const [rel, ast] of asts) {
    for (const im of importsOf(ast)) {
      if (!im.from.startsWith('.')) { external++; continue; }   // bare specifier — not ours
      const target = relative(ROOT, resolve(dirname(join(ROOT, rel)), im.from));
      if (!existsSync(join(ROOT, target))) {
        bad.push(`${rel}: imports from '${im.from}' which DOES NOT EXIST`);
        continue;
      }
      const e = exp.get(target);
      if (!e) continue;             // the target failed to parse; already reported
      if (e.star) { checked++; continue; }   // export * — cannot be resolved statically, not a finding
      checked++;
      if (im.kind === 'default') {
        if (!e.def) bad.push(`${rel}: imports DEFAULT from ${target}, which has no default export`);
      } else if (!e.names.has(im.name)) {
        const near = [...e.names].filter(n => n.toLowerCase().includes(im.name.toLowerCase().slice(0, 5))).slice(0, 3);
        bad.push(`${rel}: imports { ${im.name} } from ${target}, WHICH DOES NOT EXPORT IT` + (near.length ? `  \u2014 did you mean ${near.join(', ')}?` : ''));
      }
    }
  }
  return { ok, bad, files: asts.size, checked, external };
}

const paths = walk(join(ROOT, 'js'));
const FILES = paths.map(p => [relative(ROOT, p), readFileSync(p, 'utf8')]);

const r = run(FILES);
console.log(`  ${r.files} modules parsed \u00b7 ${r.checked} relative named/default imports resolved \u00b7 ${r.external} bare specifiers skipped\n`);
for (const m of r.bad) console.log('  FAIL  ' + m);
if (!r.bad.length) console.log('  PASS  every named import exists in the module it is taken from');
console.log(`\n${r.bad.length ? r.bad.length + ' FAIL' : '0 FAIL'}`);

if (process.argv.includes('--mutate')) {
  console.log('\nMUTATIONS \u2014 each must make the gate fail.\n');
  const MUT = [
    ['import a name the target does not export (the real bug)',
      f => f.map(([p, s]) => p.endsWith('ai_clip.js') ? [p, s.replace('import { Pages,', 'import { MeasureStore, Pages,')] : [p, s])],
    // RE-AIMED. It pointed at co_version.js, which DOES export a default — so
    // the mutation was legal and went SILENT, reporting a passing gate. Fifth
    // instance of the inert-mutation class (W.17). ma_page-contexts.js has no
    // default export, which is the condition the mutation is meant to create.
    ['import a default from a module that has none',
      f => f.map(([p, s]) => p.endsWith('mn_loop.js') ? [p, "import Nope from '../ui/maps/ma_page-contexts.js';\n" + s] : [p, s])],
    ['import from a file that does not exist',
      f => f.map(([p, s]) => p.endsWith('mn_loop.js') ? [p, "import { X } from './mn_ghost.js';\n" + s] : [p, s])],
    ['a module stops parsing',
      f => f.map(([p, s]) => p.endsWith('fl_model.js') ? [p, s + '\nfunction ( {'] : [p, s])],
  ];
  let silent = 0;
  for (const [name, fn] of MUT) {
    const m = run(fn(FILES));
    const fired = m.bad.length > r.bad.length;
    if (!fired) silent++;
    console.log(`  ${fired ? 'FIRED ' : 'SILENT'}  ${name}`);
  }
  console.log(`\n${MUT.length - silent}/${MUT.length} mutations fire.`);
  process.exit(r.bad.length || silent ? 1 : 0);
}
process.exit(r.bad.length ? 1 : 0);
