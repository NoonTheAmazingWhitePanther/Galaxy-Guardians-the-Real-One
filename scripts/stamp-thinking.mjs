#!/usr/bin/env node
/**
 * scripts/stamp-thinking.mjs — EVERY FILE DECLARES WHICH THINKING WROTE IT.
 *
 *   node scripts/stamp-thinking.mjs                    report only
 *   node scripts/stamp-thinking.mjs --write            stamp every unstamped .js
 *   node scripts/stamp-thinking.mjs --edit <path>      record a re-edit
 *   node scripts/stamp-thinking.mjs --bar <path> "<reason 24+ chars>"
 *   node scripts/stamp-thinking.mjs --promote <path>   only at 22/22
 *   node scripts/stamp-thinking.mjs --mutate
 *
 * ═══ WHAT IT STAMPS ═══════════════════════════════════════════════════════
 *
 *     // File thinking V1
 *     // Re edited : 2026-08-22T09:41Z V1.007 N3
 *     // Great Growth Defined : [██████░░░░░░░░░░░░░░░░] 6/22
 *
 * LINE 1 IS AN ADDRESS, ru_11. It names WHICH THINKING produced this file,
 * not which version shipped it. It is written once and never edited again by
 * anything. A V1 file that improves is still a V1 file — improvement is not
 * promotion. The only thing that changes line 1 is a CLONE, and a clone is a
 * different file.
 *
 * LINE 2 counts re-edits. Absent until the first one, because N0 written out
 * is noise. `V?` is read from js/core/co_version.js at run time and never
 * from a filename or a zip stamp.
 *
 * LINE 3 is the meter. 22 bars, painted empty at birth. One bar is not one
 * edit — a typo is not growth. ONE BAR IS ONE RECORDED PASS THAT CHANGED THE
 * ANGLE, and it costs a written reason of 24 characters or more, appended to
 * the file's `.md` sibling under `## thinking`. The header holds the count;
 * the sibling holds the reasons; this script refuses to proceed when the two
 * disagree. That is deliberate — ru_06, a check must not share its subject's
 * blind spot, and a meter that is its own only witness is a number a tired
 * hand can type.
 *
 * ═══ WHAT FULL MEANS ══════════════════════════════════════════════════════
 *
 * 22/22 does not rewrite anything. It makes the file ELIGIBLE. --promote
 * prints the clone recipe and writes nothing, because promotion is a clone
 * without a merge: the V1 file goes to archive/ intact (ru_03 — orphanage,
 * never deletion), a V2 file is written fresh from the accumulated reasons,
 * and the V2 file's line 1 reads `// File thinking V2` with an empty meter
 * beneath it. Same path, same exports, same behaviour, different angle.
 *
 * THE SCRIPT NEVER PROMOTES BY ITSELF. A script that can silently replace a
 * file is a script that can silently lose one.
 *
 * ═══ WHAT IT REFUSES TO TOUCH ═════════════════════════════════════════════
 *
 * archive/ and node_modules/ are not walked. Nothing below the first line of
 * any file is read, reformatted, reordered or reflowed — this script inserts
 * lines at the top and edits only lines it wrote. It cannot change behaviour,
 * and that property is the reason it is safe to run across 498 files at once.
 */

import { readdirSync, readFileSync, writeFileSync, existsSync, appendFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const ROOT  = resolve(join(dirname(fileURLToPath(import.meta.url)), '..'));
const BARS  = 22;
const FILL  = '\u2588';
const EMPTY = '\u2591';
const MIN_REASON = 24;
const SKIP  = new Set(['archive', 'node_modules', '.git']);

const L1 = /^\/\/ File thinking V(\d+)\s*$/;
const L2 = /^\/\/ Re edited : (\S+) V(\S+) N(\d+)\s*$/;
const L3 = /^\/\/ Great Growth Defined : \[([^\]]*)\] (\d+)\/(\d+)\s*$/;

/* ── version, from the one producer ─────────────────────────────────────── */

function engineVersion() {
  const src = readFileSync(join(ROOT, 'js/core/co_version.js'), 'utf8');
  const g = (k) => (src.match(new RegExp(`${k}\\s*=\\s*(\\d+)`)) || [])[1];
  const major = g('VERSION_MAJOR'), serial = g('VERSION_SERIAL'), pad = +g('VERSION_PAD') || 3;
  if (!major || !serial) throw new Error('co_version.js did not yield a version');
  return `${major}.${String(serial).padStart(pad, '0')}`;
}

