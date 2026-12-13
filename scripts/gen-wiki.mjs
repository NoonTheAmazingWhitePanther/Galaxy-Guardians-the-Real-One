#!/usr/bin/env node
// gen-wiki.mjs — THE DOCS HALF OF THE TUTORIAL. Reads the SAME two files the
// console's `learn` reads, so the document on disk and the tutorial in the app
// cannot disagree. ru_08 across a repo boundary.
//
// ── THREE LEVELS, AND WHY THEY ARE NOT THREE VOICES ────────────────────────
// A voice changes WHO is speaking and nothing else — the pirate and the doctor
// teach the identical command, which is what makes twenty voices cost 25KB
// instead of 451KB.
//
// A LEVEL IS NOT LIKE THAT. Noon's ruling: rookie is small steps, moderate
// assumes you know what the thing is, expert knows the pipeline and has lived in
// it. Those differ in WHAT IS INCLUDED, not in wording, and the extra an expert
// needs — what the command actually measures, which rules it touches, what will
// fool it — is content that has to be written by someone who knows.
//
// SO THE GENERATOR DOES NOT INVENT IT. Where a level has no source, the section
// says UNWRITTEN and names what is missing. A wiki that pads an expert section
// with reworded beginner text teaches an expert nothing and tells them, falsely,
// that they have read everything there is.
//
//   node scripts/gen-wiki.mjs                 report only
//   node scripts/gen-wiki.mjs --out ../docs   write into the docs member
//
// THE GENERATOR LAW, ru_09: the output is generated. Do not hand-edit it — put
// the words in ma_ai-examples.js or ai_util.js and run this again.

import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const ROOT = resolve(join(dirname(fileURLToPath(import.meta.url)), '..'));
const ARGV = process.argv.slice(2);
const OUT  = (() => { const i = ARGV.indexOf('--out'); return i >= 0 ? resolve(ARGV[i + 1]) : null; })();
const AI   = join(ROOT, 'js/debug/ai');

