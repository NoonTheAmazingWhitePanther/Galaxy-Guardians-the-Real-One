#!/usr/bin/env node
// check-virtual-screen.mjs — THE PREVIEW MUST NOT LIE ABOUT THE SCREEN.
//
// A wrong virtual screen is worse than none: it is a layout decision made
// against a picture of a device that does not exist. Every arrangement built
// while looking at it inherits the error, and no gate downstream can tell.
//
// Node has no canvas, so this checks what a device run cannot — the geometry.
// Every claim here is arithmetic, and arithmetic is exactly where this kind of
// module fails silently and looks fine.
//
//   node scripts/check-virtual-screen.mjs [--mutate]

import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join, relative } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const P_MODEL = 'js/ui/virtual/vs_model.js';
const P_PORT  = 'js/ui/virtual/vs_port.js';
const P_CONST = 'js/ui/virtual/vs_constants.js';
const R = (p) => readFileSync(join(ROOT, p), 'utf8');

/* → check-virtual-screen.md#dataurl
 * A data: URL HAS NO BASE PATH, AND THAT IS WHY THIS GATE NEVER RAN.
 *
 * The module is loaded from a data URL on purpose: --mutate feeds SOURCE TEXT
 * that is deliberately wrong and is not on disk, so importing the real path
 * would make every mutation inert. The cost is that a data URL resolves
 * nothing relative — `./vs_constants.js` has no folder to be relative TO — so
 * vs_model.js threw ERR_UNSUPPORTED_RESOLUTION before claim one.
 *
 * The gate then reported `vs_model.js does not load` as a FAIL. It read like a
 * broken module and was a broken loader; the module has been fine the whole
 * time, and roughly two dozen arithmetic claims about the preview geometry
 * have never once been evaluated.
 *
 * REWRITTEN, NOT STRIPPED. vs_port.js's loader below deletes its import lines,
 * which is fine there because everything it needs is substituted back in by
 * hand. vs_model.js actually USES what it imports — PRESETS, ASPECT_EPS,
 * SEAM_PX_VISIBLE — so deleting the line would load a module whose constants
 * are all undefined and whose arithmetic claims would then fail for a reason
 * that has nothing to do with the arithmetic. */
const asModule = (code, fromPath, files) => {
  const dir = dirname(join(ROOT, fromPath));
  const fixed = code.replace(
    /(\bfrom\s*['"])(\.\.?\/[^'"]+)(['"])/g, (_m, a, spec, z) => {
      const abs = join(dir, spec);
      const rel = relative(ROOT, abs);
      /* → check-virtual-screen.md#inline
       * A DEPENDENCY UNDER MUTATION IS INLINED, NOT POINTED AT DISK.
       *
       * The first version resolved every relative import to the real file. The
       * gate then ran green — and three mutations went SILENT, because
       * ASPECT_EPS, SEAM_PX_VISIBLE and VS_HZ live in vs_constants.js and the
       * model was loading the CLEAN copy off disk while the mutated text sat
       * unused in the files map.
       *
       * That is the same failure as the one this gate was already suffering,
       * one level down: a module loaded from somewhere other than where the
       * test thinks it is. So a specifier that resolves to a file the caller
       * is holding becomes a nested data URL of THAT TEXT; anything else keeps
       * a real file URL. */
      if (files && files[rel] !== undefined) return a + asModule(files[rel], rel, files) + z;
      return a + pathToFileURL(abs).href + z;
    });
  return 'data:text/javascript;base64,' + Buffer.from(fixed).toString('base64');
};

const ok = [], bad = [];
const claim = (c, m) => (c ? ok : bad).push(m);

