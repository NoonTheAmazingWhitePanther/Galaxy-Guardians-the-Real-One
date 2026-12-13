/**
 * scripts/check-piano-clocks.mjs
 * THE THREE CLOCKS MUST BE UNCONDITIONAL.
 *
 * WHY THIS EXISTS
 * ---------------
 * `ru_01` — the instrument must not change the experiment — was written because
 * the sun gravity map was built ONLY when `_probe` was enabled. Every gravity
 * figure ever recorded therefore described a configuration that existed only
 * while it was being measured. The rule caught it. Nothing has ever enforced it.
 *
 * There are now three clocks feeding three Pianos:
 *
 *     VsyncProbe.drew(t)          mn_loop.js       draw branch
 *     PhysicsPiano.frame(t,...)   mn_loop.js       frame scope
 *     InputPiano.delivered(t)     ii_module.js     pointermove, first statement
 *
 * Each is one compare and a few stores, placed where it sees EVERY event of its
 * kind. Wrapping any of them in `if (PROBE_ON)` or `if (MsProbe.enabled)` costs
 * nothing at review — it reads like a tidy-up, it parses, it passes every other
 * gate in this repo — and it silently converts the instrument into a thing that
 * only measures the runs where it was switched on. That is W.3 and ru_01 in one
 * move, and it is exactly the edit a future session makes while chasing a cost.
 *
 * WHAT IT CHECKS
 * --------------
 * For each clock: find the call in the AST, walk its ANCESTOR CHAIN back to the
 * function body, and fail if any ancestor is a conditional construct —
 * IfStatement, ConditionalExpression, LogicalExpression (`x && clock()`),
 * SwitchCase, or a TryStatement's handler block.
 *
 * A loop ancestor is ALLOWED and is not an oversight: the draw branch runs at
 * most once per callback and the pointer handler is not a loop, but a clock that
 * legitimately lives inside a drain would be inside a `while`. Looping does not
 * make a call conditional on an instrument being enabled, which is the fault
 * being guarded.
 *
 * The draw branch is the one deliberate exception and it is named, not inferred:
 * `VsyncProbe.drew(t)` sits inside `if (_drawNow && ...)` BY DESIGN — a draw
 * clock that ticked on frames with no draw would measure the callback clock,
 * which is the exact W.15 bug it was written to fix. It is checked for presence
 * and for not being nested any DEEPER than that one branch.
 *
 * ru_06 — THE CHECK MUST NOT SHARE THE BUG IT CHECKS
 * --------------------------------------------------
 * This reads the AST, never the source text. A text scan for `if` near the call
 * would be defeated by a ternary, by `&&`, by a newline, and by a comment
 * containing the word. It would also share the blind spot of W.12: text parses
 * are why `const dr = L.draws;` shipped a boot break past nine sign-offs.
 *
 * Every claim below has a mutation that makes it fail. Run with --mutate to
 * execute them against copies in a temp dir; the repo is never written to.
 *
 *   node scripts/check-piano-clocks.mjs
 *   node scripts/check-piano-clocks.mjs --mutate
 *
 * Exits 1 on any finding.
 */

import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parse } from 'acorn';

const MUTATE = process.argv.includes('--mutate');

// THE CONTRACT, DECLARED NOT INFERRED. A clock added later that is not named
// here is not checked, and that is a visible omission rather than a silent one.
const CLOCKS = [
  {
    file: 'js/main/mn_loop.js',
    callee: ['VsyncProbe', 'drew'],
    allowBranch: true,
    why: 'the draw clock ticks only when a draw happens — that IS the measurement (W.15)',
  },
  {
    file: 'js/main/mn_loop.js',
    callee: ['PhysicsPiano', 'frame'],
    allowBranch: false,
    why: 'a paused or gated frame must record a zero, or the sim rate is read only from frames that stepped (W.3)',
  },
  {
    file: 'js/input/input/ii_module.js',
    callee: ['InputPiano', 'delivered'],
    allowBranch: false,
    why: 'the pointermove handler returns early on InputGov, on the bulb and on the priority chain',
  },
  {
    file: 'js/rendering/re_renderer.js',
    callee: ['TexturePiano', 'drew'],
    allowBranch: false,
    why: 'both tween exits are silent — a null interp and an alpha of zero both draw a correct, unslid picture',
  },
];

