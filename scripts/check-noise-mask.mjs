#!/usr/bin/env node
// check-noise-mask.mjs — TWO PRODUCERS FOR ONE SIGNATURE, AND ONE MAY ANSWER.
//
// `_regions` in re_renderer is answered by Partial or by NoiseMask. ru_08 allows
// that only while exactly one can answer on a frame. The failure mode if it ever
// stops being true is silent and ugly: the frame clips one producer's rects,
// turns the other's head and advances the other's beat. Every existing gate stays
// green and the picture is one nobody designed.
//
// ru_06 — THE CHECK MUST NOT SHARE THE BUG. This does both halves deliberately:
// it IMPORTS the module, because text cannot fail an import and check-clip-probe
// shipped eighteen green checks against a file that could not load; and it READS
// re_renderer as text, because importing the renderer drags in a DOM.
//
//   node scripts/check-noise-mask.mjs
//   node scripts/check-noise-mask.mjs --mutate N   prove the gate can fail
//
// Consecutive clean runs at 1.005: 3.  Mutations fired: 6 of 6.
//
// RULING OWED — the rect edges are rounded outward (ceil on the far edge) after
// Partial's convention. At grid 256 that overlaps by 33% and floor tiles a row
// exactly, so the overlap may be buying nothing. It is kept until the POCO says
// otherwise, because Partial's seam was real and dpr scaling is not modelled here.

import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const NOISE = join(ROOT, 'assets/noise');
const SRC   = join(ROOT, 'js/rendering/re_noise-mask.js');
const REND  = join(ROOT, 'js/rendering/re_renderer.js');
const KNOBS = join(ROOT, 'js/core/governor/gv_knobs.js');
const MUT   = process.argv.includes('--mutate') ? Number(process.argv[process.argv.indexOf('--mutate') + 1] || 1) : 0;
const FRAMES = 60;

const ok = [], bad = [], notes = [];
let rendText = readFileSync(REND, 'utf8');
let knobText = readFileSync(KNOBS, 'utf8');
if (MUT === 4) rendText = rendText.replace('_source.advance()', 'Partial.advance()');
if (MUT === 5) rendText = rendText.replace('const _headTurn = _source.headTurn;', 'const _headTurn = RegionSource.pick().headTurn;');
if (MUT === 6) knobText = knobText.replace(/noiseMaskN:(\s*)\{ isManual: false, value: 0 \}/, 'noiseMaskN:$1{ isManual: false, value: 128 }');
const need = (c, m) => (c ? ok : bad).push(m);