async function run(files) {
  ok.length = 0; bad.length = 0;
  const url = asModule(files[P_MODEL], P_MODEL, files);
  let V;
  try { V = (await import(url)).VirtualScreen; }
  catch (e) { bad.push('vs_model.js does not load: ' + e.message); return; }

  // 1 · THE RULING. Same ratio must be the same screen, or "all phone portrait
  // enjoys this the same" is false. 720x1600 and 1080x2400 are both 9:20.
  claim(V.sameAspect(720, 1600, 1080, 2400), '720x1600 and 1080x2400 are the same screen');
  claim(V.sameAspect(720, 1280, 1080, 1920), '720x1280 and 1080x1920 are the same screen');
  claim(!V.sameAspect(720, 1600, 768, 1024), '9:20 and 3:4 are NOT the same screen');

  // 2 · SAME RATIO -> PURE SCALE, NO BARS, NO CROP. This is the case the whole
  // feature exists to guarantee, and a stray offset here would shift every
  // preview by a few pixels and look almost right.
  const s = V.plan(720, 1600, 1080, 2400);
  claim(s.kind === 'scale' && s.dx === 0 && s.dy === 0 && !s.letterboxed,
    `matching ratios scale exactly, centred, no bars (${s.scale}\u00d7)`);
  claim(Math.abs(s.scale - 1.5) < 1e-9, 'the scale factor is exact, not approximated');

  // 3 · DIFFERENT RATIO -> CROP, AND THE LOSS IS REPORTED. Noon's ruling: the
  // crop edges act as the screen edges. Bars would show the user something the
  // device will never show, which teaches the wrong thing about their own layout.
  const c = V.plan(720, 1600, 768, 1024);
  claim(c.kind === 'crop', 'mismatched ratios crop rather than letterbox');
  claim(c.dx === 0 && c.dy === 0, 'a crop fills the frame — no bars');
  claim(c.lostPct > 0, `the crop states what it lost (${c.lostPct}%)`);
  claim(c.sw <= 720 && c.sh <= 1600, 'the crop window never exceeds the source');

  // 4 · STRIPE ACCOUNTS FOR EVERY PIXEL. A plan that loses one column shifts
  // everything to its right by one and survives an eye test.
  for (const [a, b, w, h] of [[720, 1600, 800, 1600], [720, 1600, 900, 1900], [400, 400, 401, 401], [720, 1600, 3000, 1600]]) {
    const p = V.plan(a, b, w, h, 'stripe');
    const errs = V.verify(p, a, b, w, h);
    claim(errs.length === 0, `stripe ${a}\u00d7${b} \u2192 ${w}\u00d7${h} covers every pixel${errs.length ? ' \u2014 ' + errs.join('; ') : ''}`);
  }

  // 5 · NO RESAMPLING, BY CONSTRUCTION. Every stripe keeps its source width.
  // The moment a stripe's destination width differs from its source width, the
  // technique has become an ordinary stretch wearing its name.
  const st = V.plan(720, 1600, 800, 1600, 'stripe');
  claim(st.cols.every(x => Number.isInteger(x.sw) && Number.isInteger(x.dx)),
    'stripe offsets are whole pixels \u2014 nothing lands on a half');
  claim(st.cols.reduce((n, x) => n + x.sw, 0) === 720,
    'the stripes together are exactly the source, never resampled');

  // 6 · THE GAP IS SPREAD, NOT DUMPED. A single fat seam is the artefact this
  // whole approach exists to avoid.
  claim(st.worstGap <= 2, `the widest inserted gap is ${st.worstGap}px at a 80px stretch`);

  // 7 · IT SAYS WHEN IT IS THE WRONG TOOL. At a large stretch the bands are
  // visible and a plain scale looks better. A technique that defends itself
  // everywhere is a trick.
  const wide = V.plan(720, 1600, 3000, 1600, 'stripe');
  claim(wide.worstGap > V.SEAM_PX_VISIBLE && /TOO WIDE/.test(wide.caveat || ''),
    `a 4\u00d7 stretch admits its bands are visible (${wide.worstGap}px)`);
  claim(!/TOO WIDE/.test(st.caveat || ''), 'a small stretch does not cry wolf');

  // 8 · SHRINKING IS REFUSED, NOT SILENTLY REDEFINED. A Fit button whose label
  // stops being true under unstated conditions is the worst kind of control.
  const shrink = V.plan(720, 1600, 600, 1600, 'stripe');
  claim(!!shrink.stripeRefused, 'stripe refuses to shrink and says why');

  // 9 · DEGENERATE INPUT IS A PLAN, NOT A THROW.
  // WRAPPED, BECAUSE THE FIRST VERSION OF THIS CLAIM CRASHED THE GATE. It called
  // plan(0,…) bare, so the mutation that makes plan() throw took the whole gate
  // down with a stack trace instead of producing a FAIL. That is W.12's family
  // exactly — a crash reads as a broken machine, and the finding inside it is
  // invisible. A gate must survive the thing it is checking for.
  try {
    claim(V.plan(0, 100, 100, 100).kind === 'none', 'a zero dimension yields no plan rather than NaN');
  } catch (e) {
    bad.push('a zero dimension THREW instead of returning a plan: ' + e.message);
  }

  // 10 · ru_01 AND ru_08 AT THE PORT.
  // ru_06 / ru_08 — ASKED OF THE FILE THAT DECLARES IT. This looked in
  // vs_port.js, which does not declare VS_HZ: it imports it from vs_constants
  // and re-exports it. So the regex matched nothing, the claim failed, and the
  // failure said "the preview repaints well below frame rate" is FALSE when
  // the truth was "this file was never where the number lives". A check that
  // asks the wrong file cannot be right except by accident.
  claim(/VS_HZ\s*=\s*[1-9]\b/.test(files[P_CONST]) && !/VS_HZ\s*=\s*(60|120)/.test(files[P_CONST]),
    'the preview repaints well below frame rate');
  claim(files[P_PORT].includes('if (!_hosts.size'), 'no hosts, no work');
  // READ AS CODE, NOT AS PROSE. The first version asked whether the string
  // 'pointer-events' appeared anywhere in the file — and the file's own header
  // comment EXPLAINS that the preview is pointer-events:none, so the gate failed
  // on the documentation of the property it was checking for. Same class as the
  // 1.018 gate that scanned prose. Comments stripped before asking.
  const portCode = files[P_PORT].replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:])\/\/[^\n]*/g, '$1 ');
  claim(!/addEventListener|onclick|onpointer|hitTest/i.test(portCode),
    'the preview registers no handler and hit-tests nothing \u2014 untouchable');
  claim(files[P_PORT].includes('setSource'), 'the source canvas is handed in, not looked up (ru_08)');
  claim(files[P_PORT].includes('lostPct'), 'the preview shows what a crop cost \u2014 no lying by omission');

  // 11 · THE CAP IS DECLARED.
  /* → check-virtual-screen.md#sections
   * ASKED OF vs_port.js, WHICH IS WHAT THE APP IMPORTS.
   *
   * Two wrong answers were tried first. The original stripped vs_port's import
   * lines and read SECTIONS off the result — but vs_port only RE-EXPORTS
   * SECTIONS, so deleting the import deleted the binding and the load died
   * with "Export 'SECTIONS' is not defined in module".
   *
   * Reading it from vs_constants.js instead loads and gives the right count,
   * and is still wrong: a fourth view does not arrive by someone editing the
   * literal, it arrives by a PUSH at load in the file that assembles the
   * preview. Asking the declaration site cannot see that, and the mutation
   * that proves it went silent — the gate's own comment two lines down warns
   * about exactly this, and it was reintroduced anyway.
   *
   * vs_port loads whole now that relative specifiers resolve. DEBUG_STATE is
   * the one import it cannot have here, so it is substituted; everything else
   * is real. */
  let SEC = [];
  try {
    const portText = files[P_PORT].replace(
      /^import \{ DEBUG_STATE \}[^\n]*\n/m, 'const DEBUG_STATE = { dpr: 1 };\n');
    SEC = (await import(asModule(portText, P_PORT, files))).SECTIONS || [];
  } catch (e) { bad.push('vs_port.js sections could not be read: ' + e.message); }
  claim(V.MAX_VIEWS === 3, 'three views, declared');
  // ASKED OF THE MODULE, NOT THE TEXT. Counting `id: 'vN'` in the source is
  // blind to a section pushed onto SECTIONS at load — which is exactly how a
  // fourth view would arrive in practice. The mutation proving that went SILENT
  // until this claim stopped reading and started executing.
  claim(SEC.length === V.MAX_VIEWS,
    `exactly ${V.MAX_VIEWS} sections exist at runtime (${SEC.length})`);
}

