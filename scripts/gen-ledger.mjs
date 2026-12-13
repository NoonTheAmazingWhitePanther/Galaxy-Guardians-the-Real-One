#!/usr/bin/env node
/**
 * scripts/gen-ledger.mjs — Galaxy Guardians SESSION LEDGER.
 *
 * Appends one line to archive/ax_ledger.list per session. Append-only: past
 * lines are never rewritten, so the file is a time-lapse you can read without
 * opening a single zip. A day may hold several sessions — date and session are
 * separate columns, so the day never collapses.
 *
 *   node scripts/gen-ledger.mjs GG436
 *   node scripts/gen-ledger.mjs GG436 --link https://…/GG436.zip
 *   node scripts/gen-ledger.mjs --show          print the ledger, write nothing
 *
 * Counts come from the working tree; drift comes from brain/bx_map.list, so
 * run gen-brain.mjs FIRST or the new/chg columns read 0.
 */
import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync, existsSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';

const LEDGER = join('archive', 'ax_ledger.list');
const HEAD =
  '# GALAXY GUARDIANS SESSION LEDGER — append-only, never rewritten.\n' +
  '# One line per session. A date may repeat; the session id may not.\n' +
  '# date|sess|files|js|md|new|chg|del|docs|link\n';

const args = process.argv.slice(2);
if (args.includes('--show')) {
  console.log(existsSync(LEDGER) ? readFileSync(LEDGER, 'utf8') : '(no ledger yet)');
  process.exit(0);
}

const sess = args.find(a => !a.startsWith('--'));
if (!sess) {
  console.error('usage: node scripts/gen-ledger.mjs <SESSION> [--link URL]');
  process.exit(1);
}
const li = args.indexOf('--link');
const link = li >= 0 ? (args[li + 1] || '-') : '-';

/* ── count the working tree ───────────────────────────────────────────── */
const SKIP = new Set(['node_modules', '.git']);
function walk(dir, out = []) {
  let entries;
  try { entries = readdirSync(dir); } catch { return out; }
  for (const name of entries) {
    if (name.startsWith('.') || SKIP.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}
const all = walk('.');
const nAll = all.length;
const nJs  = all.filter(f => f.endsWith('.js')).length;
const nMd  = all.filter(f => f.endsWith('.md')).length;
const nDoc = all.filter(f => f.replace(/\\/g, '/').startsWith('docs/')).length;

/* ── drift from the brain map ─────────────────────────────────────────── */
let chg = 0, add = 0, del = 0;
const mapPath = join('brain', 'bx_map.list');
if (existsSync(mapPath)) {
  const line = readFileSync(mapPath, 'utf8').split('\n').find(l => l.startsWith('#DRIFT'));
  if (line) {
    const m = line.match(/(\d+) changed, (\d+) new, (\d+) deleted/);
    if (m) { chg = +m[1]; add = +m[2]; del = +m[3]; }
  }
} else {
  console.warn('  note: no brain/bx_map.list — run gen-brain.mjs first for real drift numbers');
}

/* ── append ───────────────────────────────────────────────────────────── */
const date = new Date().toISOString().slice(0, 10);
mkdirSync('archive', { recursive: true });
if (!existsSync(LEDGER)) writeFileSync(LEDGER, HEAD);

const prior = readFileSync(LEDGER, 'utf8');
if (prior.split('\n').some(l => l.split('|')[1] === sess)) {
  console.error(`REFUSING: session ${sess} is already in the ledger. Append-only means once.`);
  process.exit(1);
}

const row = `${date}|${sess}|${nAll}|${nJs}|${nMd}|${add}|${chg}|${del}|${nDoc}|${link}\n`;
appendFileSync(LEDGER, row);

console.log(`ledger + ${row.trim()}`);
console.log(`  all files ${nAll}   .js ${nJs}   .md ${nMd}   docs/ ${nDoc}`);
console.log(`  drift: ${add} new, ${chg} changed, ${del} deleted`);
console.log(`  ${LEDGER} is now ${readFileSync(LEDGER, 'utf8').split('\n').filter(Boolean).length - 3} session(s) deep`);
