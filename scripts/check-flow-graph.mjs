#!/usr/bin/env node
// check-flow-graph.mjs — THE ARROWS MUST BE THE FRAME.
//
// ru_06: the check must not share the bug. This gate does NOT import fl_model
// and ask it whether it is correct — a model asked about itself agrees with
// itself. It reads mn_loop.js AS TEXT, in source order, and reads ORDER and THE
// ANCHOR as text, and compares three independent documents that were written by
// three different hands at three different times.
//
// WHAT IT IS FOR, IN ONE SENTENCE: a flow graph that has drifted from the loop
// draws a route the frame does not take, and a wrong picture that looks like a
// measurement is worse than no picture at all.
//
//   node scripts/check-flow-graph.mjs
//   node scripts/check-flow-graph.mjs --mutate

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const R = (p) => readFileSync(join(ROOT, p), 'utf8');

const P_LOOP  = 'js/main/mn_loop.js';
const P_STEP  = 'js/main/mn_step.js';
const P_MODEL = 'js/debug/flow/fl_model.js';
const P_MAPS  = 'js/core/ms-probe/ms_maps.js';
const P_PORT  = 'js/debug/flow/fl_port.js';
const P_CTX   = 'js/ui/maps/ma_page-contexts.js';
const P_LAY   = 'js/ui/maps/gui-editor/ge_layout.js';
const P_TICK  = 'js/ui/maps/gui-materializer/gm_tick.js';

// ── readers ────────────────────────────────────────────────────────────────
// Each of these reads ONE document and knows nothing about the others.

