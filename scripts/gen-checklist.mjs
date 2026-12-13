#!/usr/bin/env node
// gen-checklist.mjs — 265 OPEN ITEMS AND NO WAY TO ASK THEM A QUESTION.
//
// docs/todo/ holds thirty-nine folders and 265 files. Every one of them is an
// argument somebody wrote, and not one of them can be asked the only question
// that matters at the start of a session: WHAT WOULD CLOSE THIS.
//
// So they are re-read instead. A session opens a folder, re-derives what the
// item wanted, decides it is not today's problem, and closes it again. That is
// the cost this file removes: the item states its own evidence path once, here,
// and the reader picks by evidence rather than by re-reading.
//
// FOUR EVIDENCE CLASSES, and an item has exactly one:
//
//   MS    a millisecond figure closes it. Only the POCO can produce one.
//   GATE  a named check-*.mjs closes it. Node can produce that today.
//   EYE   a human looking at the screen closes it. Nothing else can — paint,
//         colour, layout and flicker have no numeric witness in this engine.
//   RULE  a ruling from Noon closes it — HELD or REVERSED, nr_05 C.8. These are
//         questions, not tasks. No amount of building closes one and no gate can
//         be written for one. They are the cheapest items in the backlog and the
//         easiest to mistake for work, because they sit in the same folders.
//   NONE  nothing stated. Not a small problem: an item with no evidence path
//         cannot be closed by any amount of work, only abandoned.
//
// NONE IS THE FINDING. A large NONE count is not a gap in this script, it is a
// measurement of how much of the backlog is unfalsifiable. That number is
// printed at the top on purpose.
//
// THE CLASS IS DERIVED, NEVER TYPED. It is read out of the item's own prose. An
// item that wants to be MS says a millisecond somewhere; one that wants a gate
// names the gate. If the classification is wrong, the item is vague — fix the
// item, do not special-case it here.
//
//   node scripts/gen-checklist.mjs           write docs/todo/to_checklist.md
//   node scripts/gen-checklist.mjs --check   count, write nothing

import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const TODO = join(ROOT, 'docs/todo');
const OUT  = join(TODO, 'to_checklist.md');
const DRY  = process.argv.includes('--check');

if (!existsSync(TODO)) { console.log('  STOP  docs/todo absent — run this in the DOCS member (ru_07)'); process.exit(2); }

const vsrc = existsSync(join(ROOT, 'js/core/co_version.js')) ? readFileSync(join(ROOT, 'js/core/co_version.js'), 'utf8') : '';
const vnum = (k) => Number((vsrc.match(new RegExp(`${k}\\s*=\\s*(\\d+)`)) || [])[1]);
const VER  = vsrc ? `${vnum('VERSION_MAJOR')}.${String(vnum('VERSION_SERIAL')).padStart(vnum('VERSION_PAD'), '0')}` : '?';
const ORD  = vsrc ? vnum('VERSION_ERA') * 10 ** (vnum('VERSION_PAD') + 1) + vnum('VERSION_MAJOR') * 10 ** vnum('VERSION_PAD') + vnum('VERSION_SERIAL') : 0;
const TODAY = new Date().toISOString().slice(0, 10);

