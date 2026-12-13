#!/usr/bin/env node
/**
 * scripts/gen-index.mjs — Galaxy Guardians code index generator.
 *
 * Walks js/ (*.js + *.json) and index.html and writes docs/wiki/wi_code-index.md:
 * a map of where every function, method, object, class, HTML id and panel JSON
 * lives, plus a DUPLICATES section (the "there are 3 drawAll — here they are"
 * list) and an alphabetical symbol → file:line dictionary.
 *
 * Run from the repo root:   node scripts/gen-index.mjs
 * Regenerate it whenever code moves — like tree.txt, it is stale the moment a
 * file is renamed. It reads source; it never modifies anything.
 */
import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';

const ROOT = process.cwd();
const OUT  = 'docs/wiki/wi_code-index.md';

const KW = new Set(['if','for','while','switch','catch','function','return','else',
  'do','try','finally','with','await','typeof','new','delete','void','yield','case']);

function walk(dir, exts, out = []) {
  let entries;
  try { entries = readdirSync(dir); } catch { return out; }
  for (const name of entries) {
    if (name.startsWith('.') || name === 'node_modules') continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p, exts, out);
    else if (exts.some(e => name.endsWith(e))) out.push(p);
  }
  return out;
}

// ── parse one JS file into {top:[{kind,name,line}], methods:[{name,line,owner}]}
function parseJs(src) {
  const lines = src.split('\n');
  const top = [], methods = [];
  let owner = null;            // nearest top-level object/class for method attribution
  let block = false, bd = 0;   // crude block-comment tracker
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i], ln = i + 1;
    // strip block comments (rough)
    let line = raw;
    if (block) { const e = line.indexOf('*/'); if (e < 0) continue; line = line.slice(e + 2); block = false; }
    const bs = line.indexOf('/*');
    if (bs >= 0 && line.indexOf('*/', bs) < 0) { block = true; line = line.slice(0, bs); }
    const code = line.replace(/\/\/.*$/, '');
    if (!code.trim()) continue;

    const indent = code.length - code.trimStart().length;

    let m;
    if ((m = code.match(/^(export\s+)?(?:default\s+)?(?:async\s+)?function\s+(\w+)/))) {
      top.push({ kind: 'fn', name: m[2], line: ln }); owner = null; continue;
    }
    if ((m = code.match(/^(export\s+)?(?:default\s+)?class\s+(\w+)/))) {
      top.push({ kind: 'class', name: m[2], line: ln }); owner = m[2]; continue;
    }
    if ((m = code.match(/^(export\s+)?(?:const|let|var)\s+(\w+)\s*=\s*\{/))) {
      top.push({ kind: 'obj', name: m[2], line: ln }); owner = m[2]; continue;
    }
    if ((m = code.match(/^(export\s+)?(?:const|let|var)\s+(\w+)\s*=\s*(?:async\s*)?(?:function|\([^)]*\)\s*=>|[\w$]+\s*=>)/))) {
      top.push({ kind: 'fn', name: m[2], line: ln }); owner = null; continue;
    }
    if (indent === 0 && (m = code.match(/^(export\s+)?(?:const|let|var)\s+(\w+)\s*=/))) {
      top.push({ kind: 'const', name: m[2], line: ln }); owner = null; continue;
    }
    // methods / accessors (indented)
    if (indent >= 2) {
      if ((m = code.match(/^\s+(get|set)\s+(\w+)\s*\(/))) {
        methods.push({ name: `${m[1]} ${m[2]}`, bare: m[2], line: ln, owner }); continue;
      }
      if ((m = code.match(/^\s+(?:async\s+)?(\w+)\s*\([^)]*\)\s*\{/)) && !KW.has(m[1])) {
        methods.push({ name: m[1], bare: m[1], line: ln, owner }); continue;
      }
      if ((m = code.match(/^\s+(\w+)\s*:\s*(?:async\s*)?(?:function|\()/)) && !KW.has(m[1])) {
        methods.push({ name: m[1], bare: m[1], line: ln, owner }); continue;
      }
    }
  }
  return { top, methods };
}

// ── collect
const jsFiles   = walk('js', ['.js']).sort();
const jsonFiles = walk('js', ['.json']).sort();
const perFile = new Map();          // relpath -> {top, methods}
const symbols = new Map();          // name -> [ "relpath:line" ]
const addSym = (name, rel, line) => {
  if (!symbols.has(name)) symbols.set(name, []);
  symbols.get(name).push(`${rel}:${line}`);
};

