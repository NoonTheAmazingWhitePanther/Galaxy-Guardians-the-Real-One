#!/usr/bin/env node
// gen-constants.mjs — THE CONSTANTS LAW. Every folder that holds .js gets two
// siblings: <pre>_constants.js and <pre>_dynamics.js.
//
// THE RULING (Noon, 1.002). Whatever imports constants imports them from the
// same place; whatever imports dynamics imports them from the same place. The
// first two imports of a module are then the same two everywhere in the repo,
// and a reader — human or model — knows where a literal lives before opening
// the file.
//
// THE PREFIX IS NOT A CHOICE. All 78 folders holding .js already resolve to
// exactly one prefix, measured, zero mixed. So the name of the pair is derived,
// never invented, and this generator makes no naming decision at all.
//
// ── WHAT MOVES ─────────────────────────────────────────────────────────────
// Module-level `export const NAME = <literal>` and nothing else. Literal means
// number, string, boolean, null, template with no expressions, unary minus on a
// number, or an array/object built only from those, to any depth. The instant an
// initializer names an identifier it is not a constant, it is a computation with
// a dependency, and moving it would move an import edge the author chose.
//
// FUNCTIONS DO NOT MOVE. `export const F = () => {}` is code. A constants file
// that holds behaviour is a module with a misleading name.
//
// ── WHY THIS IS NOT ru_08 ──────────────────────────────────────────────────
// ONE PRODUCER PER SIGNATURE. The value is DECLARED exactly once, in
// _constants.js. The origin file keeps its public surface with a re-export —
// `export { NAME } from './x_constants.js'` — which forwards, it does not
// declare. Every existing import site keeps working untouched and there is
// never a second copy to drift.
//
// _dynamics.js DECLARES NOTHING. It imports the constants and promotes them
// into the knob table, so `dyn_NAME` is a knob ADDRESS, not a second variable.
// A dyn_ that declared its own 95 next to a constant 95 would be exactly the
// silent drift that left pa_memory blank for ten subsystems. It does not.
//
// ── PASSES ─────────────────────────────────────────────────────────────────
//   A  move + re-export shim.  Zero import-site churn. Reversible. This file.
//   B  rewrite import sites to point at the pair. Separate script, separate
//      session, run only with pass A green and a device boot behind it.
//
//   node scripts/gen-constants.mjs                    report only, writes nothing
//   node scripts/gen-constants.mjs --dir js/core/maps pilot one folder
//   node scripts/gen-constants.mjs --apply            the whole tree
//
// ru_03: writes new files and rewrites origins in place. Run on a clean tree.

import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve, basename } from 'node:path';
import { parse } from 'acorn';

const ROOT   = resolve(join(dirname(fileURLToPath(import.meta.url)), '..'));
const ARGV   = process.argv.slice(2);
const APPLY  = ARGV.includes('--apply');
const ONEDIR = (() => { const i = ARGV.indexOf('--dir'); return i >= 0 ? ARGV[i + 1] : null; })();

// The 255 cap, ru: a constants file may hold 255 lines and the 255th is
// `export * from` the next in the series. Densest folder today holds 68, so
// this never fires — it is a SPLIT TRIGGER, not a shape imposed on every file.
// Note `export *`, not a bare import: a bare import on the last line forwards
// no names at all, and ES imports hoist, so its position would be decoration.
const LINE_CAP = 255;

const SKIP_DIRS  = new Set(['archive', 'node_modules', '.git']);
const SKIP_FILES = /_(constants|dynamics)(_\d+)?\.js$/;

// ── the tree ───────────────────────────────────────────────────────────────
function walk(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.')) continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) walk(p, out); }
    else if (e.name.endsWith('.js')) out.push(p);
  }
  return out;
}

// THE PREFIX IS DERIVED. If a folder ever holds two prefixes this throws rather
// than picking the commoner one — a generator that guesses a name is a
// generator that renames an address, and ru_11 says an address is not a name.
function prefixOf(dir, files) {
  const seen = new Set();
  for (const f of files) { const m = basename(f).match(/^([a-z]+)_/); if (m) seen.add(m[1]); }
  if (seen.size === 0) throw new Error(`${dir}: no prefix on any file — cannot derive a pair name`);
  if (seen.size > 1)   throw new Error(`${dir}: ${seen.size} prefixes (${[...seen].join(', ')}) — rule by hand, do not guess`);
  return [...seen][0];
}

// ── what counts as a literal ───────────────────────────────────────────────
function isLiteral(node) {
  if (!node) return false;
  switch (node.type) {
    case 'Literal': return true;
    case 'TemplateLiteral': return node.expressions.length === 0;
    case 'UnaryExpression': return ['-', '+'].includes(node.operator) && isLiteral(node.argument);
    case 'ArrayExpression': return node.elements.every(el => el === null || isLiteral(el));
    case 'ObjectExpression':
      return node.properties.every(p =>
        p.type === 'Property' && !p.computed && p.kind === 'init' && isLiteral(p.value));
    default: return false;
  }
}

