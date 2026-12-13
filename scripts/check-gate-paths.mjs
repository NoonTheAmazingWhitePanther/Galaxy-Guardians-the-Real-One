/**
 * scripts/check-gate-paths.mjs
 *
 * ═══ A GATE THAT CRASHES IS NOT A RED GATE. IT IS NO GATE. ═══════════════
 *
 *   node scripts/check-gate-paths.mjs
 *
 * WHY THIS EXISTS. check-prime-wired.mjs opened
 * `/home/claude/w/SuperHorsePirate-1_019-work/js/debug/` — a directory that
 * stopped existing the moment the repo was renamed. It did not fail. It threw
 * ENOENT and died, which in a run of twenty gates reads as an environment
 * problem rather than a finding, and gets skipped rather than fixed. That one
 * was caught by eye, one message after the same fault was flagged in
 * check-menubar-surface.mjs — and a sweep then found SEVENTEEN MORE.
 *
 * Nothing had ever asked, because asking requires a check that reads the
 * checks. ru_06 says the check must not share the bug; the corollary is that
 * some checks have to live one level up.
 *
 * ═══ WHAT COUNTS AS A FINDING ════════════════════════════════════════════
 *
 *   · a filesystem-absolute path in a string literal  — /home, /mnt, /tmp, C:\
 *   · a version-stamped repo directory                — SuperHorsePirate-1_019
 *
 * The second is the subtler one. `../SuperHorsePirate-1_019-work/x.js` is
 * relative and still rots at the next bump: it names an artifact, not a repo.
 * A script addresses files by their place in the tree, never by which zip the
 * tree came out of.
 *
 * ═══ COMMENTS ARE NOT CODE ═══════════════════════════════════════════════
 *
 * A path written in prose above a function is documentation and cannot crash
 * anything. Only string literals in live code are judged. This is the lesson
 * from the gate that asserted a dead line was gone and matched its own comment
 * ABOUT the dead line: strip the prose, then ask.
 *
 * The scanner tracks quotes, comments AND regex literals as a state machine.
 * Regex mattered more than it looked: /['"]/ is a perfectly ordinary pattern
 * and it opens a quote the scanner never closes. Five files desynced before
 * this was handled, and every one of them would have reported CLEAN under a
 * scanner that swallowed the error instead of admitting it.
 *
 * Whether a `/` opens a regex or divides is decided by the last significant
 * character, which is a heuristic and not a parser. When it loses its place it
 * says UNSCANNABLE and FAILS. A scanner that loses its place and reports clean
 * is the exact failure this file was written against.
 *
 * ═══ IT MUST BE ABLE TO FAIL ═════════════════════════════════════════════
 *
 * It scans itself. If it ever grows an absolute path of its own it reports it
 * like any other, and the paths above live in comments precisely so that the
 * self-scan is a real test rather than an exemption.
 */
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIRS = ['scripts', 'tools'];

let P = 0, F = 0;
const t = (name, cond, detail = '') => {
  cond ? P++ : F++;
  console.log(`${cond ? 'PASS  ' : 'FAIL  '}${name}${detail ? '   ' + detail : ''}`);
};

