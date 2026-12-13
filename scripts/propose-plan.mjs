#!/usr/bin/env node
/**
 * scripts/propose-plan.mjs
 *
 * THE COST OF A SPLIT IS THE READING, NOT THE CUT.
 *
 * split-file.mjs executes a plan. Writing that plan used to mean opening a
 * 1,300-line file and finding its seams by eye — ~15,000 tokens per file, and
 * 22 files left. This finds the seams mechanically and prints a TABLE instead,
 * so the expensive step never happens.
 *
 *   node scripts/propose-plan.mjs js/core/maps/ma_map-rule.js
 *   node scripts/propose-plan.mjs js/core/maps/ma_map-rule.js --emit > scripts/plans/x.plan.json
 *
 * What it does NOT do: choose the grouping. It emits one part per segment and
 * a table of which segment uses what. Grouping segments into openable files is
 * a judgement about what belongs together, and it stays a judgement.
 *
 * SHAPES. Three, because assuming the shape is what went wrong twice in GG437:
 *   MODULE  top-level exports side by side          (co_governor.js)
 *   CLASS   one exported class, members at indent 2 (de_panel.js)
 *   OBJECT  one exported object, members at indent 2 (de_ai-console.js)
 *
 * The shape is DETECTED and printed. If the print is wrong, stop — do not
 * cut a file whose shape the tool misread.
 */

import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';

// REAL BPE, not a divisor. The repo's measured js/ ratio is 3.361 chars/token
// but it swings 3.21-3.68 file to file, and a 14% error on a 200k budget is
// 28k tokens of surprise. Count, do not estimate.
let encode = null;
try { ({ encode } = await import('gpt-tokenizer')); } catch { /* falls back below */ }
const TOK = (s) => (encode ? encode(s).length : Math.round(s.length / 3.361));
// If the tokenizer is absent the number is a DIVISION, and a divided figure
// already overstated a ratio by a quarter once this session. Say so out loud
// rather than printing an estimate that looks like a count.
const TOKNOTE = encode ? '' : '  (ESTIMATED by division — run `npm install` for a real BPE count)';

const target = process.argv[2];
const EMIT = process.argv.includes('--emit');
if (!target) { console.error('usage: node scripts/propose-plan.mjs <file.js> [--emit]'); process.exit(2); }

const text = fs.readFileSync(target, 'utf8');
const L = text.split('\n');
const sha = crypto.createHash('sha256').update(text).digest('hex').slice(0, 12);

// ── strip comments and literals so brace counting is not fooled ────────────
function stripped(src) {
  let out = '', i = 0, n = src.length;
  let inS = null, inTpl = 0, inLine = false, inBlock = false;
  while (i < n) {
    const c = src[i], d = src[i + 1];
    if (inLine) { if (c === '\n') { inLine = false; out += c; } else out += ' '; i++; continue; }
    if (inBlock) { if (c === '*' && d === '/') { inBlock = false; out += '  '; i += 2; } else { out += c === '\n' ? c : ' '; i++; } continue; }
    if (inS) { if (c === '\\') { out += '  '; i += 2; continue; } if (c === inS) { inS = null; out += ' '; i++; continue; } out += c === '\n' ? c : ' '; i++; continue; }
    if (inTpl) { if (c === '\\') { out += '  '; i += 2; continue; } if (c === '`') { inTpl = 0; out += ' '; i++; continue; } out += c === '\n' ? c : ' '; i++; continue; }
    if (c === '/' && d === '/') { inLine = true; out += '  '; i += 2; continue; }
    if (c === '/' && d === '*') { inBlock = true; out += '  '; i += 2; continue; }
    // REGEX LITERALS. `return / wv\)/.test(ua) || /; wv[;)]/.test(ua)` in
    // de_export-config.js made the brace counter close ExportConfig 170 lines
    // early, because the stripper read those `/` as division and kept the `)`
    // and `[;)]` inside them (2026-08-02). A `/` starts a regex when the last
    // meaningful character cannot end an expression.
    if (c === '/') {
      const prev = out.replace(/\s+$/, '').slice(-1);
      const tail = out.replace(/\s+$/, '');
      const kw = /\b(return|typeof|case|in|of|new|delete|void|instanceof|do|else|yield|await)$/.test(tail);
      if (prev === '' || kw || '(,=:[!&|?{};+-*%<>~^'.includes(prev)) {
        let j = i + 1, cls = false;
        while (j < n) {
          const e = src[j];
          if (e === '\\') { j += 2; continue; }
          if (e === '[') cls = true;
          else if (e === ']') cls = false;
          else if (e === '/' && !cls) break;
          else if (e === '\n') { j = -1; break; }
          j++;
        }
        if (j > 0 && j < n) {
          while (j + 1 < n && /[gimsuyd]/.test(src[j + 1])) j++;   // flags
          out += ' '.repeat(j - i + 1);
          i = j + 1;
          continue;
        }
      }
    }
    if (c === '"' || c === "'") { inS = c; out += ' '; i++; continue; }
    if (c === '`') { inTpl = 1; out += ' '; i++; continue; }
    out += c; i++;
  }
  return out.split('\n');
}
const S = stripped(text);