const COND = new Set([
  'IfStatement',
  'ConditionalExpression',
  'LogicalExpression',
  'SwitchCase',
  'SwitchStatement',
]);

// Finds every call to `Obj.method(...)` and returns each with its ancestor chain.
function findCalls(src, objName, methodName) {
  const ast = parse(src, { ecmaVersion: 'latest', sourceType: 'module', locations: true });
  const hits = [];
  const stack = [];

  const visit = (node, parent) => {
    if (!node || typeof node.type !== 'string') return;
    stack.push(node);

    if (
      node.type === 'CallExpression' &&
      node.callee?.type === 'MemberExpression' &&
      node.callee.object?.type === 'Identifier' &&
      node.callee.object.name === objName &&
      node.callee.property?.type === 'Identifier' &&
      node.callee.property.name === methodName
    ) {
      hits.push({ line: node.loc.start.line, chain: stack.slice(0, -1).reverse() });
    }

    for (const k of Object.keys(node)) {
      if (k === 'loc' || k === 'start' || k === 'end') continue;
      const v = node[k];
      if (Array.isArray(v)) { for (const c of v) if (c && typeof c.type === 'string') visit(c, node); }
      else if (v && typeof v.type === 'string') visit(v, node);
    }
    stack.pop();
  };

  visit(ast, null);
  return hits;
}

// How many conditional ancestors sit between this call and its enclosing
// function body. Zero means unconditional.
function branchDepth(chain) {
  let d = 0;
  const names = [];
  for (const a of chain) {
    if (a.type === 'FunctionDeclaration' || a.type === 'FunctionExpression' ||
        a.type === 'ArrowFunctionExpression' || a.type === 'Program') break;
    if (COND.has(a.type)) { d++; names.push(a.type); }
    if (a.type === 'CatchClause') { d++; names.push('CatchClause'); }
  }
  return { depth: d, names };
}

function audit(read) {
  const findings = [];
  let checked = 0;

  for (const c of CLOCKS) {
    let src;
    try { src = read(c.file); }
    catch (e) { findings.push(`MISSING  ${c.file} — ${e.message}`); continue; }

    let hits;
    try { hits = findCalls(src, c.callee[0], c.callee[1]); }
    catch (e) { findings.push(`PARSE FAIL  ${c.file} — ${e.message}`); continue; }

    const name = `${c.callee[0]}.${c.callee[1]}()`;

    if (!hits.length) {
      findings.push(`ABSENT   ${name} is not called in ${c.file}\n         ${c.why}`);
      continue;
    }

    for (const h of hits) {
      checked++;
      const { depth, names } = branchDepth(h.chain);
      const allowed = c.allowBranch ? 1 : 0;
      if (depth > allowed) {
        findings.push(
          `GUARDED  ${name} at ${c.file}:${h.line} sits inside ${depth} conditional(s): ${names.join(' > ')}\n` +
          `         allowed ${allowed}. ${c.why}`
        );
      }
    }
  }

  return { findings, checked };
}