// ── the scanner ───────────────────────────────────────────────────────────
// Returns { strings: [...], ok: bool }. `ok` false means it lost its place and
// the caller must NOT treat an empty finding list as clean.
function stringLiterals(src) {
  const out = [];
  let i = 0, state = 'code', buf = '', quote = '', prev = '';
  // A `/` after a value (identifier, number, `)`, `]`) divides. After anything
  // else it opens a pattern. Not a parser — a rule that covers this codebase.
  const opensRegex = () => !/[\w$)\]]/.test(prev);
  while (i < src.length) {
    const c = src[i], n = src[i + 1];
    if (state === 'code') {
      if (c === '/' && n === '/') { state = 'line'; i += 2; continue; }
      if (c === '/' && n === '*') { state = 'block'; i += 2; continue; }
      if (c === '/' && opensRegex()) { state = 'regex'; i++; continue; }
      if (c === "'" || c === '"' || c === '`') { state = 'str'; quote = c; buf = ''; i++; continue; }
      if (!/\s/.test(c)) prev = c;
      i++; continue;
    }
    if (state === 'line')  { if (c === '\n') state = 'code'; i++; continue; }
    if (state === 'block') { if (c === '*' && n === '/') { state = 'code'; i += 2; continue; } i++; continue; }
    if (state === 'regex') {
      if (c === '\\') { i += 2; continue; }
      if (c === '[') { state = 'class'; i++; continue; }
      if (c === '\n') { state = 'code'; i++; continue; } // not a regex after all
      if (c === '/') { state = 'code'; prev = '/'; i++; continue; }
      i++; continue;
    }
    if (state === 'class') {
      if (c === '\\') { i += 2; continue; }
      if (c === ']') { state = 'regex'; i++; continue; }
      if (c === '\n') { state = 'code'; i++; continue; }
      i++; continue;
    }
    if (state === 'str') {
      if (c === '\\') { buf += src.slice(i, i + 2); i += 2; continue; }
      if (c === quote) { out.push(buf); state = 'code'; i++; continue; }
      if (c === '\n' && quote !== '`') { state = 'code'; i++; continue; } // unterminated; give up on it
      buf += c; i++; continue;
    }
  }
  return { strings: out, ok: state === 'code' };
}

// ── what a rotting address looks like ─────────────────────────────────────
const ABSOLUTE  = /(^|[^\w.])(\/(home|mnt|tmp|var|opt|usr|etc|root|Users)\/|[A-Za-z]:[\\/])/;
const STAMPED   = /(SuperHorsePirate|PirateHorse|GalaxyGuardians)[-_ ]?\d+[._]\d+/;

function scan(file) {
  const src = readFileSync(file, 'utf8');
  const { strings, ok } = stringLiterals(src);
  const hits = [];
  for (const s of strings) {
    if (ABSOLUTE.test(s)) hits.push(['absolute', s]);
    else if (STAMPED.test(s)) hits.push(['stamped', s]);
  }
  return { hits, ok };
}

// ── run ───────────────────────────────────────────────────────────────────
const files = [];
for (const d of DIRS) {
  const root = join(HERE, d);
  if (!existsSync(root)) { console.log(`      note  ${d}/ absent — nothing to scan there`); continue; }
  for (const e of readdirSync(root, { withFileTypes: true })) {
    if (e.isFile() && /\.(mjs|js)$/.test(e.name)) files.push(join(root, e.name));
  }
}

t('there are scripts to scan', files.length > 0, `${files.length} files`);
t('this gate scans itself', files.some((f) => f.endsWith('check-gate-paths.mjs')));

let dirty = 0, unscannable = 0;
const report = [];
for (const f of files.sort()) {
  const rel = relative(HERE, f);
  let r;
  try { r = scan(f); }
  catch (e) { unscannable++; report.push([rel, 'UNREADABLE', String(e.message).slice(0, 50)]); continue; }
  if (!r.ok) { unscannable++; report.push([rel, 'UNSCANNABLE', 'scanner desynced — judge this file by hand']); continue; }
  if (r.hits.length) {
    dirty++;
    for (const [kind, s] of r.hits) report.push([rel, kind, s.length > 62 ? s.slice(0, 62) + '…' : s]);
  }
}

if (report.length) {
  console.log('\n  FINDINGS');
  let last = '';
  for (const [rel, kind, s] of report) {
    if (rel !== last) { console.log(`\n  ${rel}`); last = rel; }
    console.log(`      ${kind.padEnd(11)} ${s}`);
  }
  console.log('');
}

t('no script holds an absolute path or a version-stamped directory',
  dirty === 0, `${dirty} of ${files.length} files, ${report.filter(r => r[1] !== 'UNSCANNABLE' && r[1] !== 'UNREADABLE').length} sites`);
t('every script was scannable', unscannable === 0, `${unscannable} unscannable`);

console.log(`\n${P} PASS / ${F} FAIL`);
process.exit(F ? 1 : 0);
