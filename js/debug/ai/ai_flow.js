// → ai_flow.md#file
// @role: the `flow` verb — the frame's route, its verdict, and what to do about it. A part of AiConsole, assembled by the barrel

import { FlowModel } from '../flow/fl_model.js';
import { MsProbe } from '../../core/co_ms-probe.js';
import { ResolutionGov } from '../../core/governors/go_resolution-governor.js';
import { _f, _pad } from './ai_util.js';

// → ai_flow.md#why
// WHAT THIS IS FOR. `tree` already prints the top N labels by average and it is
// a good reading; it is also a LEADERBOARD, and a leaderboard answers "what is
// biggest" when the question is "why did the frame not finish". Those are
// different questions and the second one needs the ROUTE — the order the frame
// takes, what it skipped, and how the parts add up against the window.
//
// THE SAME SNAPSHOT AS THE FLOW PAGE. Not a second reading of the same signal:
// ru_08, one producer per signature. If the console and the page could ever
// disagree about the frame there would be no way to tell which was lying, and
// the whole point of the page is that it can be checked against the Piano.
export const flow = {

  cmd_flow(a) {
    const sub = String(a[0] || '').toLowerCase();
    if (sub === 'why')  return this._flowWhy();
    if (sub === 'ask')  return this._flowAsk();
    return this._flowRoute(sub === 'all');
  },

  // → ai_flow.md#route
  // THE ROUTE, IN ORDER. Not sorted by cost — sorted by the frame. A list sorted
  // by size tells you where the milliseconds are; a list in sequence tells you
  // where in the frame they are, and those lead to different fixes.
  _flowRoute(all) {
    const s = FlowModel.snapshot(ResolutionGov.budgetMs);
    if (!s.measured) return this._say('no probes recorded yet \u2014 let the loop run', 'bad');

    const lines = [];
    lines.push('  ' + _pad('#', 4) + _pad('STEP', 30) + _pad('MS/FRAME', 11) + _pad('PER CALL', 11) + _pad('RATE', 7) + 'STATE');
    lines.push('  ' + '\u2500'.repeat(74));

    let lane = null;
    for (let i = 0; i < s.boxes.length; i++) {
      const b = s.boxes[i];
      if (!all && !b.present && !b.silent) continue;
      if (b.lane !== lane) { lane = b.lane; lines.push('  \u2500\u2500 ' + lane.toUpperCase()); }
      // ABSENT AND SILENT ARE SPELLED DIFFERENTLY AND NEITHER IS SPELLED 0.00.
      // A gated step that did not run is not a free step. This is the same
      // distinction the painter draws and it must survive into text, because
      // text is what gets pasted into a bug report.
      const state = b.present ? (b.thin ? '~thin' : '') : (b.absent ? 'gate closed' : 'SILENT \u2014 ungated, no sample');
      lines.push('  ' + _pad(String(i + 1), 4) + _pad(b.label, 30) +
        _pad(b.present ? _f(b.work, 3) : '\u2014', 11) +
        _pad(b.present ? _f(b.perCall, 3) : '\u2014', 11) +
        _pad(b.present ? b.rate.toFixed(2) + '\u00d7' : '\u2014', 7) + state);
    }

    lines.push('  ' + '\u2500'.repeat(74));
    lines.push('  ' + _pad('SUM', 34) + _pad(_f(s.sum, 3), 11) + `of ${_f(s.budget, 2)} ms window \u00b7 ${s.frames} frames`);
    lines.push('');
    lines.push('  ' + FlowModel.explain(s));
    if (!all) lines.push('\n  `flow all` also lists the steps the frame skipped.');

    this._report(`FLOW \u2014 the route, in the order the frame takes it`, lines.join('\n'));
  },

  // → ai_flow.md#why
  // WHY IT IS STOPPING AND NOT FLOWING. The sentence, then the arithmetic behind
  // it, then what to try. Three sections and no fourth: a verdict that arrives
  // with six suggestions has not decided anything.
  _flowWhy() {
    const s = FlowModel.snapshot(ResolutionGov.budgetMs);
    if (!s.measured) return this._say('no probes recorded yet \u2014 let the loop run', 'bad');

    const L = [];
    L.push('  ' + FlowModel.explain(s));
    L.push('');

    if (!s.frames) {
      L.push(`  ${FlowModel.REF_STEP} has no calls, so there is no frame counter and every`);
      L.push('  figure would be per CALL. The catch-up run would be understated. Nothing');
      L.push('  below this line can be trusted until the loop has turned.');
      return this._report('FLOW WHY', L.join('\n'));
    }

    L.push('  THE ARITHMETIC');
    L.push(`    window        ${_f(s.budget, 3)} ms   (ResolutionGov.budgetMs \u2014 effectiveHz, not the panel)`);
    L.push(`    measured      ${_f(s.sum, 3)} ms   across ${s.measured} steps of ${s.boxes.length}`);
    L.push(`    ${s.fits ? 'spare        ' : 'over         '} ${_f(Math.abs(s.over), 3)} ms`);
    L.push(`    frames        ${s.frames}`);
    L.push('');

    // THE UNMEASURED REMAINDER, AND IT IS THE MOST HONEST LINE HERE. The window
    // minus what the probes account for is not zero and is not a bug — it is
    // rAF overhead, style, composite, and whatever the loop does outside a
    // MsProbe.call. Naming it stops a hunt for a box that does not exist.
    const silent = s.boxes.filter(b => b.silent);
    if (silent.length) {
      L.push(`  ${silent.length} UNGATED STEP(S) WITH NO SAMPLE \u2014 this is a fault, not a zero:`);
      for (const b of silent) L.push(`    ${b.label}  (${b.addr.file || 'no address'})`);
      L.push('');
    }

    L.push('  TOP FIVE BY COST PER FRAME');
    for (const b of s.ranked.slice(0, 5)) {
      L.push(`    ${_pad(b.label, 28)}${_pad(_f(b.work, 3), 9)}${b.rate !== 1 ? `(${b.rate.toFixed(2)}\u00d7/frame)` : ''}  ${b.addr.fn ? b.addr.file + '@' + b.addr.fn : 'NO ADDRESS'}`);
    }
    L.push('');

    if (s.fits) {
      L.push('  NOTHING TO FIX. The frame finished inside its window. The largest box');
      L.push('  in a frame that fits is not a bottleneck, and treating it as one is how');
      L.push('  a measurement tool teaches you to optimise noise.');
    } else {
      const k = s.stall;
      L.push('  WHAT TO TRY, IN ORDER');
      L.push(`    1. ${k.label} \u2014 take ${_f(k.need, 3)} ms off it and the frame FITS.`);
      L.push(`       Not "make it fast". ${_f(k.need, 3)} ms is the target.`);
      L.push(`       It lives at ${s.ranked[0].addr.fn ? s.ranked[0].addr.file + '@' + s.ranked[0].addr.fn : 'no declared address'}.`);
      if (!k.enough) {
        L.push('    2. IT IS NOT ENOUGH ON ITS OWN. This is spread, not one box \u2014 the');
        L.push('       largest step could go to zero and the frame would still be over.');
        L.push('       Lower the target rate, or cut work, not one function.');
      }
      const gated = s.boxes.filter(b => b.present && b.gated && b.rate < 0.95);
      if (gated.length) {
        L.push(`    ${k.enough ? 2 : 3}. ${gated.length} step(s) already run less than every frame. Their cost is`);
        L.push('       ALREADY discounted by frequency above \u2014 gating them harder buys');
        L.push('       less than the per-call figure suggests.');
      }
    }

    L.push('');
    L.push('  CHECK IT. Open the Piano. The row it tops should be the box named here.');
    L.push('  Two witnesses or neither is quotable.');

    this._report('FLOW WHY \u2014 why the frame is not flowing', L.join('\n'));
  },

  // → ai_flow.md#ask
  // WHEN IT DOES NOT KNOW. Everything above is arithmetic on measurements this
  // app took, and arithmetic runs out exactly where a fix begins: nothing here
  // knows WHY drawAll costs what it costs. Rather than guess \u2014 and a guess in
  // this window is indistinguishable from a reading \u2014 it builds the paste.
  //
  // A conditions table would be better and is filed as T.2. Until it exists,
  // handing over the numbers and the addresses beats inventing a cause.
  _flowAsk() {
    const s = FlowModel.snapshot(ResolutionGov.budgetMs);
    if (!s.measured) return this._say('no probes recorded yet \u2014 let the loop run', 'bad');

    let gap = { total: 0, unanchored: 0, labels: [] };
    try { gap = MsProbe.unanchoredCount(); } catch (_) {}

    const L = [];
    L.push('FLOW \u2014 paste this whole block.');
    L.push('');
    L.push(`verdict:  ${FlowModel.explain(s)}`);
    L.push(`window:   ${_f(s.budget, 3)} ms   frames: ${s.frames}   measured: ${_f(s.sum, 3)} ms across ${s.measured}/${s.boxes.length} steps`);
    L.push(`thin:     ${s.thin}${s.thin > s.measured / 2 ? '  \u2190 MORE THAN HALF. This is not a result yet.' : ''}`);
    if (gap.unanchored) L.push(`noaddr:   ${gap.unanchored} of ${gap.total} labels have no ANCHOR row`);
    L.push('');
    L.push('route (order / label / ms-per-frame / calls-per-frame / state / address):');
    for (const b of s.boxes) {
      const state = b.present ? (b.thin ? 'thin' : 'ok') : (b.absent ? 'skipped' : 'SILENT');
      L.push(`  ${b.label}|${b.present ? _f(b.work, 3) : '-'}|${b.present ? b.rate.toFixed(2) : '-'}|${state}|${b.addr.known ? b.addr.file + '@' + (b.addr.fn || '?') : '-'}`);
    }
    L.push('');
    L.push('DEVICE: POCO C71. NOTHING HERE IS A CLAIM ABOUT ANY OTHER DEVICE.');
    L.push('The instrument that drew this is in this list as debug.flowGraph.');

    this._report('FLOW ASK \u2014 the block to hand over', L.join('\n'));
  },
};

export default flow;
