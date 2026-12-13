#!/usr/bin/env node
/**
 * scripts/check-anchors.mjs — does every ANCHOR still point at something real?
 *
 * MsProbe.ANCHOR is hand-maintained: one row per label, `file.js@symbol`, with
 * a `// :NNN` line comment beside it. Nothing verified it. When main.js was
 * split into js/main/, three rows kept pointing at `main.js@physicsTick` for a
 * symbol that had moved to mn_step.js, and every line comment in the map went
 * stale at once. Neither failure announced itself: the stamper would simply
 * have refused those labels, and the line numbers would have quietly sent a
 * reader to the wrong part of the wrong file.
 *
 * An address that is not checked is a guess with punctuation.
 *
 *   node scripts/check-anchors.mjs           report only
 *   node scripts/check-anchors.mjs --write   also refresh the // :NNN comments
 */
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

// THE ANCHOR block moved here when co_ms-probe.js became a barrel (GG438).
// This script reads that block as TEXT and rewrites its `// :NNN` comments in
// place with --write, so it must open the file the block actually lives in,
// not the barrel that re-exports it.
const PROBE = 'js/core/ms-probe/ms_maps.js';
const WRITE = process.argv.includes('--write');

function walk(dir, out = []) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (n.endsWith('.js')) out.push(p);
  }
  return out;
}

/* Where a symbol is DEFINED, and on which line. Three shapes count as a
 * definition here, because all three are things an anchor legitimately names:
 * a function declaration, an object-literal member, and a const holding an
 * arrow. */
const sym = new Map();                       // 'file.js@name' -> line
for (const p of walk('js')) {
  const base = p.split('/').pop();
  const lines = readFileSync(p, 'utf8').split('\n');
  lines.forEach((l, i) => {
    const m = l.match(/^(?:export\s+)?(?:async\s+)?function\s+([\w$]+)/)
           || l.match(/^\s{2}([A-Za-z_$][\w$]*)\s*[:(]/)
           || l.match(/^(?:export\s+)?const\s+([\w$]+)\s*=\s*(?:async\s*)?\(/);
    if (m) {
      const key = `${base}@${m[1]}`;
      if (!sym.has(key)) sym.set(key, i + 1);
    }
  });
}

const src = readFileSync(PROBE, 'utf8');
const block = src.match(/ANCHOR:\s*\{([\s\S]*?)\n {2}\},/);
if (!block) { console.error('could not find the ANCHOR map'); process.exit(1); }

const rows = [...block[1].matchAll(/'([^']+)':\s*'([^']+)'(,?)(\s*\/\/ :(\d+))?/g)];
let broken = 0, restale = 0, ok = 0;
const fixes = [];

for (const r of rows) {
  const [, label, addr, , , oldLine] = r;
  const line = sym.get(addr);
  if (line === undefined) {
    broken++;
    const name = addr.split('@')[1];
    const homes = [...sym.keys()].filter(k => k.endsWith('@' + name));
    console.log(`  BROKEN  ${label.padEnd(28)} -> ${addr}`);
    if (homes.length) console.log(`          ${name} now lives at: ${homes.join(', ')}`);
    else console.log(`          ${name} is not defined anywhere in js/`);
    continue;
  }
  ok++;
  if (oldLine && +oldLine !== line) { restale++; fixes.push([r[0], label, addr, line]); }
  else if (!oldLine) fixes.push([r[0], label, addr, line]);
}

console.log(`\n  rows ${rows.length}   resolve ${ok}   BROKEN ${broken}   stale line comment ${restale}`);

if (WRITE && fixes.length) {
  let out = src;
  for (const [whole, label, addr, line] of fixes) {
    const comma = whole.includes("',") || whole.includes("',\n") ? ',' : ',';
    out = out.replace(whole, `'${label}': '${addr}'${comma}`.padEnd(58) + `// :${line}`);
  }
  writeFileSync(PROBE, out);
  console.log(`  refreshed ${fixes.length} line comment(s)`);
} else if (fixes.length) {
  console.log(`  ${fixes.length} line comment(s) would be refreshed with --write`);
}

process.exit(broken ? 1 : 0);