/* ── classify. order matters: the strongest witness available wins ─────── */
function classify(t) {
  const gate = t.match(/\bcheck-[a-z0-9-]+(?:\.mjs)?/i);
  // A millisecond figure, a frame rate, or a named probe. "ms" alone is too
  // loose — it appears inside words and inside prose about the CONCEPT of time.
  const ms = /\b\d+(?:\.\d+)?\s?ms\b|\b\d+\s?fps\b|MsProbe|\bavg\b\s+\d|per-?frame budget/i.test(t);
  // Things with no numeric witness in this engine. If the only way to know is to
  // look, say so — an EYE item handed to Node comes back green and unclosed.
  const eye = /\bflicker|\bflash\b|looks? (?:right|wrong)|by eye|visually|on screen|colou?r|paint(?:s|ed)? (?:right|wrong)|layout|off-?screen|crop/i.test(t);
  if (ms)   return ['MS',   'a millisecond or rate figure — POCO only'];
  if (gate) return ['GATE', `\`${gate[0].replace(/\.mjs$/, '')}.mjs\``];
  if (eye)  return ['EYE',  'a human looking at the screen'];
  // LAST, deliberately. Nearly every split file carries the verdict stub, so
  // testing for it first would swallow every MS, GATE and EYE item into RULE and
  // the checklist would report a backlog made entirely of questions. The stub is
  // what remains when nothing stronger is stated.
  if (/##\s*verdict/i.test(t) || /HELD\b.*REVERSED|REVERSED\b.*HELD/s.test(t)) return ['RULE', 'a ruling — HELD or REVERSED'];
  return ['NONE', '**no evidence path stated**'];
}

const segments = new Map();
let files = 0;
for (const seg of readdirSync(TODO).sort()) {
  const dir = join(TODO, seg);
  let st; try { st = statSync(dir); } catch { continue; }
  if (!st.isDirectory() || seg === 'archive') continue;
  const items = [];
  for (const f of readdirSync(dir).sort()) {
    if (!f.endsWith('.md')) continue;
    const raw = readFileSync(join(dir, f), 'utf8');
    files++;
    const title = (raw.match(/^#\s+(.+)$/m) || [, f])[1].trim().replace(/\|/g, '/');
    const key   = (f.match(/^to_([A-Z0-9.]+)_/) || [, '—'])[1];
    // The date in the NAME is when the item was split out. The date in the prose
    // is when it was opened. They differ, and the second one is the true age.
    const opened = (raw.match(/opened\s+(\d{4}-\d\d-\d\d)/) || [])[1]
                || (f.match(/_(\d{4}-\d\d-\d\d)/) || [])[1] || '—';
    const vers  = [...raw.matchAll(/\b(\d\.\d{3})\b/g)].map(m => m[1]);
    const ver   = vers.length ? [...new Set(vers)].sort().at(-1) : '—';
    const done  = /\.done\.md$/.test(f);
    const [cls, how] = classify(raw);
    items.push({ key, title, opened, ver, done, cls, how, f, age: opened === '—' ? 0 : Math.round((Date.parse(TODAY) - Date.parse(opened)) / 864e5) });
  }
  if (items.length) segments.set(seg, items);
}

const all = [...segments.values()].flat();
const openItems = all.filter(i => !i.done);
const count = (c) => openItems.filter(i => i.cls === c).length;
const pct = (n) => Math.round(n / openItems.length * 100);

const lines = [];
lines.push(`# to_checklist — EVERY OPEN ITEM, AND WHAT WOULD CLOSE IT`);
lines.push('');
lines.push(`\`#CHECKLIST ${TODAY}  #version ${VER}  #ordinal ${ORD}  #segments ${segments.size}  #files ${files}  #open ${openItems.length}  #done ${all.length - openItems.length}\``);
lines.push(`\`#CLASS  MS ${count('MS')}  GATE ${count('GATE')}  EYE ${count('EYE')}  RULE ${count('RULE')}  NONE ${count('NONE')}\``);
lines.push(`\`#WRITER scripts/gen-checklist.mjs  #GATE scripts/check-checklist.mjs\``);
lines.push('');
lines.push(`**GENERATED. Do not hand-edit — edit the item, regenerate.** The class is read`);
lines.push(`out of each item's own prose, so a wrong class means a vague item.`);
lines.push('');
lines.push(`**${count('NONE')} of ${openItems.length} open items (${pct(count('NONE'))}%) state no evidence path at all.**`);
lines.push(`Those cannot be closed by working on them — only abandoned or restated. They are`);
lines.push(`the cheapest thing in this file to fix and the most expensive thing to keep.`);
lines.push('');
lines.push(`**${count('MS')} items wait on a millisecond figure.** Every one is blocked on the same`);
lines.push(`device and most on the same run. They do not need scheduling individually.`);
lines.push('');
lines.push(`**${count('GATE')} items name a gate.** Those are closeable today, in Node, without the phone.`);
lines.push('');
lines.push(`**${count('RULE')} items are questions waiting on a ruling.** They are not build work and`);
lines.push(`they do not need a device. They need an hour and a decision, and every one of them`);
lines.push(`is currently being re-read as though it were a task.`);
lines.push('');

/* Oldest first inside a segment: the age is the argument. An item nobody has
 * touched in three weeks is either wrong or was never really open. */
for (const [seg, items] of [...segments].sort((a, b) => b[1].filter(i => !i.done).length - a[1].filter(i => !i.done).length)) {
  const open = items.filter(i => !i.done).sort((a, b) => b.age - a.age);
  if (!open.length) { lines.push(`## ${seg} — all ${items.length} closed`, ''); continue; }
  lines.push(`## ${seg} — ${open.length} open of ${items.length}`);
  lines.push('');
  lines.push('| key | item | opened | age | ver | class | what closes it |');
  lines.push('|---|---|---|---:|---|---|---|');
  for (const i of open) lines.push(`| \`${i.key}\` | ${i.title} | ${i.opened} | ${i.age}d | ${i.ver} | **${i.cls}** | ${i.how} |`);
  lines.push('');
}

lines.push('---');
lines.push('');
lines.push('## How to use this');
lines.push('');
lines.push('- **GATE first.** It closes without the phone and shrinks the list fastest.');
lines.push('- **MS in one batch.** They share a device and mostly share a run. Scheduling');
lines.push('  them one at a time is how nine artifacts of device debt accumulated.');
lines.push('- **EYE needs a person and a screen** and is not delegable to a gate. Any gate');
lines.push('  written for an EYE item returns green and closes nothing (ru_06).');
lines.push('- **RULE is an hour of your time, not a session of mine.** Answer HELD or');
lines.push('  REVERSED, rename the file to `.done.md`, and the count drops without a build.');
lines.push('- **NONE is a writing task, not a build task.** Restate the item with a witness,');
lines.push('  or move it to `archive/` and say so. It is not open; it is undecidable.');
lines.push('');
lines.push('An item whose class is wrong is an item whose prose is vague. Fix the prose.');

const out = lines.join('\n') + '\n';
console.log(`  ${segments.size} segment(s), ${files} file(s), ${openItems.length} open, ${all.length - openItems.length} done`);
console.log(`  MS ${count('MS')}  GATE ${count('GATE')}  EYE ${count('EYE')}  RULE ${count('RULE')}  NONE ${count('NONE')}  (${pct(count('NONE'))}% unfalsifiable)`);
if (DRY) process.exit(0);
writeFileSync(OUT, out);
console.log(`  wrote docs/todo/to_checklist.md — ~${Math.round(out.length / 3.42)} tok`);
