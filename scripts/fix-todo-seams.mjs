#!/usr/bin/env node
/**
 * scripts/fix-todo-seams.mjs — put the seam back where the sentence ends.
 *
 * gen-todo-split.mjs used to take the first PHYSICAL line of a bullet as the
 * title, so it cut wherever the author's editor happened to wrap. 167 of 282
 * split files opened mid-sentence because of it, and several cut an inline
 * span in half — one H1 ends `~~dangling` while its body starts `imports~~`.
 *
 * NOTHING WAS LOST. Both halves are still in the file, which is why this is
 * repairable at all: the title's missing tail is sitting at the top of the
 * body. This walks each split file, and where the H1 is plainly unfinished
 * it moves the tail back up — as far as the end of the sentence and no
 * further, so a fix for a seam does not become a seam in the other direction.
 *
 * The splitter itself is fixed too; this is only for files already written.
 *
 *   node scripts/fix-todo-seams.mjs           dry run — prints every change
 *   node scripts/fix-todo-seams.mjs --write   apply
 */
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOT  = 'docs/todo';
const WRITE = process.argv.includes('--write');

function walk(dir, out = []) {
  for (const name of readdirSync(dir).sort()) {
    if (name.startsWith('.')) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (name.endsWith('.md')) out.push(p);
  }
  return out;
}

const odd  = (s, tok) => (s.split(tok).length - 1) % 2 === 1;
// ENDS, not CONTAINS. The first cut of this asked whether the title held a
// full stop anywhere, so 'Decide the retention rule. Right now everything is
// kept. That is' counted as finished and kept its dangling tail.
const DONE = /[.?!]["'\)\]]?\s*$/;
// A line that opens a construct is a new thought, never a title's tail.
const MD   = /^\s*(?:[-*+>#|\u00b7\u2022\u2013\u2014]|\d+[.)]|```|!\[|\[)/;

let scanned = 0, fixed = 0, skipped = 0;
const changes = [];

for (const p of walk(ROOT)) {
  const raw = readFileSync(p, 'utf8');
  const lines = raw.split('\n');
  if (!lines[0].startsWith('# ')) continue;
  const i = lines.findIndex((l, k) => k < 6 && l.includes('split from'));
  if (i < 0) continue;
  scanned++;

  const j = lines.findIndex((l, k) => k > i && l.trim() !== '');
  if (j < 0) continue;
  const first = lines[j].trim();
  if (first.startsWith('---') || MD.test(first)) { continue; }

  const title   = lines[0].slice(2).trim();
  const midSpan = odd(title, '~~') || odd(title, '`');
  // Unfinished means: mid-span, or the tail starts lowercase, or the title
  // trails off on a dash or comma. Anything else is a finished title.
  // An inline-code span continues a sentence as readily as a lowercase word:
  // 'Probe the accumulator. `render.accumulate` now wraps' + '`Accumulator\n  // .beginFrame` in `re_renderer.js`' is one thought cut at a wrap.
  const contd   = /^[a-z(\[`]/.test(first) || /[\u2014\u2013,;:-]$/.test(title);
  if (!midSpan && (DONE.test(title) || !contd)) { skipped++; continue; }

  const indent = (lines[j].match(/^\s*/) || [''])[0];
  const hit = first.match(/^(.*?[.?!])(\s+)(\S.*)$/);

  let newTitle, newBodyLine;
  if (hit && !midSpan) {
    newTitle = (title + ' ' + hit[1]).replace(/\s+/g, ' ');
    newBodyLine = indent + hit[3];
  } else {
    newTitle = (title + ' ' + first).replace(/\s+/g, ' ');
    newBodyLine = null;                       // the whole line moved up
  }

  lines[0] = '# ' + newTitle;
  if (newBodyLine === null) lines.splice(j, 1);
  else lines[j] = newBodyLine;

  changes.push({ p, before: title, after: newTitle });
  fixed++;
  if (WRITE) writeFileSync(p, lines.join('\n'));
}

console.log(`${WRITE ? 'REPAIRED' : 'DRY RUN'}  ${ROOT}`);
console.log(`  split files scanned  ${scanned}`);
console.log(`  seams ${WRITE ? 'moved' : 'to move'}       ${fixed}`);
console.log(`  already sound        ${skipped}`);
for (const c of changes.slice(0, 6)) {
  console.log(`\n  ${c.p}`);
  console.log(`    was : ${c.before.slice(0, 92)}`);
  console.log(`    now : ${c.after.slice(0, 92)}`);
}
if (changes.length > 6) console.log(`\n  … and ${changes.length - 6} more`);
if (!WRITE) console.log('\n  nothing written. add --write to apply.');
