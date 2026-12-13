#!/usr/bin/env node
// gen-noise-mask.mjs — SIXTY BAKED SCREEN MASKS. WHITE DRAWS, BLACK RESTS.
//
// A screen-space grid of one-bit cells sits at the end of the pipeline. White
// cells are drawn this frame; black cells are not touched by anything and keep
// the pixels they already hold. Sixty frames, one second at 60 Hz, looping.
//
// THE MASK IS NOT A CLIP. AnimOps holds cell-addressed content and simply does
// not issue a draw call for a black cell. The runtime consults nothing: it walks
// a precomputed run list for frame N. Zero mask arithmetic inside the frame it
// masks (ru_01).
//
// ═══ THE RUN COUNT IS THE COST, AND 50% FILL IS THE WORST CHOICE ═════════
//
// Adjacent white cells merge into ONE drawImage. Expected runs per row of N at
// fill p is `p + (N-1)·p(1-p)`, and p(1-p) peaks at exactly 0.5.
//
// So every fill above 50% costs FEWER calls, covers MORE screen and holds
// staleness SHORTER — three axes moving together. The curve has two cheap ends
// and an expensive middle, and 50% is the middle.
//
// That is why five fills are baked and not one. The POCO picks the pair: grid
// and fill are not independent and the answer is a pair, never two numbers.
//
// ═══ FOCUS: FILL IS A FIELD, NOT A NUMBER ════════════════════════════════
//
// --focus makes fill a per-region value on a coarse grid: high where the eye is,
// low at the edges. Detail lands where it is looked at and battery is saved
// everywhere else. The mask machinery is already the delivery mechanism, so the
// field costs nothing beyond itself.
//
// ═══ WHAT IS NOT DONE HERE, AND WHY ══════════════════════════════════════
//
// No compaction. Packing white cells into a gapless atlas costs one call per run
// to pack and one to scatter — DOUBLE the call count — to save memory that
// already fits (56.8 MB of buffer under a 96 MB ceiling). It spends the scarce
// resource to get more of the abundant one. Compaction only earns its keep in
// the sparse regime, which is why fill 10 is baked: that corner is where it
// would pay, and the measurement can be taken there.
//
//   node scripts/gen-noise-mask.mjs                    all grids, all fills
//   node scripts/gen-noise-mask.mjs --n 64 --fill 90   one set
//   node scripts/gen-noise-mask.mjs --focus            centre-weighted field
//   node scripts/gen-noise-mask.mjs --check            report, write nothing

import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const ROOT   = process.cwd();
const OUT    = join(ROOT, 'assets/noise');
const ARGV   = process.argv.slice(2);
const arg    = (k, d) => { const i = ARGV.indexOf(k); return i >= 0 ? Number(ARGV[i + 1]) : d; };
const DRY    = ARGV.includes('--check');
const FOCUS  = ARGV.includes('--focus');
const SEED   = arg('--seed', 1);
const ONLY_N = arg('--n', 0);
const ONLY_F = arg('--fill', 0);
const FRAMES = 60;
const REG    = 4;   // the focus field is REG x REG regions

let s = 1;
const rand = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };

// Centre-weighted fill. DECLARED, not derived — nothing in the engine yet knows
// where the eye is, and a formula would dress that guess up as a measurement.
// THE FLOOR IS ZERO, AND THAT IS THE WHOLE POINT. The first version floored the
// edges at 5% fill and came back WORSE than uniform on both axes: at nm_64 it
// gave 77% coverage for 736 runs where uniform 95% gave 95% coverage for 252.
// A sparse region is not a cheap region — scattered white cells generate a run
// each, and a field that pushes any region toward 50% has put part of the screen
// on the most expensive point of the curve.
//
// A region at fill 0 generates ZERO runs. That is the only edge that pays. So
// focus is not a gradient of detail, it is a gradient of PRESENCE: full fill in
// the middle, nothing at all outside. Anything in between costs more than both.
const focusAt = (rx, ry, base) => {
  const c = (REG - 1) / 2;
  const d = Math.hypot(rx - c, ry - c) / Math.hypot(c, c);   // 0 centre … 1 corner
  if (d > 0.75) return 0;                                    // outer ring: skipped whole
  return Math.min(0.98, base + (1 - d) * (0.98 - base));
};

