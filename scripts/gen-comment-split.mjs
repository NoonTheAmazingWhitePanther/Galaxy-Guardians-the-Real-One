// gen-comment-split.mjs — the comments leave the code.
//
// MEASURED BEFORE WRITING THIS: 1,194,016 bytes of comment across 416 files,
// 42.8% of all JavaScript in the repo, roughly 298,000 tokens. Every one of
// them is read on every zip upload, and almost none of them are needed while
// writing code — they are needed while UNDERSTANDING code, which is a
// different moment and deserves a different file.
//
// So each `x.js` gets a sibling `x.md`. The prose moves there under `##`
// sections named after whatever owned it. The JS keeps ONE pointer line per
// section, and `@role` lines stay put because the brain layer reads them.
//
// ── WHY ACORN AND NOT A REGEX ────────────────────────────────────────────
// `//` appears inside every https:// URL, inside regex literals, and inside
// strings. A regex-based stripper eats those and produces code that parses
// fine and behaves differently — which is this project's least favourite
// class of bug and the reason acorn is already a dependency.
//
// ── WHAT THIS SCRIPT DOES NOT DO ─────────────────────────────────────────
// IT DOES NOT SUMMARISE. It moves prose verbatim. A script cannot judge which
// sentence carries the reason and which is scaffolding, and a lossy automated
// pass over 416 files would destroy the one thing these comments are for.
// It reports the largest .md files instead, so summarising can be aimed at
// the twenty that matter rather than attempted on all of them.
//
//   node scripts/gen-comment-split.mjs [--write] [--only <substr>]
import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync, existsSync, copyFileSync } from 'node:fs';
import { join, dirname, basename, relative } from 'node:path';
import { parse } from 'acorn';

const ARG = process.argv.slice(2);
const WRITE = ARG.includes('--write');
const ONLY = ARG.includes('--only') ? ARG[ARG.indexOf('--only') + 1] : null;
const DATE = new Date().toISOString().slice(0, 10);
const BIN = join('archive', '2026', `${DATE}_comments-preSplit`);

function walk(d, out = []) {
  for (const e of readdirSync(d).sort()) {
    const p = join(d, e);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (e.endsWith('.js')) out.push(p);
  }
  return out;
}

/** Every named thing a comment could belong to, with its byte range. */
function owners(ast) {
  const out = [];
  const add = (name, node) => { if (name) out.push({ name, start: node.start, end: node.end }); };
  const visit = (n) => {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) { n.forEach(visit); return; }
    switch (n.type) {
      case 'FunctionDeclaration': case 'ClassDeclaration':
        add(n.id?.name, n); break;
      case 'VariableDeclarator':
        add(n.id?.name, n); break;
      case 'MethodDefinition': case 'PropertyDefinition':
        add(n.key?.name || n.key?.value, n); break;
      case 'Property':
        if (n.value && /Function|ArrowFunction/.test(n.value.type)) add(n.key?.name || n.key?.value, n);
        break;
      case 'ExportNamedDeclaration': case 'ExportDefaultDeclaration':
        if (n.declaration) visit(n.declaration); break;
    }
    for (const k of Object.keys(n)) {
      if (k === 'type' || k === 'start' || k === 'end' || k === 'loc') continue;
      visit(n[k]);
    }
  };
  visit(ast);
  return out;
}

const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'x';

const files = walk('js').filter((f) => !ONLY || f.includes(ONLY));
const report = [];
let totalCut = 0, totalMd = 0, skipped = [];

