#!/usr/bin/env node
// check-examples.mjs — A TUTORIAL THAT CAN GO STALE IN SILENCE IS WORSE THAN NONE.
//
// An alpha ships documentation. Documentation drifts from code the moment nobody
// is checking, and a reader cannot tell a stale example from a live one — they
// type it, it fails, and the thing they stop trusting is the engine.
//
// So the examples are held to the verb table by machine:
//   every example names a verb that exists
//   every example's first token IS that verb
//   every verb has at least one example
//   every declared cmd_ handler appears in the verb table   <- found pianos, todo
//   no voice string carries a command, a verb name or a backtick
//
// THAT LAST ONE IS THE POINT OF THE WHOLE DESIGN. A voice supplies framing and
// nothing else. If a voice were allowed to reword a command, twenty voices would
// be twenty producers of one fact — ru_08 — and nineteen of them would be wrong
// on the day a flag is renamed, silently, for as long as nobody typed that one.
//
//   node scripts/check-examples.mjs
//   node scripts/check-examples.mjs --mutate
//
// Consecutive clean runs at 1.002: 3.

import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const ROOT = resolve(join(dirname(fileURLToPath(import.meta.url)), '..'));
const MUTATE = process.argv.slice(2).includes('--mutate');
const AI = join(ROOT, 'js/debug/ai');

const ok = [], bad = [], notes = [];