// ── MUTATIONS ────────────────────────────────────────────────────────────────
// A CHECK THAT CANNOT FAIL PROVES NOTHING. Each mutation is the realistic edit,
// not a strawman: an `if` guard, a `&&` short-circuit, a ternary, and a deletion.
const MUTATIONS = [
  {
    name: 'if-guard on the physics clock',
    file: 'js/main/mn_loop.js',
    from: '  PhysicsPiano.frame(t, stepsThisFrame, liveTicksThisFrame, cacheHitsThisFrame);',
    to:   '  if (MsProbe.enabled) PhysicsPiano.frame(t, stepsThisFrame, liveTicksThisFrame, cacheHitsThisFrame);',
  },
  {
    name: 'short-circuit on the physics clock',
    file: 'js/main/mn_loop.js',
    from: '  PhysicsPiano.frame(t, stepsThisFrame, liveTicksThisFrame, cacheHitsThisFrame);',
    to:   '  MsProbe.enabled && PhysicsPiano.frame(t, stepsThisFrame, liveTicksThisFrame, cacheHitsThisFrame);',
  },
  {
    name: 'ternary on the input clock',
    file: 'js/input/input/ii_module.js',
    from: '        InputPiano.delivered(e.timeStamp);',
    to:   '        InputGov.frameSkip ? InputPiano.delivered(e.timeStamp) : void 0;',
  },
  {
    name: 'input clock deleted outright',
    file: 'js/input/input/ii_module.js',
    from: '        InputPiano.delivered(e.timeStamp);',
    to:   '',
  },
  {
    name: 'texture clock guarded by the probe it should not depend on',
    file: 'js/rendering/re_renderer.js',
    from: '  TexturePiano.drew(alpha,',
    to:   '  if (MsProbe.enabled) TexturePiano.drew(alpha,',
  },
  // THE EXCEPTION MUST HAVE A FLOOR. `drew()` is allowed ONE conditional
  // ancestor because the draw branch is the measurement. An allowance that is
  // never tested is a hole with a comment on it — this nests it one deeper and
  // the gate must still fire. Without this mutation the whole `allowBranch`
  // path is unproven, which is ru_06 pointed at my own exception.
  {
    name: 'draw clock nested one deeper than its allowance',
    file: 'js/main/mn_loop.js',
    from: '    VsyncProbe.drew(t);',
    to:   '    if (MsProbe.enabled) VsyncProbe.drew(t);',
  },
];

function runMutations() {
  const dir = mkdtempSync(join(tmpdir(), 'piano-clocks-'));
  let allFired = true;
  console.log('\n  MUTATIONS — each must turn this gate red\n');

  for (const m of MUTATIONS) {
    const original = readFileSync(m.file, 'utf8');
    if (!original.includes(m.from)) {
      console.log(`  ??  ${m.name}\n      anchor not found in ${m.file} — the mutation itself is stale`);
      allFired = false;
      continue;
    }
    const mutated = original.replace(m.from, m.to);
    const patched = join(dir, m.file.replace(/[\/]/g, '_'));
    writeFileSync(patched, mutated);

    const read = (f) => (f === m.file ? mutated : readFileSync(f, 'utf8'));
    const { findings } = audit(read);
    const fired = findings.length > 0;
    console.log(`  ${fired ? 'FIRES ' : 'SILENT'}  ${m.name}`);
    if (fired) for (const f of findings) console.log(`          ${f.split('\n')[0]}`);
    if (!fired) allFired = false;
  }

  rmSync(dir, { recursive: true, force: true });
  console.log('');
  return allFired;
}

// ── RUN ──────────────────────────────────────────────────────────────────────
const { findings, checked } = audit((f) => readFileSync(f, 'utf8'));

console.log('');
for (const f of findings) console.log(`  ${f}`);
console.log(`  ${CLOCKS.length} clock(s) declared \u00b7 ${checked} call site(s) found \u00b7 ${findings.length} finding(s)\n`);

let mutOk = true;
if (MUTATE) mutOk = runMutations();

if (findings.length) {
  console.log('  A clock behind a flag measures only the runs where the flag was on.');
  console.log('  That is ru_01, and the sun gravity map is what it cost last time.\n');
  process.exit(1);
}
if (!mutOk) {
  console.log('  A mutation did not fire. The gate is green on a repo it cannot fail on,');
  console.log('  which is ru_06 — the check sharing the blind spot of the bug.\n');
  process.exit(1);
}