// The loop's probed steps, in the order the file writes them.
//
// MY FIRST READER WAS BLIND AND THE FIRST RUN CAUGHT IT. It recognised only
// `Gate.pass(...)` on the same line, so it read `if (InAims.enabled) MsProbe.call(
// 'render.aims', ...)` as UNCONDITIONAL and reported ORDER as wrong when ORDER
// was right. Three steps. A gate that can only see one spelling of a condition
// is a gate that certifies the other spellings, and this is the ru_06 shape
// exactly: the check sharing the blind spot with the thing checked.
//
// CONDITIONAL now means any of the three forms the loop actually uses:
//   Gate.pass(x) && MsProbe.call(...)      — the governor's gate
//   if (cond) MsProbe.call(...)            — same line
//   if (cond) {\n  MsProbe.call(...)        — an enclosing block opened above
//
// AND IT FOLLOWS physicsTick() INTO mn_step.js. Three probed steps live there
// and run inside the loop's frame. A graph that reads only mn_loop.js draws a
// frame with no physics in it.
function loopSteps(loopSrc, stepSrc) {
  const lines = loopSrc.split('\n');
  const out = [];
  let openIf = 0;   // depth of `if (...) {` blocks currently open
  const depth = (t) => (t.split('{').length - 1) - (t.split('}').length - 1);

  for (const raw of lines) {
    const line = raw.trim();

    // Splice mn_step.js in where the loop calls it, once — the catch-up run
    // repeats but the SEQUENCE of the three probes inside it does not change.
    if (/physicsTick\(/.test(line) && !out.some(s => s.label === 'physics.snapshot')) {
      for (const m of stepSrc.matchAll(/MsProbe\.call\(\s*'([^']+)'/g)) {
        out.push({ label: m[1], gated: /noonTitan/.test(m[1]), multi: true, from: 'mn_step.js' });
      }
    }

    const call = line.match(/MsProbe\.call\(\s*'([^']+)'/);
    if (call) {
      const before = line.slice(0, line.indexOf('MsProbe.call'));
      const inline = /Gate\.pass\(|^\s*if\s*\(/.test(before);
      out.push({ label: call[1], gated: inline || openIf > 0, multi: false, from: 'mn_loop.js' });
    }

    // Track only blocks opened by an `if`; every other brace is irrelevant here.
    if (/^\s*(\}\s*else\s*)?if\s*\(.*\)\s*\{\s*$/.test(line)) openIf++;
    else if (openIf > 0) openIf += Math.min(0, depth(line));
    if (openIf < 0) openIf = 0;
  }
  return out;
}

// ORDER, as text. Not imported: importing it would mean the gate and the model
// share one reading of one file, and a typo in the model would be invisible.
function modelOrder(src) {
  const block = src.split('export const ORDER = [')[1]?.split('\n];')[0] ?? '';
  const out = [];
  const re = /\{\s*label:\s*'([^']+)'\s*,\s*gated:\s*(true|false)\s*(?:,\s*multi:\s*(true|false)\s*)?\}/g;
  let m;
  while ((m = re.exec(block))) out.push({ label: m[1], gated: m[2] === 'true', multi: m[3] === 'true' });
  return out;
}

function anchorKeys(src) {
  const block = src.split('ANCHOR: {')[1]?.split('\n  },')[0] ?? '';
  return new Set([...block.matchAll(/'([^']+)'\s*:/g)].map(m => m[1]));
}

// ── claims ─────────────────────────────────────────────────────────────────
const ok = [], bad = [];
const claim = (c, msg) => (c ? ok : bad).push(msg);

function run(files) {
  ok.length = 0; bad.length = 0;

  const loop  = loopSteps(files[P_LOOP], files[P_STEP]);
  const order = modelOrder(files[P_MODEL]);
  const anch  = anchorKeys(files[P_MAPS]);

  claim(loop.length > 0,  `mn_loop.js yields probed steps (${loop.length})`);
  claim(order.length > 0, `ORDER yields steps (${order.length})`);

  // 1 · SAME STEPS. A step in the loop that ORDER omits is a box the graph will
  // never draw — an invisible cost, which is the exact thing the page is for.
  const L = new Set(loop.map(s => s.label));
  const O = new Set(order.map(s => s.label));
  const missing = [...L].filter(x => !O.has(x));
  const extra   = [...O].filter(x => !L.has(x));
  claim(!missing.length, `every probed step in the loop is in ORDER${missing.length ? ` — MISSING: ${missing.join(', ')}` : ''}`);
  claim(!extra.length,   `ORDER invents no step the loop does not take${extra.length ? ` — EXTRA: ${extra.join(', ')}` : ''}`);

  // 2 · SAME SEQUENCE. Same set, wrong order, is a graph that draws the frame
  // doing things in an order it does not do them in — and a bottleneck hunt
  // reads sequence as causation.
  const seqL = loop.map(s => s.label).filter(x => O.has(x));
  const seqO = order.map(s => s.label).filter(x => L.has(x));
  const firstDiff = seqL.findIndex((x, i) => x !== seqO[i]);
  claim(firstDiff < 0, `ORDER is the loop's source order${firstDiff >= 0 ? ` — diverges at #${firstDiff + 1}: loop has ${seqL[firstDiff]}, ORDER has ${seqO[firstDiff]}` : ''}`);

  // 3 · SAME GATING. This is the claim with teeth. A gated step that did not run
  // has NO SAMPLE; drawn as an ungated box it reads 0.00 ms, and the user is
  // told a step is FREE when the truth is it was SKIPPED. Free and absent are
  // the two facts a bottleneck hunt must never confuse.
  const gL = new Map(loop.map(s => [s.label, s.gated]));
  const wrongGate = order.filter(s => gL.has(s.label) && gL.get(s.label) !== s.gated)
                         .map(s => `${s.label} (ORDER says ${s.gated ? 'gated' : 'ungated'}, loop says ${gL.get(s.label) ? 'gated' : 'ungated'})`);
  claim(!wrongGate.length, `every step's gated flag matches the loop${wrongGate.length ? ` — ${wrongGate.join('; ')}` : ''}`);

  // 4 · EVERY BOX HAS AN ADDRESS. A box with no ANCHOR row draws with no file
  // and no function — a rectangle with a number in it and nowhere to go look.
  const noAddr = order.map(s => s.label).filter(l => !anch.has(l));
  claim(!noAddr.length, `every ORDER step has an ANCHOR row${noAddr.length ? ` — add to MsProbe.ANCHOR: ${noAddr.join(', ')}` : ''}`);

  // 5 · THE GRAPH IS IN THE GRAPH. ru_01. An instrument whose own cost is
  // invisible is the fault that has caught this project four times.
  claim(files[P_LOOP].includes("MsProbe.call('debug.flowGraph'"),
    'the flow graph is probed by the loop it draws — debug.flowGraph');
  claim(O.has('debug.flowGraph'),
    'debug.flowGraph is a box in the graph it paints — the instrument states its own price');

  // 6 · ru_01, THE THROTTLE. A per-frame repaint next to the draw would have
  // been the fifth instance.
  claim(/FLOW_HZ\s*=\s*[1-9]\d?\s*;/.test(files[P_PORT]) && !/FLOW_HZ\s*=\s*(0|[6-9]\d|\d{3})/.test(files[P_PORT]),
    'FlowPort declares a repaint rate well under frame rate (FLOW_HZ)');
  claim(files[P_PORT].includes('if (!_hosts.size)'),
    'FlowPort takes NO reading when nothing hosts it — closed page, no instrument');

  // 7 · ru_08. The budget has one producer and it is ResolutionGov.
  claim(!/1000\s*\/\s*(hz|fps|Hz)/.test(files[P_PORT]) && !/1000\s*\/\s*(hz|fps|Hz)/.test(files[P_MODEL]),
    'neither fl_model nor fl_port computes a second budget — ResolutionGov.budgetMs is the one producer');

  // 8 · ru_11. A new context mints a new id and renames nothing.
  claim(files[P_CTX].includes("id: 'flow'") && files[P_CTX].includes("id: 'ctx-flow'"),
    'the Flow context exists and its Default is a NEW id, not a rename');
  claim(files[P_LAY].includes("flow:graph") && files[P_LAY].includes("flow:verdict"),
    'the Flow Default opens with the graph placed — not an empty page');
  claim(files[P_TICK].includes("startsWith('flow:')"),
    'the materializer dispatches flow: sections');

  // 9 · ABSENT IS NOT ZERO. The single most misleading thing this page could do.
  claim(files[P_MODEL].includes('absent:') && files[P_MODEL].includes('silent:'),
    'the model distinguishes ABSENT (gate closed) from SILENT (ungated, no sample)');
  // COUNTED, NOT MERELY PRESENT. The first version of this claim asked only
  // whether `b.absent ?` appeared anywhere in the painter. It appears three
  // times — stroke, fill and label — so deleting the FILL branch left the other
  // two to certify the gate green. A claim that any one of three sites can
  // satisfy is a claim about none of them.
  const absentBranches = (files[P_PORT].match(/b\.absent\s*\?/g) || []).length;
  claim(absentBranches >= 3,
    `the painter branches on absent in stroke, fill AND label (${absentBranches}/3) — a skipped step is never a cheap box`);

  // 10 · PHYSICS IS IN THE GRAPH. It is called from the loop and probed in
  // mn_step.js, and a soft-body engine's frame graph without physics in it is
  // a graph of the wrong program.
  claim(O.has('physics.tick'), 'physics.tick is a box — the catch-up run is in the graph, not outside it');

  // 11 · PER-FRAME, NOT PER-CALL. MsProbe.avg is per call and physics.tick runs
  // several times a frame. Summing avg would draw physics small while it was the
  // largest cost on the device — confidently, plausibly wrong.
  claim(files[P_MODEL].includes('REF_STEP') && /st\.calls\s*\/\s*frames/.test(files[P_MODEL]),
    'the model divides by a frame counter — cost is per frame, not per call');
  claim(loop.filter(s2 => s2.multi).every(s2 => order.find(o => o.label === s2.label)?.multi),
    'every step that runs more than once a frame is flagged multi in ORDER');

  // 12 · The verdict refuses to name a stall in a frame that fits.
  claim(/over\s*>\s*0\s*&&/.test(files[P_MODEL]),
    'no stall is named while the frame fits — the biggest box in a frame that finished on time is not a bottleneck');
}

// ── mutations ──────────────────────────────────────────────────────────────
// ru_05: a mutation set that all fires on the first try has not been tested.
// Two of six were silent in the previous session's gate and both were the
// gate's fault. These are named, realistic, and each one is a mistake a person
// would actually make.
const MUTATIONS = [
  // WRITTEN TWICE. The first version matched the whole declaration including
  // `gated: false`, so when ORDER's flags were corrected the mutation stopped
  // matching anything and went SILENT — a mutation that changes nothing proves
  // nothing, and it reported itself as a passing gate. Same class as the inert
  // mutation in the previous session. Match the LABEL, which is the thing the
  // mutation is actually about.
  ['drop a step from ORDER',
    f => ({ ...f, [P_MODEL]: f[P_MODEL].replace(/\n\s*\{ label: 'render\.charge',[^}]*\},/, '') })],
  ['reorder two ORDER steps (swap anim.tick and queops.post)',
    f => ({ ...f, [P_MODEL]: f[P_MODEL]
      .replace("{ label: 'anim.tick',              gated: false },\n  { label: 'queops.post',            gated: false },",
               "{ label: 'queops.post',            gated: false },\n  { label: 'anim.tick',              gated: false },") })],
  ['call a gated step ungated in ORDER (debug.panels)',
    f => ({ ...f, [P_MODEL]: f[P_MODEL].replace("{ label: 'debug.panels',           gated: true  }", "{ label: 'debug.panels',           gated: false }") })],
  ['invent a step ORDER has and the loop does not',
    f => ({ ...f, [P_MODEL]: f[P_MODEL].replace("export const ORDER = [", "export const ORDER = [\n  { label: 'render.ghostView',       gated: false },") })],
  ['remove the new step from THE ANCHOR',
    f => ({ ...f, [P_MAPS]: f[P_MAPS].replace(/\s*'debug\.flowGraph': '[^']*',/, '') })],
  ['stop probing the graph — the instrument goes invisible to itself',
    f => ({ ...f, [P_LOOP]: f[P_LOOP].replace("MsProbe.call('debug.flowGraph', () => renderFlowPort(t));", "renderFlowPort(t);") })],
  ['repaint the graph at frame rate',
    f => ({ ...f, [P_PORT]: f[P_PORT].replace(/FLOW_HZ = \d+;/, 'FLOW_HZ = 120;') })],
  ['keep measuring while the page is closed',
    f => ({ ...f, [P_PORT]: f[P_PORT].replace('if (!_hosts.size) { _snap = null; return false; }', '') })],
  ['compute a second budget inside the port (ru_08)',
    f => ({ ...f, [P_PORT]: f[P_PORT].replace('const _interval = () =>', 'const _budget = (hz) => 1000 / hz;\nconst _interval = () =>') })],
  ['draw an absent box the same as a present one',
    f => ({ ...f, [P_PORT]: f[P_PORT].replace(/g\.fillStyle = b\.absent \?/, 'g.fillStyle = false ?') })],
  ['name a stall even when the frame fits',
    f => ({ ...f, [P_MODEL]: f[P_MODEL].replace('const stalling = over > 0 && !!worst;', 'const stalling = !!worst;') })],
  ['sum per-call instead of per-frame (physics drawn small)',
    f => ({ ...f, [P_MODEL]: f[P_MODEL].replace('const rate = has && frames > 0 ? st.calls / frames : 1;', 'const rate = 1;') })],
  ['drop physics.tick from ORDER — a frame graph with no physics in it',
    f => ({ ...f, [P_MODEL]: f[P_MODEL].replace(/\{ label: 'physics\.tick',\s*gated: false, multi: true \},\n/, '') })],
  ['call render.aims unconditional (the blind spot that caught the gate itself)',
    f => ({ ...f, [P_MODEL]: f[P_MODEL].replace("{ label: 'render.aims',            gated: true  }", "{ label: 'render.aims',            gated: false }") })],
  ['rename the Flow Default id (ru_11 — orphans a saved layout)',
    f => ({ ...f, [P_CTX]: f[P_CTX].replace("id: 'ctx-flow'", "id: 'flow-default'") })],
];

// ── main ───────────────────────────────────────────────────────────────────
const BASE = Object.fromEntries([P_LOOP, P_STEP, P_MODEL, P_MAPS, P_PORT, P_CTX, P_LAY, P_TICK].map(p => [p, R(p)]));
const MUTATE = process.argv.includes('--mutate');

run(BASE);
for (const m of ok)  console.log('  PASS  ' + m);
for (const m of bad) console.log('  FAIL  ' + m);
console.log(`\n${ok.length} PASS · ${bad.length} FAIL`);

let silent = 0;
if (MUTATE) {
  console.log('\nMUTATIONS — each must make the gate fail. A silent one is the GATE\'s fault.\n');
  for (const [name, fn] of MUTATIONS) {
    run(fn(BASE));
    const fired = bad.length > 0;
    if (!fired) silent++;
    console.log(`  ${fired ? 'FIRED ' : 'SILENT'}  ${name}${fired ? ` (${bad.length})` : ''}`);
  }
  console.log(`\n${MUTATIONS.length - silent}/${MUTATIONS.length} mutations fire.`);
  run(BASE);
}

process.exit(bad.length || silent ? 1 : 0);