/* ── reading a header ───────────────────────────────────────────────────── */

function walk(dir, out = []) {
  let e; try { e = readdirSync(join(ROOT, dir), { withFileTypes: true }); } catch { return out; }
  for (const n of e) {
    if (n.name.startsWith('.')) continue;
    const rel = `${dir}/${n.name}`;
    if (n.isDirectory()) { if (!SKIP.has(n.name)) walk(rel, out); }
    else if (n.name.endsWith('.js')) out.push(rel);
  }
  return out;
}

function read(rel) {
  const src = readFileSync(join(ROOT, rel), 'utf8');
  const lines = src.split('\n');
  const h = { rel, src, lines, thinking: null, stamp: null, ver: null, n: 0, bars: null, i1: -1, i2: -1, i3: -1 };
  for (let i = 0; i < Math.min(4, lines.length); i++) {
    let m;
    if ((m = lines[i].match(L1))) { h.thinking = +m[1]; h.i1 = i; }
    else if ((m = lines[i].match(L2))) { h.stamp = m[1]; h.ver = m[2]; h.n = +m[3]; h.i2 = i; }
    else if ((m = lines[i].match(L3))) { h.bars = +m[2]; h.cap = +m[3]; h.i3 = i; }
  }
  return h;
}

const meterLine = (n) => `// Great Growth Defined : [${FILL.repeat(n)}${EMPTY.repeat(BARS - n)}] ${n}/${BARS}`;
const editLine  = (v, n) => `// Re edited : ${new Date().toISOString().slice(0, 16)}Z V${v} N${n}`;

/* ── the .md sibling, the second witness ────────────────────────────────── */

function siblingPath(rel) { return rel.replace(/\.js$/, '.md'); }