const depthOf = (line) => (line.match(/[{([]/g) || []).length - (line.match(/[})\]]/g) || []).length;

// ── find the enclosing container, if any ──────────────────────────────────
let shape = 'MODULE', openLine = 0, closeLine = L.length, containerName = null;
for (let i = 0; i < L.length; i++) {
  let m = /^export\s+(?:default\s+)?class\s+([A-Za-z_$][\w$]*)/.exec(S[i]);
  if (m) { shape = 'CLASS'; openLine = i + 1; containerName = m[1]; break; }
  m = /^export\s+const\s+([A-Za-z_$][\w$]*)\s*=\s*\{\s*$/.exec(S[i]);
  if (m) {
    // an OBJECT file only if this literal runs most of the file
    let d = 0, end = i;
    for (let j = i; j < L.length; j++) { d += depthOf(S[j]); if (j > i && d <= 0) { end = j; break; } }
    if (end - i > L.length * 0.5) { shape = 'OBJECT'; openLine = i + 1; closeLine = end + 1; containerName = m[1]; }
    break;
  }
}
if (shape === 'CLASS') {
  let d = 0;
  for (let j = openLine - 1; j < L.length; j++) { d += depthOf(S[j]); if (j > openLine - 1 && d <= 0) { closeLine = j + 1; break; } }
}

// ── segment ───────────────────────────────────────────────────────────────
// MODULE: top-level statements at column 0. CLASS/OBJECT: members at indent 2.
const segs = [];
if (shape === 'MODULE') {
  let i = 0;
  while (i < L.length) {
    let m = /^(?:export\s+)?(?:default\s+)?(?:const|let|var|async\s+function|function\*?|class)\s+([A-Za-z_$][\w$]*)/.exec(S[i]);
    // SHAPE FOUR, found by this tool on in_droplist.js: a file whose bulk is
    // top-level CALLS, not declarations — `InDroplist.register({...});` 480
    // lines of it. A declaration scanner reports those as "outside any
    // segment", which is honest but useless. They are segments too.
    let call = null;
    if (!m) {
      const c = /^([A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*)\s*\(/.exec(S[i]);
      if (c) { call = c[1]; }
    }
    if ((!m && !call) || /^import\s/.test(S[i])) { i++; continue; }
    let d = 0, end = i;
    for (let j = i; j < L.length; j++) {
      d += depthOf(S[j]);
      const done = d <= 0 && (/[;}\]]\s*$/.test(S[j].trimEnd()) || j === i);
      if (done) { end = j; break; }
    }
    // pull the comment block immediately above in with it
    let head = i;
    while (head > 0 && L[head - 1].trim() !== '' && /^\s*(\/\/|\*|\/\*)/.test(L[head - 1])) head--;
    segs.push({ name: m ? m[1] : call, kind: m ? 'member' : 'call', exported: /^export/.test(S[i]), a: head + 1, b: end + 1 });
    i = end + 1;
  }
} else {
  // MEMBER INDENT IS DETECTED, NOT ASSUMED. re_effects.js writes its object
  // members at COLUMN ZERO, and a hardcoded two-space regex found 0 segments
  // in a 407-line file while reporting the container correctly — the S.66 stop
  // condition, and the tool was the thing that was wrong (2026-08-02).
  let indent = '  ';
  for (let i = openLine; i < closeLine - 1; i++) {
    if (!L[i].trim() || /^\s*(\/\/|\*|\/\*)/.test(L[i])) continue;
    indent = (/^([ \t]*)/.exec(L[i]) || ['', ''])[1];
    break;
  }
  const RE = new RegExp(`^${indent}(?:(static|async|get|set)\\s+)?(\\*\\s*)?(#?[A-Za-z_$][\\w$]*)\\s*[(=:]`);
  let i = openLine;
  while (i < closeLine - 1) {
    const m = RE.exec(S[i]);
    if (!m) { i++; continue; }
    let d = 0, end = i;
    for (let j = i; j < closeLine - 1; j++) { d += depthOf(S[j]); if (d <= 0) { end = j; break; } }
    let head = i;
    while (head > openLine && L[head - 1].trim() !== '' && /^\s*(\/\/|\*|\/\*)/.test(L[head - 1])) head--;
    segs.push({ name: m[3], kind: m[1] || (m[2] ? 'gen' : 'member'), a: head + 1, b: end + 1 });
    i = end + 1;
  }
}

// ── what each segment reaches for ─────────────────────────────────────────
const imported = new Map();   // name -> source
for (const m of text.matchAll(/import\s+([^;]*?)\s+from\s+'([^']*)'/gs)) {
  for (const part of m[1].replace(/[{}]/g, ' ').split(',')) {
    const as = part.split(/\s+as\s+/); const nm = (as[1] || as[0] || '').trim();
    // MUST be a real identifier. A JSDoc block between `import` and `from`
    // gets swallowed whole by the lazy match otherwise, and the prose then
    // goes into a RegExp and throws. Seen on js/main.js.
    if (/^[A-Za-z_$][\w$]*$/.test(nm)) imported.set(nm, m[2]);
  }
}
const moduleConsts = [];
// FUNCTIONS TOO. Tracking only const/let/var made _get, _commit, _makeEntry,
// _record and _calc invisible in co_ms-probe.js — five module-scope helpers a
// group could reach for with nothing warning about it (2026-08-02).
for (const m of text.matchAll(/^(?:const|let|var|(?:async\s+)?function\*?)\s+([A-Za-z_$][\w$]*)/gm)) moduleConsts.push(m[1]);
const siblings = segs.map((s) => s.name);
const KEYWORDS = new Set(['if','for','while','of','in','let','const','var','return','new','this','typeof','await','case','do','else','try','catch']);
const watch = [...new Set([...imported.keys(), ...moduleConsts, ...(shape === 'MODULE' ? siblings : [])])].filter((w) => !KEYWORDS.has(w));

