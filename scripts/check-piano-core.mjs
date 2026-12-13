/**
 * scripts/check-piano-core.mjs
 * ONE PRODUCER FOR THE PIANO ARITHMETIC.
 *
 * WHY THIS EXISTS
 * ---------------
 * `_beatFit` lived inside `ai_world.js` because the rate sweep was the only
 * caller. The Physics Piano and the Input Piano need the same three pieces —
 * beat fit, even divisors, bucket shares — and the cheapest way to get them is
 * to copy the function. That is `ru_08`: a signature has one producer, never two
 * copies. Two copies do not disagree on the day they are made; they disagree
 * three artifacts later, silently, and both are green.
 *
 * The arithmetic now lives in `js/debug/piano/pi_core.js` and every Piano is a
 * consumer. This gate is what stops the fourth Piano from re-inlining it.
 *
 * WHAT IT CHECKS
 * --------------
 *   1. pi_core exports the declared surface. A rename that silently drops an
 *      export leaves the consumers importing `undefined`, which is a free-name
 *      the AST gate cannot see across a module boundary.
 *   2. NO FILE OUTSIDE pi_core DECLARES A FUNCTION WITH THE SAME BODY SHAPE.
 *      Checked on the AST: any function declaration or arrow whose name matches
 *      a producer name, or whose body contains the beat-fit signature (a
 *      `1000 / h` beat with a `Math.round(p / beat)` multiple), outside the one
 *      file that is allowed to hold it.
 *   3. Every consumer reaches it by IMPORT, not by `window.` — a global door is
 *      a second producer with extra steps and it cannot be resolved statically.
 *
 * ru_06 — WHY IT IS NOT A GREP
 * ----------------------------
 * A text search for `_beatFit` finds the old name and nothing else. The copy
 * that matters is the one made under a NEW name — `fitBeat`, `_beat`, inline in
 * a method — and only a shape check finds that. The beat-fit signature below is
 * a structural fingerprint, not an identifier.
 *
 *   node scripts/check-piano-core.mjs
 *   node scripts/check-piano-core.mjs --mutate
 *
 * Exits 1 on any finding.
 */

import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'acorn';

const MUTATE = process.argv.includes('--mutate');

const CORE = 'js/debug/piano/pi_core.js';
const PRODUCERS = ['beatFit', 'evenRates', 'bucket', 'topShares'];
const PRODUCER_ALIASES = new Set([...PRODUCERS, '_beatFit', '_evenRates', 'fitBeat', 'beatfit']);

const walk = (d, o = []) => {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, e.name);
    if (e.isDirectory()) { if (e.name !== 'archive') walk(p, o); }
    else if (e.name.endsWith('.js')) o.push(p);
  }
  return o;
};

const ast = (src) => parse(src, { ecmaVersion: 'latest', sourceType: 'module', locations: true });

function each(node, fn) {
  if (!node || typeof node.type !== 'string') return;
  fn(node);
  for (const k of Object.keys(node)) {
    if (k === 'loc' || k === 'start' || k === 'end') continue;
    const v = node[k];
    if (Array.isArray(v)) { for (const c of v) if (c && typeof c.type === 'string') each(c, fn); }
    else if (v && typeof v.type === 'string') each(v, fn);
  }
}

// THE STRUCTURAL FINGERPRINT, AND THE TWO WAYS THE FIRST DRAFT WAS WRONG.
//
// Draft one asked for "a `1000 / x` somewhere AND a `Math.round(a / b)`
// somewhere". It reported four second producers on a clean repo, all false:
// `bo_paster.js` computes fps as `Math.round(1000 / v)`, `ai_prime` and
// `cmd_rates` are large functions containing unrelated arithmetic. Two separate
// faults, both worth naming because either alone makes a shape check useless.
//
//   TOO LOOSE. `1000 / v` is how every fps figure in the project is computed and
//   `Math.round(a / b)` is how every ratio is. Neither is evidence. The beat fit
//   is not two features in a file; it is one feature: A NAME BOUND TO `1000 / x`
//   AND THEN USED AS THE DIVISOR INSIDE `Math.round`. That link is the signature
//   and it is what is checked now.
//
//   IT DESCENDED THROUGH NESTED FUNCTIONS. An outer function inherited the shape
//   of everything declared inside it, so the biggest scope in a file always
//   matched. The walk below stops at a nested function boundary — a copy lives
//   in ONE body, and attributing it to every ancestor is how a gate reports four
//   findings for zero bugs.
//
// A gate that fires on a clean repo is worse than no gate. It also destroys its
// own mutation test: a mutation cannot be shown to have fired when the gate was
// already red before it ran.
function looksLikeBeatFit(fnNode) {
  const beats = new Set();
  let matched = false;

  const shallow = (node, isRoot) => {
    if (!node || typeof node.type !== 'string') return;
    if (!isRoot && (node.type === 'FunctionDeclaration' ||
                    node.type === 'FunctionExpression' ||
                    node.type === 'ArrowFunctionExpression')) return;

    // const beat = 1000 / h
    if (node.type === 'VariableDeclarator' && node.id?.type === 'Identifier' &&
        node.init?.type === 'BinaryExpression' && node.init.operator === '/' &&
        node.init.left?.type === 'Literal' && node.init.left.value === 1000) {
      beats.add(node.id.name);
    }

    // Math.round(p / beat)
    if (node.type === 'CallExpression' &&
        node.callee?.type === 'MemberExpression' &&
        node.callee.object?.name === 'Math' &&
        node.callee.property?.name === 'round') {
      const a = node.arguments?.[0];
      if (a?.type === 'BinaryExpression' && a.operator === '/' &&
          a.right?.type === 'Identifier' && beats.has(a.right.name)) matched = true;
    }

    for (const k of Object.keys(node)) {
      if (k === 'loc' || k === 'start' || k === 'end') continue;
      const v = node[k];
      if (Array.isArray(v)) { for (const c of v) if (c && typeof c.type === 'string') shallow(c, false); }
      else if (v && typeof v.type === 'string') shallow(v, false);
    }
  };

  shallow(fnNode, true);
  return matched;
}