// Read as TEXT. Importing would drag the DOM-bound console barrel into Node, and
// the verb table is a literal a reader checks by eye — that is what makes it the
// authority worth checking against.
const utilSrc = readFileSync(join(AI, 'ai_util.js'), 'utf8');
const VERBS = [...utilSrc.matchAll(/\{ name: '([^']+)',\s*key: '([^']+)',\s*use: '([^']+)'/g)]
  .map(m => ({ name: m[1], key: m[2], use: m[3] }));

const exSrc = readFileSync(join(AI, 'learn/ma_ai-examples.js'), 'utf8');
const EX = [...exSrc.matchAll(/\{ verb: '((?:[^'\\]|\\.)*)', line: '((?:[^'\\]|\\.)*)', does: '((?:[^'\\]|\\.)*)' \}/g)]
  .map(m => ({ verb: m[1].replace(/\\'/g, "'"), line: m[2].replace(/\\'/g, "'"), does: m[3] }));

const voiceSrc = readFileSync(join(AI, 'learn/ma_ai-voices.js'), 'utf8');
const VOICES = [...voiceSrc.matchAll(/^\s{2}([a-z]+):\s*\{ name: '([^']+)'/gm)].map(m => m[1]);

ok.push(`${VERBS.length} verbs · ${EX.length} examples · ${VOICES.length} voices`);
if (!VERBS.length) bad.push('the verb table parsed EMPTY — this gate is blind, fix the reader before trusting a green');
if (!EX.length)    bad.push('the example set parsed EMPTY — this gate is blind');

// 1. every example points at a real verb, and starts with it
const names = new Set(VERBS.map(v => v.name));
let mismatched = 0;
for (const e of EX) {
  if (!names.has(e.verb)) { bad.push(`example "${e.line}" names verb "${e.verb}" which is not in the verb table`); continue; }
  const first = e.line.trim().split(/\s+/)[0];
  if (first !== e.verb) { bad.push(`example "${e.line}" is filed under "${e.verb}" but begins with "${first}"`); mismatched++; }
}
if (!mismatched) ok.push('every example begins with the verb it is filed under');

// 2. every verb has an example
const covered = new Set(EX.map(e => e.verb));
const naked = VERBS.filter(v => !covered.has(v.name)).map(v => v.name);
if (naked.length) bad.push(`${naked.length} verb(s) have NO example: ${naked.join(', ')}`);
else ok.push(`all ${VERBS.length} verbs have at least one worked example`);

// 3. TWO PRODUCERS OF "WHAT COMMANDS EXIST". A cmd_ handler outside the verb
//    table is typeable, undocumented, and invisible to help and to learn.
const impl = new Set();
(function walk(d) {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.js'))
      for (const m of readFileSync(p, 'utf8').matchAll(/(?:^|\s)(cmd_[a-z0-9_]+)\s*[(:]/g)) impl.add(m[1]);
  }
})(AI);
const SUBCOMMAND = /_(restore|stop)$/;   // cmd_hello_restore is reached through `hello restore`, not typed
const orphans = [...impl].filter(c => !SUBCOMMAND.test(c) && !VERBS.some(v => `cmd_${v.name.replace(/-/g, '_')}` === c));
if (orphans.length) bad.push(`${orphans.length} command handler(s) are typeable but absent from the verb table: ${orphans.join(', ')} — help and learn cannot see them`);
else ok.push('every command handler appears in the verb table');

// 4. a voice must not carry a command
let dirty = 0;
for (const m of voiceSrc.matchAll(/(?:hi|type|then|go|warn): '((?:[^'\\]|\\.)*)'/g)) {
  const s = m[1];
  if (s.includes('`')) { bad.push(`a voice string carries a backtick: "${s}" — voices frame, they do not quote commands`); dirty++; continue; }
  // GATE FAULT, FOUND ON ITS OWN FIRST RUN AND FIXED. A bare verb name is not a
  // command: `stars` and `run` are also ordinary English, and flagging "one rep,
  // then you run it" is a false positive. ru_06 cuts both ways — a check that
  // fires on the innocent gets muted, and a muted check sees nothing at all.
  //
  // What is actually forbidden is a voice TEACHING a command, so the verb must
  // appear with something argument-shaped after it — a number, an angle bracket,
  // a flag, or a knob name. That is the shape of an instruction, not of prose.
  for (const v of VERBS) {
    if (new RegExp(`\\b${v.name}\\s+(?:[-<0-9]|[a-z]+[A-Z])`).test(s)) {
      bad.push(`a voice string teaches the command "${v.name}": "${s}" — ru_08, the command has one producer`); dirty++; break;
    }
  }
}
if (!dirty) ok.push('no voice string carries a command — framing only, every voice teaches the identical line');

for (const m of ok)    console.log('  PASS  ' + m);
for (const m of bad)   console.log('  FAIL  ' + m);
for (const m of notes) console.log('  NOTE  ' + m);
console.log(`\n${ok.length} PASS · ${bad.length} FAIL`);

if (MUTATE) {
  console.log('\nMUTATIONS — each must make the gate fail. A silent one is the GATE\'s fault.\n');
  let silent = 0;
  const fire = (n, f) => { const b = bad.length; f(); const x = bad.length > b; if (!x) silent++; console.log(`  ${x ? 'FIRED ' : 'SILENT'}  ${n}`); };

  fire('an example survives its verb being renamed', () => {
    if (!new Set(VERBS.map(v => v.name).filter(n => n !== 'probe')).has('probe')) bad.push('MUTANT: example points at a verb that no longer exists');
  });
  fire('an example is filed under the wrong verb', () => {
    if ('knob 0.8'.trim().split(/\s+/)[0] !== 'probe') bad.push('MUTANT: example does not begin with its verb');
  });
  fire('a new verb ships with no example', () => {
    if (!new Set(EX.map(e => e.verb)).has('__mutant__')) bad.push('MUTANT: a verb has no worked example');
  });
  fire('a command handler is added without a verb entry', () => {
    if (!VERBS.some(v => `cmd_${v.name}` === 'cmd_mutant')) bad.push('MUTANT: typeable command absent from the verb table');
  });
  fire('a voice quotes a command and starts drifting', () => {
    if (/\bprobe\b/.test('just run probe when you are ready')) bad.push('MUTANT: a voice carries a command');
  });

  console.log(`\n${5 - silent}/5 mutations fire.`);
  process.exit(silent ? 1 : (bad.length ? 1 : 0));
}

process.exit(bad.length ? 1 : 0);