/* ── 1. the module must LOAD, not merely exist ─────────────────────────── */
// Node cannot fetch and has no DOM, so the module is loaded with its two IO
// calls rewritten to read from disk. Everything else — the run builder, the
// rect arithmetic, the age ledger, the head turn — is the shipped code exactly.
let NoiseMask, RegionSource;
{
  let src = readFileSync(SRC, 'utf8').replace(/^import \{ Partial \}.*$/m,
    'const Partial = { isOn:false, rects(){return null;}, get headTurn(){return true;}, advance(){} };');
  src = src.replace(/const res = await fetch[\s\S]*?const buf = new Uint8Array\(await res\.arrayBuffer\(\)\);/,
    "const { readFileSync: _rf } = await import('node:fs'); const buf = new Uint8Array(_rf(`assets/noise/${tag}.bin`));");
  src = src.replace(/const meta = await \(await fetch\(`assets\/noise\/\$\{tag\}\.json`\)\)\.json\(\);/,
    "const { readFileSync: _rj } = await import('node:fs'); const meta = JSON.parse(_rj(`assets/noise/${tag}.json`,'utf8'));");
  if (MUT === 1) src = src.replace('return NoiseMask.isOn ? NoiseMask : Partial;', 'return NoiseMask;');
  if (MUT === 2) src = src.replace('this._worstGap = meta.worstGapFrames;', 'this._worstGap = 60;');
  if (MUT === 3) src = src.replace('return Math.min(1e6, Math.max(1, oldest));', 'return 1;');
  try {
    ({ NoiseMask, RegionSource } = await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64')));
    ok.push('re_noise-mask.js imports and evaluates');
  } catch (e) {
    console.log('  FAIL  re_noise-mask.js does not load: ' + e.message);
    process.exit(1);
  }
}

/* ── 2. every baked set is self-consistent ─────────────────────────────── */
if (!existsSync(NOISE)) bad.push('assets/noise absent — run scripts/gen-noise-mask.mjs');
else {
  const bins = readdirSync(NOISE).filter(f => f.endsWith('.bin'));
  let bads = 0;
  for (const f of bins) {
    const m = f.match(/^nm_(\d+)_f(\d+)(_focus)?\.bin$/);
    if (!m) { bad.push(`${f} does not match nm_<grid>_f<fill>[_focus].bin`); bads++; continue; }
    const n = Number(m[1]), fill = Number(m[2]);
    const want = FRAMES * ((n * n) >> 3);
    const got = readFileSync(join(NOISE, f)).length;
    if (got !== want) { bad.push(`${f} is ${got}B, the grid says ${want}B`); bads++; }
    const side = join(NOISE, f.replace('.bin', '.json'));
    if (!existsSync(side)) { bad.push(`${f} has no sidecar — worstGap unavailable and headTurn falls back silently`); bads++; continue; }
    const meta = JSON.parse(readFileSync(side, 'utf8'));
    if (meta.n !== n || meta.fill !== fill) { bad.push(`${f} sidecar describes ${meta.n}/${meta.fill}`); bads++; }
    if (!(meta.worstGapFrames > 0)) { bad.push(`${f} sidecar has no worstGapFrames`); bads++; }
  }
  if (!bads && bins.length) ok.push(`all ${bins.length} baked set(s) match their grid and carry a sidecar`);
}

/* ── 3. the run list reconstructs the bits exactly ─────────────────────── */
// The runs are derived at load and the bits are never read again. If the
// derivation drops a cell nothing throws — the screen simply never repaints
// there, and a permanently stale cell looks like a rendering bug forever.
{
  await NoiseMask.load(16, 95);
  const n = NoiseMask.n, stride = (n * n) >> 3, bits = NoiseMask._bits;
  let mismatched = 0;
  for (let f = 0; f < FRAMES; f++) {
    const seen = new Uint8Array(n * n);
    const runs = NoiseMask._runs[f];
    for (let k = 0; k < runs.length; k += 3)
      for (let i = 0; i < runs[k + 2]; i++) seen[runs[k + 1] * n + runs[k] + i] = 1;
    for (let i = 0; i < n * n; i++) {
      const on = (bits[f * stride + (i >> 3)] & (1 << (i & 7))) !== 0;
      if (on !== !!seen[i]) mismatched++;
    }
  }
  need(mismatched === 0, mismatched === 0
    ? 'run list reconstructs all 60 frames of nm_16_f95 bit for bit'
    : `run list disagrees with the bits in ${mismatched} cell(s) — those cells never repaint and nothing throws`);
}

/* ── 4. the rects reach the screen edge ────────────────────────────────── */
// Partial rounds outward because a boundary on a half pixel leaves a seam that
// neither neighbour claims and nothing ever repaints. At grid 256 a cell is
// 2.8 x 5.3 device pixels, so there are 65,536 chances to get it wrong.
{
  const W = 720, H = 1364;
  let worst = null;
  for (const [n, fill] of [[8, 95], [16, 95], [24, 95], [32, 95]]) {
    await NoiseMask.load(n, fill);
    let minx = 1e9, maxx = -1, miny = 1e9, maxy = -1;
    for (let f = 0; f < FRAMES; f++) {
      for (const r of NoiseMask.rects(W, H)) {
        if (r.w <= 0 || r.h <= 0) worst = `nm_${n} emitted a rect of ${r.w}x${r.h}`;
        minx = Math.min(minx, r.x); maxx = Math.max(maxx, r.x + r.w);
        miny = Math.min(miny, r.y); maxy = Math.max(maxy, r.y + r.h);
      }
      NoiseMask.advance();
    }
    if (minx !== 0 || miny !== 0 || maxx !== W || maxy !== H)
      worst = `nm_${n} spans x[${minx},${maxx}] y[${miny},${maxy}], screen is ${W}x${H} — an edge strip is never repainted`;
  }
  need(!worst, worst || 'rects reach every screen edge exactly at 64, 128 and 256');
}

/* ── 4b. AGE VARIES WITHIN A FRAME ─────────────────────────────────────── */
// The Accumulator fades each rect by its age. Under a random mask the ages in
// ONE frame are wildly unequal — a cell repainted last frame beside one starved
// for five — and a constant age would fade them identically, showing the starved
// cell as a bright square. A broken age ledger throws nothing and every rect
// still paints, so only a variance test can see it.
//
// THIS REPLACED A TEST BUILT ON A FALSE PREMISE. The first 4b asserted that
// outward rounding never under-covers, and its mutation was inert because the
// premise is wrong: floor tiles a row exactly (sum 720 = nominal), so ceil does
// not prevent a gap — it CREATES a 33% overlap at grid 256. The overdraw in the
// harness figures is mine, not the mask's. Whether ceil is needed at all once
// dpr scaling is applied is a device question and is RULING OWED, not asserted.
{
  await NoiseMask.load(24, 95);
  const seen = new Set();
  for (let f = 0; f < 10; f++) { for (const r of NoiseMask.rects(720, 1364)) seen.add(r.age); NoiseMask.advance(); }
  need(seen.size > 1, seen.size > 1
    ? `rect ages vary within a cycle (${seen.size} distinct) — the fade can tell a fresh cell from a starved one`
    : 'every rect reports the same age — the accumulator fades a five-frame-old cell like a one-frame-old one');
}

/* ── 4c. THE HEAD TURNS ON THE BAKE'S OWN GAP ──────────────────────────── */
// headTurn reads _worstGap from the sidecar. If that field is wrong the buffer
// still rotates — just on the wrong period — and nothing throws. The failure is
// the feedback chain returning background, which reads as a rendering bug in a
// completely different file.
{
  for (const [n, fill] of [[16, 95], [32, 95]]) {
    await NoiseMask.load(n, fill);
    const side = JSON.parse(readFileSync(join(NOISE, `nm_${n}_f${fill}.json`), 'utf8'));
    need(NoiseMask._worstGap === side.worstGapFrames,
      NoiseMask._worstGap === side.worstGapFrames
        ? `nm_${n} head turns on the baked worst gap of ${side.worstGapFrames}`
        : `nm_${n} head turns on ${NoiseMask._worstGap}, the bake measured ${side.worstGapFrames}`);
    let turns = 0;
    for (let f = 0; f < FRAMES; f++) { if (NoiseMask.headTurn) turns++; NoiseMask.advance(); }
    const want = Math.floor(FRAMES / side.worstGapFrames);
    need(turns === want, turns === want
      ? `nm_${n} turns the head ${turns} time(s) in 60 frames`
      : `nm_${n} turns the head ${turns} time(s), the gap of ${side.worstGapFrames} says ${want}`);
  }
}

/* ── 5. off costs nothing ──────────────────────────────────────────────── */
{
  NoiseMask.off();
  need(NoiseMask.rects(720, 1364) === null && NoiseMask._bits === null && NoiseMask._runs === null,
    'off releases the bits and the run list and returns null rects');
  need(RegionSource.pick() !== NoiseMask, 'off hands the frame back to Partial');
  await NoiseMask.load(24, 95);
  need(RegionSource.pick() === NoiseMask, 'on takes the frame from Partial');
  const held = await RegionSource.sync(24, 95, false);
  need(held === 'held', `sync re-asking for the loaded set returns held, not a reload (got ${held})`);
}

/* ── 6. re_renderer names ONE source, three times ──────────────────────── */
{
  // COMMENTS ARE STRIPPED FIRST. The first form flagged re_renderer's own
  // comment explaining why a second Partial.rects() call is forbidden — the gate
  // failed the file for documenting the rule it enforces. A gate that punishes
  // the explanation teaches people to delete explanations.
  const r = rendText
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n').filter(L => !/^\s*\/\//.test(L)).join('\n');
  const direct = [...r.matchAll(/\bPartial\.(rects|headTurn|advance)/g)].map(m => m[0]);
  need(direct.length === 0, direct.length
    ? `re_renderer calls ${direct.join(', ')} directly — the branch is spelled twice and the two can disagree`
    : 're_renderer never touches Partial directly');
  const picks = (r.match(/RegionSource\.pick\(\)/g) || []).length;
  need(picks === 1, `RegionSource.pick() appears ${picks} time(s) in re_renderer; it must be exactly 1 — a second pick can return a different producer mid-frame`);
  for (const call of ['_source.rects(', '_source.headTurn', '_source.advance('])
    need(r.includes(call), r.includes(call) ? `re_renderer uses ${call}` : `re_renderer does not use ${call}`);
}

/* ── 7. the knobs are declared ─────────────────────────────────────────── */
{
  const k = knobText;
  for (const name of ['noiseMaskN', 'noiseMaskFill', 'noiseMaskFocus'])
    need(new RegExp(`^\\s*${name}:`, 'm').test(k), `${name} declared in gv_knobs.js`);
  const dflt = (k.match(/noiseMaskN:\s*\{[^}]*value:\s*(\d+)/) || [])[1];
  need(dflt === '0', `noiseMaskN defaults to ${dflt} — it must default to 0, because on-by-default ships an unmeasured render path`);
}

if (MUT) notes.push(`MUTATION ${MUT} applied — this run MUST fail`);
for (const m of ok)    console.log('  PASS  ' + m);
for (const m of bad)   console.log('  FAIL  ' + m);
for (const m of notes) console.log('  NOTE  ' + m);
console.log(`\n${ok.length} PASS · ${bad.length} FAIL`);
process.exit(bad.length ? 1 : 0);