for (const s of segs) {
  const body = S.slice(s.a - 1, s.b).join('\n');
  s.uses = watch.filter((w) => w !== s.name && new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(body));
}

// ── report ────────────────────────────────────────────────────────────────
const covered = new Set();
for (const s of segs) for (let n = s.a; n <= s.b; n++) covered.add(n);
const uncovered = [];
for (let n = 1; n <= L.length; n++) if (!covered.has(n) && L[n - 1].trim() !== '') uncovered.push(n);

console.log(`\n${target}`);
console.log(`  ${L.length} lines · sha ${sha} · shape ${shape}${containerName ? ` (${containerName}, ${openLine}-${closeLine})` : ''}`);
console.log(`  ${segs.length} segments · ${imported.size} imports · ${uncovered.length} lines outside any segment\n`);
console.log('   lines  span         name                            uses');
console.log('  ' + '-'.repeat(76));
for (const s of segs) {
  console.log(`  ${String(s.b - s.a + 1).padStart(5)}  ${String(s.a).padStart(4)}-${String(s.b).padEnd(5)}  ${(s.name + (s.kind && s.kind !== 'member' ? ` [${s.kind}]` : '')).padEnd(30)}  ${s.uses.join(' ') || '-'}`);
}
// Print the CONTENT of the gaps, not just their numbers. Numbers alone force a
// second look at the file, which is the exact cost this tool exists to avoid.
// Contiguous runs collapse to one line so a 37-line header costs one row.
if (uncovered.length) {
  console.log(`\n  OUTSIDE ANY SEGMENT: ${uncovered.length} lines`);
  const runs = [];
  for (const n of uncovered) {
    const last = runs[runs.length - 1];
    if (last && n === last[1] + 1) last[1] = n; else runs.push([n, n]);
  }
  for (const [a, b] of runs) {
    if (b - a >= 3) {
      console.log(`  ${String(a).padStart(4)}-${String(b).padEnd(4)} (${b - a + 1} lines)  ${L[a - 1].trim().slice(0, 54)}`);
    } else {
      for (let n = a; n <= b; n++) console.log(`  ${String(n).padStart(4)}       ${L[n - 1].trim().slice(0, 62)}`);
    }
  }
}
console.log(`\n  cost: this file is ${TOK(text)} tok to read. This table is what you read instead.${TOKNOTE}`);
console.log(`\n  Group these into parts, then run split-file.mjs. The tool does not choose`);
console.log(`  the grouping — that is the one part of a split that is a judgement.\n`);