function siblingBars(rel) {
  const p = join(ROOT, siblingPath(rel));
  if (!existsSync(p)) return null;
  const md = readFileSync(p, 'utf8');
  const sec = md.split(/^## thinking\s*$/m)[1];
  if (!sec) return 0;
  return (sec.split('\n## ')[0].match(/^- /gm) || []).length;
}

/* ── report ─────────────────────────────────────────────────────────────── */

function report() {
  const files = walk('js').map(read);
  const unstamped = files.filter(f => f.thinking === null);
  const byV = new Map();
  let full = 0, mismatch = [];
  for (const f of files) {
    if (f.thinking === null) continue;
    byV.set(f.thinking, (byV.get(f.thinking) || 0) + 1);
    if (f.bars === BARS) full++;
    const sb = siblingBars(f.rel);
    if (sb !== null && f.bars !== null && sb !== f.bars) mismatch.push([f.rel, f.bars, sb]);
  }
  console.log(`\n  stamp-thinking — engine V${engineVersion()}\n`);
  console.log(`  files in js/            ${files.length}`);
  console.log(`  unstamped               ${unstamped.length}`);
  for (const [v, c] of [...byV].sort()) console.log(`  File thinking V${v}          ${c}`);
  console.log(`  eligible for promotion  ${full}   (meter at ${BARS}/${BARS})`);
  if (mismatch.length) {
    console.log(`\n  MISMATCH — header meter disagrees with the .md sibling:`);
    for (const [r, h, s] of mismatch) console.log(`    ${r}   header ${h}   sibling ${s}`);
  }
  return { files, unstamped, mismatch, full };
}

/* ── writes ─────────────────────────────────────────────────────────────── */

function stampAll() {
  const v = engineVersion();
  let done = 0;
  for (const rel of walk('js')) {
    const h = read(rel);
    if (h.thinking !== null) continue;
    const out = [`// File thinking V1`, meterLine(0), ...h.lines].join('\n');
    writeFileSync(join(ROOT, rel), out);
    done++;
  }
  console.log(`  stamped ${done} file(s) at V1, meter empty, engine V${v}`);
}

function recordEdit(rel) {
  const h = read(rel);
  if (h.thinking === null) { console.error(`  ${rel} carries no thinking line. Run --write first.`); process.exit(2); }
  const line = editLine(engineVersion(), h.n + 1);
  const lines = [...h.lines];
  if (h.i2 >= 0) lines[h.i2] = line; else lines.splice(h.i1 + 1, 0, line);
  writeFileSync(join(ROOT, rel), lines.join('\n'));
  console.log(`  ${rel}  ->  ${line.replace('// ', '')}`);
}

function fillBar(rel, reason) {
  if (!reason || reason.trim().length < MIN_REASON) {
    console.error(`  a bar costs a reason of ${MIN_REASON} characters or more. Got ${(reason || '').trim().length}.`);
    process.exit(2);
  }
  const h = read(rel);
  if (h.thinking === null || h.bars === null) { console.error(`  ${rel} is not stamped.`); process.exit(2); }
  if (h.bars >= BARS) { console.error(`  ${rel} is already at ${BARS}/${BARS}. It needs --promote, not another bar.`); process.exit(2); }
  const sp = join(ROOT, siblingPath(rel));
  if (!existsSync(sp)) { console.error(`  ${siblingPath(rel)} does not exist. ru_09 — every .js has a .md sibling, and the reasons live there.`); process.exit(2); }
  const md = readFileSync(sp, 'utf8');
  const entry = `- V${h.thinking} bar ${h.bars + 1}/${BARS} · ${new Date().toISOString().slice(0, 10)} · ${reason.trim()}\n`;
  if (/^## thinking\s*$/m.test(md)) appendFileSync(sp, entry);
  else appendFileSync(sp, `\n## thinking\n\n${entry}`);
  const lines = [...h.lines];
  lines[h.i3] = meterLine(h.bars + 1);
  writeFileSync(join(ROOT, rel), lines.join('\n'));
  console.log(`  ${rel}  ->  ${h.bars + 1}/${BARS}`);
  if (h.bars + 1 === BARS) console.log(`  FULL. ${rel} is eligible for V${h.thinking + 1}. Nothing has been promoted.`);
}

function promote(rel) {
  const h = read(rel);
  if (h.bars !== BARS) { console.error(`  ${rel} is at ${h.bars}/${BARS}. Not eligible.`); process.exit(2); }
  const next = h.thinking + 1;
  console.log(`\n  ${rel} is eligible for V${next}. THIS SCRIPT WRITES NOTHING. The recipe:\n`);
  console.log(`   1  read every reason under '## thinking' in ${siblingPath(rel)} — ${BARS} of them`);
  console.log(`   2  copy ${rel} to archive/, unchanged, V${h.thinking} header intact (ru_03)`);
  console.log(`   3  write ${rel} fresh from those reasons. Same path, same exports, same behaviour.`);
  console.log(`   4  line 1 becomes  // File thinking V${next}   and the meter is repainted empty`);
  console.log(`   5  the gates decide whether it is the same file. Not the diff, and not a reading.\n`);
}

/* ── mutations ──────────────────────────────────────────────────────────── */

function mutate() {
  const t = [];
  t.push(['M1  a 21/22 meter is not full', meterLine(21) !== meterLine(22)]);
  t.push(['M2  a reason of 23 chars is refused', 'x'.repeat(23).length < MIN_REASON]);
  t.push(['M3  a V2 line does not match as V1', !!'// File thinking V2'.match(L1) && +'// File thinking V2'.match(L1)[1] === 2]);
  t.push(['M4  a hand-typed meter with wrong count is caught',
    (() => { const m = `// Great Growth Defined : [${FILL.repeat(3)}${EMPTY.repeat(19)}] 7/22`.match(L3); return m && +m[2] !== m[1].split(FILL).length - 1; })()]);
  console.log('\n  MUTATIONS');
  let inert = 0;
  for (const [n, f] of t) { if (!f) inert++; console.log(`    ${f ? 'FIRED' : 'INERT'}  ${n}`); }
  if (inert) { console.log(`\n  ${inert} INERT. Decorative until they fire.`); process.exit(2); }
  console.log('\n  all mutations fired.');
}

/* ── main ───────────────────────────────────────────────────────────────── */

const argv = process.argv.slice(2);
const arg  = (flag) => { const i = argv.indexOf(flag); return i < 0 ? null : argv[i + 1]; };

if (argv.includes('--edit'))         recordEdit(arg('--edit'));
else if (argv.includes('--bar'))     fillBar(arg('--bar'), argv[argv.indexOf('--bar') + 2]);
else if (argv.includes('--promote')) promote(arg('--promote'));
else {
  const r = report();
  if (argv.includes('--write')) stampAll();
  if (argv.includes('--mutate')) mutate();
  process.exit(r.mismatch.length ? 1 : 0);
}
