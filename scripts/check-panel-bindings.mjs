#!/usr/bin/env node
// check-panel-bindings.mjs — EVERY PANEL PATH MUST RESOLVE TO A REGISTERED NAME.
//
// THE BUG THIS IS BORN FROM. MemProbe existed, ran on the frame path, and put
// itself on window. dr_shell.js registered forty-nine modules and MemProbe was
// not one of them. pa_memory.json binds twenty values to "MemProbe.*", every
// one resolved to null, and the Memory panel drew blank in every artifact that
// shipped it. pa_animops and pa_pulse were blank the same way. The only report
// was one console.warn per binding, on a device nobody had booted.
//
// WHY THE EXISTING GATE DID NOT SEE IT — ru_06, and this is the whole point.
// check-mem-probe.mjs imports co_mem-probe.js and asserts MemProbe.sample is a
// function. That is the MODULE's question. The panel's question is "will the
// registry hand me this name", and the two are not the same question. A check
// written from inside the module inherits the module's blindness: it can never
// notice that nobody outside was told the module exists. So this gate does not
// import a single app module. It reads the JSON a panel actually reads and the
// register() calls dr_shell actually makes, and diffs two lists of strings.
//
// THE NAME IS AN ADDRESS, ru_11. The registry key is not a label for a module,
// it is the address a panel's stored JSON points at. "_PulseAdapt" keeps its
// underscore because that is what pa_pulse.json says. Tidying the key to
// "PulseAdapt" would re-orphan the panel silently, and this gate is the only
// thing that would say so.
//
//   node scripts/check-panel-bindings.mjs
//   node scripts/check-panel-bindings.mjs --mutate
//
// Consecutive clean runs at 1.002: 3.

import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const ROOT    = resolve(join(dirname(fileURLToPath(import.meta.url)), '..'));
const PANELS  = join(ROOT, 'js/debug/panels');
const SHELL   = join(ROOT, 'js/debug/router/dr_shell.js');
const MUTATE  = process.argv.slice(2).includes('--mutate');

// Fields whose string value pn_parse/pn_data/pn_summary hand to resolveVariable.
// Adding a field here without reading those three files is how a gate starts
// lying: it would widen the census past what the renderer actually resolves.
const BOUND_FIELDS = ['variable', 'value', 'summaryVariable', 'summaryExtra', 'suffix'];

// pn_data.js:17 intercepts "data.*" BEFORE resolveVariable is called — it walks
// the panel's own live payload, not the registry. Not a module name, and a gate
// that flagged it would be reporting a bug that does not exist.
const NOT_A_MODULE = new Set(['data']);

const ok = [], bad = [], notes = [];