const MUTATIONS = [
  ['aspect tolerance widened until 3:4 counts as 9:20',
    f => ({ ...f, [P_CONST]: f[P_CONST].replace('export const ASPECT_EPS = 0.005;', 'export const ASPECT_EPS = 0.5;') })],
  ['matching ratios gain a letterbox offset',
    f => ({ ...f, [P_MODEL]: f[P_MODEL].replace('dx: (dstW - srcW * k) / 2,', 'dx: (dstW - srcW * k) / 2 + 4,') })],
  ['mismatched ratios letterbox instead of cropping',
    f => ({ ...f, [P_MODEL]: f[P_MODEL].replace('const k = Math.max(dstW / srcW, dstH / srcH);', 'const k = Math.min(dstW / srcW, dstH / srcH);') })],
  // RE-AIMED. It pointed at `const sw = base + …`, which was renamed to `len`
  // when sliceAxis went axis-blind — so the mutation matched nothing and went
  // SILENT, reporting a passing gate. FOURTH instance of this class in this
  // project. A mutation must be re-aimed whenever the thing it aims at moves,
  // and the only reliable guard is running --mutate after every rename.
  ['a stripe drops one source column',
    f => ({ ...f, [P_MODEL]: f[P_MODEL].replace('const extra = src - base * pieces;', 'const extra = 0;') })],
  ['the gap is dumped on the last seam instead of spread',
    f => ({ ...f, [P_MODEL]: f[P_MODEL].replace('if (i < seams) d += gapBase + (i < gapExtra ? 1 : 0);', 'if (i === seams - 1) d += gap;') })],
  ['stripe silently shrinks instead of refusing',
    f => ({ ...f, [P_MODEL]: f[P_MODEL].replace("return { ...plan(srcW, srcH, dstW, dstH, 'auto'), stripeRefused: 'stripe inserts gaps; it cannot remove columns' };", "return plan(srcW, srcH, dstW, dstH, 'auto');") })],
  ['the wide-gap warning is removed \u2014 the technique defends itself everywhere',
    f => ({ ...f, [P_CONST]: f[P_CONST].replace('export const SEAM_PX_VISIBLE = 3;', 'export const SEAM_PX_VISIBLE = 9999;') })],
  ['the crop stops reporting what it lost',
    f => ({ ...f, [P_PORT]: f[P_PORT].replace(/lostPct/g, 'x_') })],
  ['the preview repaints every frame',
    f => ({ ...f, [P_CONST]: f[P_CONST].replace('export const VS_HZ = 4;', 'export const VS_HZ = 60;') })],
  ['the port looks up the source canvas itself (ru_08)',
    f => ({ ...f, [P_PORT]: f[P_PORT].replace('setSource(canvas) { _src = canvas || null; },', '') })],
  ['a fourth view is added past the declared cap',
    f => ({ ...f, [P_PORT]: f[P_PORT].replace('export const sectionById', "export const EXTRA = [{ id: 'v4', name: 'VIRTUAL 4', minW: 2, minH: 3 }];\nSECTIONS.push(EXTRA[0]);\nexport const sectionById") })],
  ['a zero dimension throws instead of planning',
    f => ({ ...f, [P_MODEL]: f[P_MODEL].replace("return { kind: 'none', why: 'a zero dimension has no plan' };", "throw new Error('bad size');") })],
];