const utilSrc = readFileSync(join(AI, 'ai_util.js'), 'utf8');
const VERBS = [...utilSrc.matchAll(/\{ name: '([^']+)',\s*key: '([^']+)',\s*use: '([^']+)',\s*desc: '((?:[^'\\]|\\.)*)'/g)]
  // THE TABLE IS JS SOURCE READ AS TEXT, so its escapes are still escapes. \\u2014
  // must become an em dash and \\' an apostrophe, and the backslash-strip must run
  // LAST or it eats the backslash the \\u needs. Getting this order wrong printed
  // a literal backslash into 64 pages and nothing failed.
  .map(m => ({ name: m[1], key: m[2], use: m[3], desc: m[4]
      .replace(/\\+u([0-9a-f]{4})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
      .replace(/\\'/g, "'") }));

const exSrc = readFileSync(join(AI, 'learn/ma_ai-examples.js'), 'utf8');
const EX = [...exSrc.matchAll(/\{ verb: '((?:[^'\\]|\\.)*)', line: '((?:[^'\\]|\\.)*)', does: '((?:[^'\\]|\\.)*)' \}/g)]
  .map(m => ({ verb: m[1].replace(/\\'/g, "'"), line: m[2].replace(/\\'/g, "'"), does: m[3].replace(/\\'/g, "'") }));

// → gen-wiki.md#levels
// WHAT EACH LEVEL IS OWED. `needs` is what the level requires that the seed data
// cannot supply — the generator checks for it and reports its absence rather
// than filling the space.
const LEVELS = [
  { key: 'rookie',   title: 'Rookie',
    lead: 'One command at a time. Type the line exactly as printed; nothing here can break anything that `hello restore` will not put back.',
    needs: [] },
  { key: 'moderate', title: 'Moderate',
    lead: 'You know what the engine is doing. This layer is about when to reach for a command and what it costs you to run it.',
    needs: ['when'] },
  { key: 'expert',   title: 'Expert',
    lead: 'You have lived in the render pipeline. This layer is what the command actually measures, which rules govern it, and what will fool it.',
    needs: ['measures', 'rules', 'confounds'] },
];

// → gen-wiki.md#harvest-rules
// WHICH RULES A COMMAND TOUCHES, READ NOT DECLARED. Scanning the handler's own
// source for `ru_NN` is the only source of this that cannot drift: the rule is
// cited where it is obeyed. A hand-kept list beside it would be a second
// producer and would be wrong within a session.
function rulesFor(verb) {
  const out = new Set();
  const seen = new Set();
  const walk = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) { walk(p); continue; }
      if (!e.name.endsWith('.js')) continue;
      if (!new RegExp(`cmd_${verb.replace(/-/g, '_')}\\b`).test(readFileSync(p, 'utf8'))) continue;
      if (seen.has(p)) continue; seen.add(p);
      for (const m of readFileSync(p, 'utf8').matchAll(/\bru_(\d{2})\b/g)) out.add('ru_' + m[1]);
    }
  };
  walk(AI);
  return [...out].sort();
}

let unwritten = 0, pages = 0;

function page(v) {
  const mine = EX.filter(e => e.verb === v.name);
  const rules = rulesFor(v.name);
  const L = [];

  L.push(`# ${v.name}`, '', '```', v.use, '```', '', v.desc, '');

  for (const lv of LEVELS) {
    L.push(`## ${lv.title}`, '', lv.lead, '');

    if (lv.key === 'rookie') {
      if (!mine.length) { L.push('**UNWRITTEN** — no worked example exists for this command.', ''); unwritten++; }
      for (const e of mine) L.push('```', e.line, '```', '', e.does, '');
    }

    if (lv.key === 'moderate') {
      // The seed data carries no "when to use" field. Saying so is the point.
      L.push('**UNWRITTEN** — no `when` note exists yet. Add one to `ma_ai-examples.js`');
      L.push('and re-run `gen-wiki.mjs`; do not write it here, this file is generated.', '');
      unwritten++;
    }

    if (lv.key === 'expert') {
      if (rules.length) {
        L.push(`Rules cited in this command's own source: ${rules.map(r => '`' + r + '`').join(', ')}.`, '');
      } else {
        L.push('No `ru_` rule is cited anywhere in this command\'s source. That is either', '');
        L.push('correct or it is a gap in the source, and this document cannot tell which.', '');
      }
      L.push('**UNWRITTEN** — what this measures, and what will fool it, has not been');
      L.push('written by anyone who knows. It is not inferable from the verb table and');
      L.push('the generator will not invent it.', '');
      unwritten++;
    }
  }
  pages++;
  return L.join('\n');
}

const index = [
  '# SYANIN — the console, command by command', '',
  `Generated by \`scripts/gen-wiki.mjs\` from \`ai_util.js\` and \`ma_ai-examples.js\` — the same`,
  'two files the in-app `learn` command reads. If this document and the app ever',
  'disagree, one of them was hand-edited and it was not the app.', '',
  `**${VERBS.length} commands · ${EX.length} worked examples.**`, '',
  '> This is an **alpha**. Every Moderate and Expert section below is marked',
  '> UNWRITTEN, because that content does not exist yet and padding it with',
  '> reworded beginner text would tell an expert they had read everything there',
  '> is. The gaps are the honest state of the documentation.', '',
  '| Command | Shape | Examples |', '|---|---|---|',
  ...VERBS.map(v => `| [\`${v.name}\`](./${v.name}.md) | \`${v.use}\` | ${EX.filter(e => e.verb === v.name).length} |`),
  '',
].join('\n');

if (!OUT) {
  for (const v of VERBS) { page(v); }
  console.log(`${pages} page(s) would be written · ${unwritten} UNWRITTEN section(s)`);
  console.log(`REPORT ONLY — nothing written. --out <docs-repo> to write.`);
  process.exit(0);
}

const dir = join(OUT, 'wiki/console');
mkdirSync(dir, { recursive: true });
for (const v of VERBS) writeFileSync(join(dir, `${v.name}.md`), page(v));
writeFileSync(join(dir, 'README.md'), index);
console.log(`${pages + 1} file(s) written to ${dir}`);
console.log(`${unwritten} UNWRITTEN section(s) — ${(unwritten / (pages * 3) * 100).toFixed(0)}% of the wiki is a declared gap.`);