const grids = ONLY_N ? [ONLY_N] : [32, 24, 16, 8];
const fills = ONLY_F ? [ONLY_F / 100] : [0.10, 0.50, 0.75, 0.90, 0.95];
const report = [];

console.log('  grid   fill    runs/frame     bits 60f    worst black gap   coverage');
for (const N of grids) for (const P of fills) {
  s = (SEED + N * 7 + Math.round(P * 100)) >>> 0;   // each set independently seeded
  const stride = (N * N) >> 3;
  const bits = new Uint8Array(FRAMES * stride);
  let totalWhite = 0, totalRuns = 0;

  for (let f = 0; f < FRAMES; f++) {
    const base = f * stride;
    for (let y = 0; y < N; y++) {
      const ry = Math.floor(y / N * REG);
      let inRun = false;
      for (let x = 0; x < N; x++) {
        const p = FOCUS ? focusAt(Math.floor(x / N * REG), ry, P) : P;
        if (rand() < p) {
          totalWhite++;
          const i = y * N + x;
          bits[base + (i >> 3)] |= 1 << (i & 7);
          if (!inRun) { totalRuns++; inRun = true; }
        } else inRun = false;
      }
    }
  }

  // WORST GAP GOES ON THE RECORD BEFORE ANYONE LOOKS AT THE SCREEN. Independent
  // draws clump: some cell sits black for a stretch, and that stretch is the
  // flicker. If it reads as tearing rather than as trail, the fix is a different
  // bake and not a different renderer — but only if the number was stated first.
  let worst = 0;
  for (let i = 0; i < N * N; i++) {
    let last = -1;
    for (let f = 0; f < FRAMES; f++) {
      if (bits[f * stride + (i >> 3)] & (1 << (i & 7))) { if (last >= 0 && f - last > worst) worst = f - last; last = f; }
    }
  }

  const rec = {
    n: N, fill: +(P * 100).toFixed(0), focus: FOCUS, frames: FRAMES, seed: SEED,
    coverage: +(totalWhite / (FRAMES * N * N) * 100).toFixed(2),
    runsPerFrame: Math.round(totalRuns / FRAMES),
    bytesBits: bits.length,
    worstGapFrames: worst,
    worstGapMs: +(worst / 60 * 1000).toFixed(0),
  };
  report.push(rec);
  const tag = `nm_${N}_f${rec.fill}${FOCUS ? '_focus' : ''}`;
  console.log(`  ${String(N).padStart(4)}  ${String(rec.fill).padStart(3)}%  ${String(rec.runsPerFrame).padStart(11)}  ${String((rec.bytesBits / 1024).toFixed(0) + 'KB').padStart(11)}  ${String(worst + 'f · ' + rec.worstGapMs + 'ms').padStart(16)}   ${String(rec.coverage).padStart(6)}%`);

  if (DRY) continue;
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, `${tag}.bin`), Buffer.from(bits));
  writeFileSync(join(OUT, `${tag}.json`), JSON.stringify(rec, null, 2));
}

if (!DRY) {
  writeFileSync(join(OUT, 'nm_index.json'), JSON.stringify({ seed: SEED, frames: FRAMES, regions: REG, focus: FOCUS, sets: report }, null, 2));
  const kb = report.reduce((a, r) => a + r.bytesBits, 0) / 1024;
  console.log(`  wrote assets/noise/ — ${report.length} set(s), ${kb.toFixed(0)}KB of bits, seed ${SEED}`);
  console.log('  RUN LISTS ARE NOT SHIPPED. They are ~12x the bits and rebuild at boot in one pass.');
}