// ── --imports a-b,c-d ─────────────────────────────────────────────────────
// Given a grouping you have decided on, print the exact `imports` block for it.
// Working these out by eye is where a split actually goes wrong: a name used
// once inside a 400-line body is easy to miss, and check 4b only catches it if
// the plan already names the file. Ask the source instead.
const groupArg = process.argv.find((a) => a.startsWith('--imports='));
if (groupArg) {
  const rs = groupArg.slice(10).split(',').map((r) => r.split('-').map(Number));
  const body = rs.map(([a, b]) => S.slice(a - 1, b).join('\n')).join('\n');
  const by = new Map();
  for (const [n, src] of imported) {
    if (!new RegExp(`\\b${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(body)) continue;
    if (!by.has(src)) by.set(src, []);
    by.get(src).push(n);
  }
  console.log(`\n  imports for ${rs.map((r) => r.join('-')).join(', ')} — paths are AS WRITTEN in the source,`);
  console.log(`  so add one ../ for each folder level the part sits below it:\n`);
  for (const [src, ns] of [...by].sort()) {
    console.log(`      { "from": "${src}", "names": [${ns.map((x) => `"${x}"`).join(', ')}] },`);
  }
  const sibs = segs.filter((x) => !rs.some(([a, b]) => x.a >= a && x.b <= b))
    .filter((x) => new RegExp(`\\b${x.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(body));
  if (sibs.length) console.log(`\n  SIBLING SEGMENTS this group reaches for (each needs an import or must move in):\n      ${sibs.map((x) => x.name).join(' ')}`);
  const consts = moduleConsts.filter((c) => !KEYWORDS.has(c) && new RegExp(`\\b${c}\\b`).test(body));
  if (consts.length) console.log(`\n  MODULE-SCOPE names this group reaches for:\n      ${[...new Set(consts)].join(' ')}`);
  console.log('');
  process.exit(0);
}

if (EMIT) {
  const slug = path.basename(target, '.js').replace(/^[a-z]{2}_/, '');
  const prefix = path.basename(target).slice(0, 2);
  const exported = segs.filter((x) => x.exported);
  const outDir = path.join(path.dirname(target), slug);
  const relTo = (from) => {
    if (!from.startsWith('.')) return from;
    const abs = path.resolve(path.dirname(target), from);
    let r = path.relative(outDir, abs);
    return r.startsWith('.') ? r : './' + r;
  };
  const plan = {
    source: target, sourceSha: sha, outDir: path.join(path.dirname(target), slug),
    _shape: shape, _container: containerName,
    _note: 'DRAFT from propose-plan.mjs. One part per segment — GROUP THEM before running split-file.mjs.',
    barrelHeader: [1, Math.max(1, (uncovered.find((n) => /^import\s/.test(S[n - 1])) || 2) - 1)],
    dropLines: uncovered.filter((n) => /^\s*import\s/.test(S[n - 1])),
    parts: segs.map((s) => ({
      file: `${prefix}_${s.name.replace(/^_/, '').replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase()}.js`,
      role: 'TODO — one line saying what this part is FOR, not what it contains',
      lines: [[s.a, s.b]],
      exports: s.exported ? [s.name] : [],
      privates: s.exported ? [] : [s.name],
      imports: [...new Set(s.uses.map((u) => imported.get(u)).filter(Boolean))]
        .map((from) => ({ from: relTo(from), names: s.uses.filter((u) => imported.get(u) === from) })),
      _siblingsUsed: s.uses.filter((u) => !imported.get(u)),
    })),
    barrel: {
      reexport: exported.map((s) => ({
        from: `./${slug}/${prefix}_${s.name.replace(/^_/, '').replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase()}.js`,
        names: [s.name],
      })),
      default: /^export\s+default\s/m.test(S.join('\n')) ? { name: 'TODO', from: 'TODO' } : null,
    },
  };
  fs.writeFileSync('/dev/stdout', JSON.stringify(plan, null, 2) + '\n');
}