for (const f of jsFiles) {
  const rel = relative(ROOT, f);
  const parsed = parseJs(readFileSync(f, 'utf8'));
  perFile.set(rel, parsed);
  for (const t of parsed.top) addSym(t.name, rel, t.line);
  for (const mth of parsed.methods) addSym(mth.bare, rel, mth.line);
}

// HTML ids
let htmlIds = [];
try {
  const html = readFileSync('index.html', 'utf8').split('\n');
  html.forEach((l, i) => {
    const re = /id="([^"]+)"/g; let mm;
    while ((mm = re.exec(l))) htmlIds.push({ id: mm[1], line: i + 1 });
  });
} catch {}

// JSON panels
const panels = [];
for (const f of jsonFiles) {
  const rel = relative(ROOT, f);
  try {
    const j = JSON.parse(readFileSync(f, 'utf8'));
    if (j && !Array.isArray(j) && (j.id || j.title || j.page)) {
      panels.push({ file: rel, id: j.id || '', page: j.page || '', title: j.title || '' });
    }
  } catch {}
}

// ── emit
const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
let L = [];
const p = s => L.push(s);

p(`# Galaxy Guardians — Code Index`);
p(``);
p(`_Generated ${now} by \`scripts/gen-index.mjs\`. A map of where things are —`);
p(`functions, methods, objects, classes, HTML ids, panel JSON. **Stale the moment`);
p(`code moves**; rerun \`node scripts/gen-index.mjs\` after any rename/move._`);
p(``);
p(`Files: ${jsFiles.length} js · ${jsonFiles.length} json · ${htmlIds.length} html ids · ${symbols.size} unique symbol names`);
p(``);

// 1. duplicates
p(`## 1. Duplicate symbol names — the "there are 3 drawAll" list`);
p(``);
p(`Names defined in more than one place. Exact pointers so you never grep twice.`);
p(``);
const dupes = [...symbols.entries()].filter(([, v]) => v.length > 1).sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
if (!dupes.length) p(`_(none)_`);
for (const [name, locs] of dupes) p(`- \`${name}\` ×${locs.length} → ${locs.join(' · ')}`);
p(``);

// 2. alphabetical symbol dictionary
p(`## 2. Symbol dictionary (A–Z)`);
p(``);
p(`Every top-level function/object/class/const and every method/accessor name → location(s).`);
p(``);
for (const name of [...symbols.keys()].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()))) {
  p(`- \`${name}\` → ${symbols.get(name).join(' · ')}`);
}
p(``);

// 3. per-file tree
p(`## 3. Tree — files and what's in them`);
p(``);
let lastDir = null;
for (const rel of [...perFile.keys()].sort()) {
  const dir = dirname(rel);
  if (dir !== lastDir) { p(``); p(`### ${dir}/`); lastDir = dir; }
  const { top, methods } = perFile.get(rel);
  p(``);
  p(`**${rel.split('/').pop()}**`);
  for (const t of top) {
    const tag = t.kind === 'obj' ? 'obj' : t.kind === 'class' ? 'class' : t.kind === 'const' ? 'const' : 'fn';
    p(`- ${tag} \`${t.name}\` :${t.line}`);
    if (t.kind === 'obj' || t.kind === 'class') {
      for (const mth of methods.filter(mm => mm.owner === t.name)) p(`    - .\`${mth.name}\` :${mth.line}`);
    }
  }
  // orphan methods (owner unknown)
  const orphans = methods.filter(mm => mm.owner == null || !top.some(t => t.name === mm.owner));
  for (const mth of orphans) p(`- method \`${mth.name}\` :${mth.line}`);
}
p(``);

// 4. html ids
p(`## 4. HTML element ids (index.html)`);
p(``);
for (const h of htmlIds.sort((a, b) => a.id.localeCompare(b.id))) p(`- \`#${h.id}\` :${h.line}`);
p(``);

// 5. panels
p(`## 5. Panel JSON (id · page · title · file)`);
p(``);
for (const pj of panels.sort((a, b) => a.file.localeCompare(b.file))) {
  p(`- \`${pj.id || '—'}\` · page:${pj.page || '—'} · ${pj.title || '—'} → ${pj.file}`);
}
p(``);

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, L.join('\n'));
console.log(`wrote ${OUT}: ${L.length} lines, ${symbols.size} symbols, ${dupes.length} duplicated names`);