// Comments are the documentation — gv_knobs proves it, every knob there is
// explained by the comment beside it. A move that strips them turns a
// documented table into a list of numbers, so the whole leading comment block
// travels with the declaration.
function harvest(src, file) {
  let ast;
  try { ast = parse(src, { ecmaVersion: 2022, sourceType: 'module', locations: true }); }
  catch (err) { return { error: `${file}: unparseable — ${err.message}`, found: [] }; }

  const lines = src.split('\n');
  const found = [];
  for (const node of ast.body) {
    if (node.type !== 'ExportNamedDeclaration') continue;
    const d = node.declaration;
    if (!d || d.type !== 'VariableDeclaration' || d.kind !== 'const') continue;
    if (d.declarations.length !== 1) continue;              // `a = 1, b = 2` — leave it, it is one statement
    const dec = d.declarations[0];
    if (dec.id.type !== 'Identifier') continue;             // destructured export — not a simple constant
    if (!isLiteral(dec.init)) continue;

    let start = node.loc.start.line - 1;
    while (start > 0) {
      const prev = lines[start - 1].trim();
      if (prev.startsWith('//')) start--; else break;
    }
    found.push({
      name: dec.id.name,
      lineFrom: start,                                      // 0-based, inclusive
      lineTo: node.loc.end.line - 1,                        // 0-based, inclusive
      text: lines.slice(start, node.loc.end.line).join('\n'),
    });
  }
  return { error: null, found };
}

// ── emitters ───────────────────────────────────────────────────────────────
function chunk(blocks, cap) {
  const out = [[]];
  let n = 0;
  for (const b of blocks) {
    const h = b.text.split('\n').length + 1;
    if (n + h > cap - 12 && out[out.length - 1].length) { out.push([]); n = 0; }
    out[out.length - 1].push(b); n += h;
  }
  return out;
}

function constantsFile(pre, dir, part, parts, blocks) {
  const me   = part === 0 ? `${pre}_constants.js` : `${pre}_constants_${String(part + 1).padStart(2, '0')}.js`;
  const next = part + 1 < parts ? `${pre}_constants_${String(part + 2).padStart(2, '0')}.js` : null;
  const head = [
    `// → ${me.replace(/\.js$/, '.md')}#file`,
    `// @role: THE CONSTANTS of ${dir} — every literal this folder declares, and the comment that is its documentation`,
    `//`,
    `// Generated by scripts/gen-constants.mjs. THE GENERATOR LAW, ru_09: do not`,
    `// hand-edit. Change the value here and re-run; the origin file re-exports.`,
    `//`,
    `// ONE PRODUCER, ru_08. These are DECLARED here and nowhere else. The file`,
    `// each came from now forwards the name and does not own it.`,
    ``,
  ];
  const tail = next
    ? [``,
       `// ── ${LINE_CAP} ─────────────────────────────────────────────────────────`,
       `// The cap is reached. The series continues, and it continues with`,
       `// \`export *\` so the names actually arrive — a bare import here would run`,
       `// the next file and forward nothing.`,
       `export * from './${next}';`, ``]
    : [``];
  return { file: me, body: [...head, ...blocks.map(b => b.text), ...tail].join('\n') };
}

// A relative specifier a browser will accept: no bare paths, always ./ or ../
function relTo(fromDir, toFile) {
  const a = fromDir.split('/'), b = toFile.split('/');
  let i = 0; while (i < a.length && i < b.length - 1 && a[i] === b[i]) i++;
  const up = a.length - i;
  const rel = (up ? '../'.repeat(up) : './') + b.slice(i).join('/');
  return rel;
}

function dynamicsFile(pre, dir, names, constEntry) {
  const md = `${pre}_dynamics.md`;
  return {
    file: `${pre}_dynamics.js`,
    body: [
      `// → ${md}#file`,
      `// @role: THE DYNAMICS of ${dir} — the folder's constants promoted to knob addresses`,
      `//`,
      `// Generated by scripts/gen-constants.mjs. THE GENERATOR LAW, ru_09.`,
      `//`,
      `// THIS FILE DECLARES NO VALUES AND MUST NEVER DECLARE ONE. It imports the`,
      `// constants and hands them to the knob table as defaults. dyn_NAME is an`,
      `// ADDRESS in ManualOverrides, ru_11 — not a second variable holding a`,
      `// second copy of the same number. A dyn_ that declared its own 95 beside`,
      `// a constant 95 is ru_08 broken by generator, and the drift would be`,
      `// silent, which is how pa_memory drew blank for ten subsystems.`,
      `//`,
      `// PROMOTION IS NOT OBEDIENCE. After this runs the value is READABLE and`,
      `// SETTABLE from the console, the droplist and any panel, through the`,
      `// machinery that already exists. It does not change what a read site`,
      `// reads: a site still sees the literal until it is changed to read`,
      `// \`dyn.NAME\`. That change is per-site, funded by a device measurement,`,
      `// and it is not this generator's to make. The physics path runs 4x a`,
      `// frame and a getter there is not free.`,
      ``,
      `import * as K from './${constEntry}';`,
      `import { promote } from '${relTo(dir, 'js/core/governor/gv_promote.js')}';`,
      ``,
      `// → ${md}#dyn`,
      `export const dyn = promote('${dir}', K, [`,
      ...names.map(n => `  '${n}',`),
      `]);`,
      ``,
      `export default dyn;`,
      ``,
    ].join('\n'),
  };
}