for (const file of files) {
  const src = readFileSync(file, 'utf8');
  const comments = [];
  let ast;
  try { ast = parse(src, { ecmaVersion: 'latest', sourceType: 'module', onComment: comments, ranges: true }); }
  catch (e) { skipped.push([file, e.message]); continue; }
  if (!comments.length) continue;

  const own = owners(ast).sort((a, b) => (a.end - a.start) - (b.end - b.start)); // innermost first

  // ── assign each comment to a section ───────────────────────────────────
  const sections = new Map();   // name -> [text]
  const keep = [];              // comments that stay in the JS
  const cuts = [];              // [start, end] to remove

  for (const c of comments) {
    const raw = src.slice(c.start, c.end);
    // @role IS THE BRAIN LAYER'S INDEX. gen-cm.mjs reads it out of the source
    // and reports 261 modules missing one. Moving it would break that and
    // leave nothing to generate a wiki spine from.
    if (/@role/.test(raw)) { keep.push(c); continue; }

    // THREE WAYS A COMMENT CAN BELONG TO SOMETHING, and the first draft only
    // had two. `const MIN_KEYS = 1;  // why one` is a TRAILING comment: it sits
    // outside MIN_KEYS's range, so "innermost container, else next thing" filed
    // it under the NEXT constant and every note in the file shifted down one.
    // Wrong owner, no error, perfectly valid output — so: trailing first.
    const lineOf = (i) => src.slice(0, i).split('\n').length;
    const cLine = lineOf(c.start);
    const trailing = own
      .filter((o) => o.end <= c.start && lineOf(o.end) === cLine)
      .sort((a, b) => b.end - a.end)[0];
    const inner = trailing ? null : own.find((o) => c.start >= o.start && c.end <= o.end);
    const next = (!trailing && !inner)
      ? own.filter((o) => o.start >= c.end).sort((a, b) => a.start - b.start)[0] : null;
    // THE FILE HEADER IS NOT THE FIRST CONSTANT'S NOTE. A block comment that
    // ends before the first statement describes the FILE, and filing it under
    // whatever constant happened to come next is how a module's whole reason
    // ends up documented as a note about the number 1.
    const firstStmt = ast.body[0]?.start ?? Infinity;
    const name = (c.end <= firstStmt)
      ? '_file'
      : (trailing?.name || inner?.name || next?.name || '_file');

    const body = raw.startsWith('/*')
      ? raw.replace(/^\/\*\*?/, '').replace(/\*\/$/, '').split('\n')
          .map((l) => l.replace(/^\s*\*ays?\s?/, '').replace(/^\s*\*\s?/, '').trimEnd()).join('\n').trim()
      : raw.replace(/^\/\/\s?/, '').trimEnd();

    if (body) {
      if (!sections.has(name)) sections.set(name, []);
      sections.get(name).push(body);
    }
    cuts.push([c.start, c.end, name]);
  }

  if (!cuts.length) continue;

  // ── rewrite the JS ─────────────────────────────────────────────────────
  const mdName = basename(file).replace(/\.js$/, '.md');
  const pointed = new Set();
  let out = '', cursor = 0;
  for (const [s, e, name] of cuts.sort((a, b) => a[0] - b[0])) {
    out += src.slice(cursor, s);
    // A comment alone on its line takes the whole line with it. Leaving the
    // blank indentation behind turns a 400-line file into 400 lines of air.
    const lineStart = out.lastIndexOf('\n') + 1;
    const onlyWs = /^\s*$/.test(out.slice(lineStart));
    let after = e;
    if (onlyWs) {
      out = out.slice(0, lineStart);
      while (after < src.length && (src[after] === ' ' || src[after] === '\t')) after++;
      if (src[after] === '\n') after++;
    }
    // ONE POINTER PER SECTION, not per comment. A function with nine comments
    // gets one line, which is the entire point of the exercise.
    if (!pointed.has(name)) {
      pointed.add(name);
      if (onlyWs) {
        const ind = (src.slice(src.lastIndexOf('\n', s - 1) + 1, s).match(/^[ \t]*/) || [''])[0];
        out += `${ind}// \u2192 ${mdName}#${slug(name)}\n`;
      } else if (/^[ \t]*(\r?\n|$)/.test(src.slice(e))) {
        // A trailing comment's pointer stays trailing. Promoting it to its own
        // line would move the note away from the line it annotates.
        out += ` // \u2192 ${mdName}#${slug(name)}`;
      } else {
        // MID-LINE COMMENT — `foo(/* why */ bar)`. Appending a `//` pointer
        // here comments out the REST OF THE LINE, which is how six files
        // failed the pre-write parse. They failed safely, because the parse
        // gate runs before anything is written; without it this would have
        // shipped six broken modules that still looked like JavaScript.
        // No pointer. The note is still in the .md under its section, and the
        // file-level pointer at the top leads there.
        pointed.delete(name);
      }
    }
    cursor = after;
  }
  out += src.slice(cursor);
  // Stripping whole-line comments leaves stacks of blank lines behind. Two is
  // a paragraph break; four is the ghost of a deleted essay.
  out = out.replace(/[ \t]+$/gm, '').replace(/\n{3,}/g, '\n\n');

  // ── build the .md ──────────────────────────────────────────────────────
  const md = [`# ${basename(file)}`, '', `*Notes for \`${file}\`. Sections are the things they describe.*`, ''];
  const fileFirst = [...sections.entries()].sort((a, b) => (a[0] === '_file' ? -1 : b[0] === '_file' ? 1 : 0));
  for (const [name, blocks] of fileFirst) {
    md.push(`## ${name === '_file' ? '_file' : name}`, '');
    md.push(blocks.join('\n\n'), '');
  }
  const mdText = md.join('\n');

  // ── verify BEFORE writing. A stripper that breaks a parse is worse than
  //    no stripper: it produces a file that still looks like JavaScript.
  try { parse(out, { ecmaVersion: 'latest', sourceType: 'module' }); }
  catch (e) { skipped.push([file, 'REWRITE FAILED PARSE: ' + e.message]); continue; }

  const cut = src.length - out.length;
  totalCut += cut; totalMd += mdText.length;
  report.push({ file, cut, md: mdText.length, sections: sections.size, mdPath: join(dirname(file), mdName) });

  if (WRITE) {
    const bak = join(BIN, file);
    mkdirSync(dirname(bak), { recursive: true });
    if (!existsSync(bak)) copyFileSync(file, bak);
    writeFileSync(file, out);
    writeFileSync(join(dirname(file), mdName), mdText);
  }
}

report.sort((a, b) => b.cut - a.cut);
console.log(`\n  ${WRITE ? 'SPLIT' : 'DRY RUN'} \u00b7 ${report.length} file(s) with comments`);
console.log(`  js shrinks by ${totalCut.toLocaleString()} B  (~${Math.round(totalCut / 4).toLocaleString()} tokens)`);
console.log(`  md written     ${totalMd.toLocaleString()} B  (read only when opened)`);
console.log(`\n  biggest cuts:`);
for (const r of report.slice(0, 10)) {
  console.log(`   -${String(r.cut).padStart(6)} B  ${r.sections} section(s)  ${r.file}`);
}
if (skipped.length) {
  console.log(`\n  SKIPPED ${skipped.length} \u2014 left untouched:`);
  for (const [f, why] of skipped.slice(0, 10)) console.log(`    ${f}\n      ${why}`);
}
if (!WRITE) console.log('\n  nothing written. add --write to apply.\n');
else console.log(`\n  originals copied to ${BIN}\n  now run the gates.\n`);