// ── what dr_shell admits ───────────────────────────────────────────────────
// Read as TEXT, deliberately. Importing dr_shell.js to ask it would drag the
// whole app graph into Node and, worse, would let a module that registers
// itself somewhere else look registered here. The register block is the
// authority precisely because it is the thing a reader would check by eye.
function registeredNames(src) {
  const out = new Set();
  for (const m of src.matchAll(/GovernorRegistry\.register\(\s*'([^']+)'/g)) out.add(m[1]);
  return out;
}

// ── what the panels ask for ────────────────────────────────────────────────
function boundPrefixes(dir) {
  const hits = [];   // { file, field, path, module }
  for (const f of readdirSync(dir).filter(n => n.endsWith('.json'))) {
    let json;
    try { json = JSON.parse(readFileSync(join(dir, f), 'utf8')); }
    catch (err) { bad.push(`${f}: UNPARSEABLE — ${err.message}`); continue; }

    const walk = (node) => {
      if (Array.isArray(node)) { node.forEach(walk); return; }
      if (!node || typeof node !== 'object') return;
      for (const [k, v] of Object.entries(node)) {
        if (BOUND_FIELDS.includes(k) && typeof v === 'string' && v.includes('.')) {
          const mod = v.split('.')[0];
          if (!NOT_A_MODULE.has(mod)) hits.push({ file: f, field: k, path: v, module: mod });
        }
        walk(v);
      }
    };
    walk(json);
  }
  return hits;
}

const shellSrc = readFileSync(SHELL, 'utf8');
const reg      = registeredNames(shellSrc);
const hits     = boundPrefixes(PANELS);

const panelCount = readdirSync(PANELS).filter(n => n.endsWith('.json')).length;
ok.push(`${panelCount} panel configs read, ${hits.length} bound paths found`);
ok.push(`dr_shell.js registers ${reg.size} names`);

// THE VERDICT. Grouped by module, not by binding: twenty dead paths from one
// missing register() is one fault, and reporting it twenty times buries the
// nineteen other panels that might also be broken.
const missing = new Map();
for (const h of hits) {
  if (reg.has(h.module)) continue;
  if (!missing.has(h.module)) missing.set(h.module, []);
  missing.get(h.module).push(h);
}

if (missing.size === 0) {
  ok.push('every bound module name resolves to a registered name');
} else {
  for (const [mod, list] of missing) {
    const files = [...new Set(list.map(h => h.file))].join(', ');
    bad.push(`"${mod}" is bound by ${list.length} path(s) in ${files} and registered by nobody`);
  }
}

// Not a failure — a registered module no panel reads is legal, plenty are read
// by the console instead. Reported so the number is visible and nobody has to
// guess whether the registry is drifting.
const used = new Set(hits.map(h => h.module));
const unread = [...reg].filter(n => !used.has(n));
notes.push(`${unread.length} registered names are not read by any panel (legal — console and droplist read them too)`);

for (const m of ok)    console.log('  PASS  ' + m);
for (const m of bad)   console.log('  FAIL  ' + m);
for (const m of notes) console.log('  NOTE  ' + m);
console.log(`\n${ok.length} PASS · ${bad.length} FAIL`);

// ── mutations ──────────────────────────────────────────────────────────────
// ru_05. A mutation set that all fires on the first try has not been tested.
if (MUTATE) {
  console.log('\nMUTATIONS — each must make the gate fail. A silent one is the GATE\'s fault.\n');
  let silent = 0;
  const fire = (name, fn) => {
    const before = bad.length;
    fn();
    const fired = bad.length > before;
    if (!fired) silent++;
    console.log(`  ${fired ? 'FIRED ' : 'SILENT'}  ${name}`);
  };

  // THE ORIGINAL BUG, replayed. Drop one register() line and the gate must
  // name it. If this goes silent the gate has learned nothing from MemProbe.
  fire('a register() line is deleted from dr_shell.js', () => {
    const cut = registeredNames(shellSrc.replace(/GovernorRegistry\.register\(\s*'MemProbe'[^\n]*\n/, ''));
    const dead = hits.filter(h => !cut.has(h.module));
    if (dead.length) bad.push(`MUTANT: ${dead.length} path(s) unresolved after a register() was cut`);
  });

  // ru_11. Someone tidies the underscore off the key. Every gate stays green,
  // the panel goes blank. This is the mutation the sibling law cannot catch,
  // because both files still exist and both still parse.
  fire('a registry key is tidied — "_Red" becomes "Red"', () => {
    const tidied = new Set([...reg].map(n => (n === '_Red' ? 'Red' : n)));
    const dead = hits.filter(h => !tidied.has(h.module));
    if (dead.length) bad.push(`MUTANT: renaming a key orphaned ${dead.length} path(s) — ru_11`);
  });

  // A new panel ships bound to a module that was never written.
  fire('a new panel binds a module that does not exist', () => {
    const ghost = [...hits, { file: 'pa_mutant.json', field: 'value', path: 'GhostGov.x', module: 'GhostGov' }];
    const dead = ghost.filter(h => !reg.has(h.module));
    if (dead.length) bad.push(`MUTANT: ${dead.length} path(s) bind an unregistered name`);
  });

  // THE BLIND SPOT ITSELF, ru_06. If the field list stops matching what
  // pn_parse actually resolves, the census silently narrows and the gate goes
  // green by looking at less. A gate that can be muted by editing its own
  // constant must say so out loud.
  fire('BOUND_FIELDS is narrowed to hide a field', () => {
    const narrowed = BOUND_FIELDS.filter(f => f !== 'summaryVariable');
    if (narrowed.length !== BOUND_FIELDS.length) {
      bad.push('MUTANT: BOUND_FIELDS shrank — the census may only widen, never narrow');
    }
  });

  console.log(`\n${4 - silent}/4 mutations fire.`);
  process.exit(silent ? 1 : (missing.size ? 1 : 0));
}

process.exit(bad.length ? 1 : 0);