function mdSibling(jsName, dir, role) {
  return {
    file: jsName.replace(/\.js$/, '.md'),
    body: [`# ${jsName}`, ``, `## file`, ``, role, ``,
           `Generated by \`scripts/gen-constants.mjs\`. ru_09 sibling.`, ``,
           `Folder: \`${dir}\``, ``].join('\n'),
  };
}

// ── run ────────────────────────────────────────────────────────────────────
const all = walk(join(ROOT, 'js'));
const byDir = {};
for (const p of all) {
  const rel = p.slice(ROOT.length + 1);
  const d = rel.slice(0, rel.lastIndexOf('/'));
  (byDir[d] = byDir[d] || []).push(rel);
}

const targets = ONEDIR ? { [ONEDIR]: byDir[ONEDIR] } : byDir;
if (ONEDIR && !byDir[ONEDIR]) { console.error(`no such folder with .js: ${ONEDIR}`); process.exit(1); }

let dirsTouched = 0, moved = 0, filesWritten = 0, skippedEmpty = 0;
const errors = [];

for (const [dir, files] of Object.entries(targets)) {
  let pre;
  try { pre = prefixOf(dir, files); } catch (e) { errors.push(e.message); continue; }

  const blocks = [];
  const edits  = [];
  for (const rel of files) {
    if (SKIP_FILES.test(rel)) continue;
    const src = readFileSync(join(ROOT, rel), 'utf8');
    const { error, found } = harvest(src, rel);
    if (error) { errors.push(error); continue; }
    if (!found.length) continue;
    blocks.push(...found.map(f => ({ ...f, from: rel })));
    edits.push({ rel, src, found });
  }

  if (!blocks.length) { skippedEmpty++; continue; }
  dirsTouched++; moved += blocks.length;

  const parts  = chunk(blocks, LINE_CAP);
  const cFiles = parts.map((b, i) => constantsFile(pre, dir, i, parts.length, b));
  const dFile  = dynamicsFile(pre, dir, blocks.map(b => b.name), cFiles[0].file);
  const writes = [
    ...cFiles,
    dFile,
    ...cFiles.map(c => mdSibling(c.file, dir, `The constants of \`${dir}\`.`)),
    mdSibling(dFile.file, dir, `The dynamics of \`${dir}\` — promotion only, declares nothing.`),
  ];

  console.log(`\n${dir}  [${pre}_]  ${blocks.length} constants from ${edits.length} file(s) → ${cFiles.length} constants file(s)`);
  for (const e of edits) console.log(`    ${basename(e.rel)}: ${e.found.map(f => f.name).join(', ')}`);

  if (!APPLY && !ONEDIR) continue;

  for (const w of writes) {
    const p = join(ROOT, dir, w.file);
    if (existsSync(p)) { errors.push(`${dir}/${w.file} already exists — ru_03, refusing to overwrite`); continue; }
    writeFileSync(p, w.body); filesWritten++;
  }

  // THE SHIM. The origin keeps its surface and stops owning the value.
  for (const e of edits) {
    const lines = e.src.split('\n');
    const kill  = new Set();
    for (const f of e.found) for (let i = f.lineFrom; i <= f.lineTo; i++) kill.add(i);
    const kept  = lines.filter((_, i) => !kill.has(i));
    const list  = e.found.map(f => f.name).join(', ');
    // IMPORT THEN EXPORT, NOT `export ... from`. A forwarding re-export sends
    // the name OUT without binding it IN, so every internal read in this file
    // becomes a ReferenceError at runtime while check-imports-resolve stays
    // green — it verifies that imports resolve, not that free identifiers are
    // bound. Caught on the vs_ pilot, which is what the pilot was for.
    const shim  = [
      `// → ${basename(e.rel).replace(/\.js$/, '.md')}#constants`,
      `// IMPORTED, NOT DECLARED. These moved to ./${cFiles[0].file} — ru_08, one`,
      `// producer. Imported so this file's own reads still bind, re-exported so`,
      `// every existing import of this file keeps working.`,
      `import { ${list} } from './${cFiles[0].file}';`,
      `export { ${list} };`,
    ];
    const at = kept.findIndex(l => l.trim() && !l.trim().startsWith('//'));
    kept.splice(at < 0 ? kept.length : at, 0, ...shim, '');
    writeFileSync(join(ROOT, e.rel), kept.join('\n'));
  }
}

console.log(`\n${dirsTouched} folder(s) with constants · ${skippedEmpty} folder(s) with none · ${moved} declarations`);
if (APPLY || ONEDIR) console.log(`${filesWritten} file(s) written`);
else console.log(`REPORT ONLY — nothing written. --dir <folder> to pilot, --apply for the tree.`);
for (const e of errors) console.log(`  ERROR  ${e}`);
process.exit(errors.length ? 1 : 0);