function audit(read, files) {
  const findings = [];

  // 1 — the core still exports what it promises
  let coreSrc;
  try { coreSrc = read(CORE); }
  catch (e) { return { findings: [`MISSING  ${CORE} — ${e.message}`], scanned: 0 }; }

  const exported = new Set();
  try {
    each(ast(coreSrc), (n) => {
      if (n.type === 'ExportNamedDeclaration' && n.declaration) {
        if (n.declaration.type === 'FunctionDeclaration') exported.add(n.declaration.id.name);
        if (n.declaration.type === 'VariableDeclaration')
          for (const d of n.declaration.declarations) if (d.id?.name) exported.add(d.id.name);
      }
    });
  } catch (e) { return { findings: [`PARSE FAIL  ${CORE} — ${e.message}`], scanned: 0 }; }

  for (const p of PRODUCERS)
    if (!exported.has(p)) findings.push(`UNEXPORTED  ${CORE} no longer exports ${p}()`);

  // 2 & 3 — no second producer, no global door
  let scanned = 0;
  for (const f of files) {
    if (f === CORE) continue;
    let src;
    try { src = read(f); } catch { continue; }
    scanned++;

    let tree;
    try { tree = ast(src); } catch { continue; }

    each(tree, (n) => {
      const isFn = n.type === 'FunctionDeclaration' ||
                   n.type === 'FunctionExpression' ||
                   n.type === 'ArrowFunctionExpression';
      if (!isFn) return;

      const name = n.id?.name || null;
      if (name && PRODUCER_ALIASES.has(name))
        findings.push(`SECOND PRODUCER  ${f}:${n.loc.start.line} declares ${name}() — ${CORE} owns it (ru_08)`);
      else if (looksLikeBeatFit(n))
        findings.push(`SECOND PRODUCER  ${f}:${n.loc.start.line} has the beat-fit shape under another name (ru_08)`);
    });

    each(tree, (n) => {
      if (n.type === 'MemberExpression' &&
          n.object?.type === 'Identifier' && n.object.name === 'window' &&
          n.property?.type === 'Identifier' && /^_?(PianoCore|pi_core)$/.test(n.property.name))
        findings.push(`GLOBAL DOOR  ${f}:${n.loc.start.line} reaches pi_core through window — import it (ru_08)`);
    });
  }

  return { findings, scanned };
}

const MUTATIONS = [
  {
    name: 'beat fit copied back into ai_world under a new name',
    file: 'js/debug/ai/ai_world.js',
    inject: `
function fitTheBeat(periods) {
  const CAND = [60, 90, 120];
  return CAND.map((h) => {
    const beat = 1000 / h;
    let err = 0;
    for (const p of periods) err += Math.abs(p - Math.round(p / beat) * beat);
    return { hz: h, mean: err / periods.length };
  });
}
`,
  },
  {
    name: 'an export quietly dropped from pi_core',
    file: 'js/debug/piano/pi_core.js',
    rename: ['export function evenRates(', 'function evenRates('],
  },
];

function runMutations(files) {
  console.log('\n  MUTATIONS — each must turn this gate red\n');
  let allFired = true;

  for (const m of MUTATIONS) {
    const original = readFileSync(m.file, 'utf8');
    let mutated;
    if (m.inject) mutated = original + m.inject;
    else {
      if (!original.includes(m.rename[0])) {
        console.log(`  ??  ${m.name}\n      anchor not found — the mutation is stale`);
        allFired = false; continue;
      }
      mutated = original.replace(m.rename[0], m.rename[1]);
    }
    const read = (f) => (f === m.file ? mutated : readFileSync(f, 'utf8'));
    const { findings } = audit(read, files);
    const fired = findings.length > 0;
    console.log(`  ${fired ? 'FIRES ' : 'SILENT'}  ${m.name}`);
    if (fired) for (const f of findings) console.log(`          ${f}`);
    if (!fired) allFired = false;
  }
  console.log('');
  return allFired;
}

const files = walk('js');
const { findings, scanned } = audit((f) => readFileSync(f, 'utf8'), files);

console.log('');
for (const f of findings) console.log(`  ${f}`);
console.log(`  ${PRODUCERS.length} producer(s) declared \u00b7 ${scanned} file(s) scanned \u00b7 ${findings.length} finding(s)\n`);

let mutOk = true;
if (MUTATE) mutOk = runMutations(files);

if (findings.length) {
  console.log('  Two copies of a signature agree on the day they are made and');
  console.log('  disagree three artifacts later, silently, both green. ru_08.\n');
  process.exit(1);
}
if (!mutOk) {
  console.log('  A mutation did not fire. ru_06 — the check shares the blind spot.\n');
  process.exit(1);
}