// vs_constants.js JOINS THE MAP. Three mutations aimed at ASPECT_EPS,
// SEAM_PX_VISIBLE and VS_HZ were pointed at vs_model.js and vs_port.js, which
// only RE-EXPORT those three. The .replace() found nothing, the mutated build
// was byte-identical to the clean one, and all three reported as passing
// mutations for as long as this gate has existed — W.17, three at once, in the
// gate that was itself never loading.
const BASE = Object.fromEntries([P_MODEL, P_PORT, P_CONST].map(p => [p, R(p)]));
await run(BASE);
for (const m of ok)  console.log('  PASS  ' + m);
for (const m of bad) console.log('  FAIL  ' + m);
console.log(`\n${ok.length} PASS \u00b7 ${bad.length} FAIL`);

let silent = 0;
if (process.argv.includes('--mutate')) {
  console.log('\nMUTATIONS \u2014 each must make the gate fail. A silent one is the GATE\'s fault.\n');
  for (const [name, fn] of MUTATIONS) {
    await run(fn(BASE));
    const fired = bad.length > 0;
    if (!fired) silent++;
    console.log(`  ${fired ? 'FIRED ' : 'SILENT'}  ${name}${fired ? ` (${bad.length})` : ''}`);
  }
  console.log(`\n${MUTATIONS.length - silent}/${MUTATIONS.length} mutations fire.`);
  await run(BASE);
}
process.exit(bad.length || silent ? 1 : 0);
