// → fp_stats.md#file
// @role: THE PIANO READOUT — classifies every key of the effective rate as drawn, deferred or unused, and assembles the numbers the STATISTICS panel prints. Presented is COUNTED by FpsCounter; Expected is the mask's arithmetic, printed beside it so the two can disagree

import { RenderPulse } from '../../core/co_render-pulse.js';
import { Partial, regionGrid } from '../../rendering/re_partial.js';
import { PulseCheckup } from '../../core/render-pulse/rp_checkup.js';
import { TRAIL } from './fp_const.js';
import { PS } from './fp_state.js';
import { FpsCounter } from '../de_fps-counter.js';
import { keyIsPainted, subDiv } from './fp_temporal.js';
import { AlphaPlay } from '../../rendering/re_alpha-play.js';

export function slotState(key) {
  if (!keyIsPainted(key)) return 'unused';
  const age = RenderPulse.starvedAge(key);
  const deferred = RenderPulse.isKeyOn(key) && age >= 0 && age < TRAIL;
  return deferred ? 'deferred' : 'drawn';
}

export function stats() {
  const info  = RenderPulse.debugInfo || {};
  const phase = RenderPulse.phaseAvg  || {};
  let drawn = 0, deferred = 0, unused = 0;
  const KEYS = RenderPulse.slots;
  for (let i = 0; i < KEYS; i++) {
    const st = slotState(i);
    if (st === 'drawn') drawn++;
    else if (st === 'deferred') deferred++;
    else unused++;
  }
  const pct = n => (n * 100 / KEYS).toFixed(1);
  return {
    screenHz:  PS.screenHz,
    renderHz:  RenderPulse.hz,
    simFps:    PS.simFps,
    subDiv:    subDiv(),
    // → fp_stats.md#regions
    // READ, NEVER WRITTEN. The Piano stopped setting partialRegions in 1.013;
    // it reports what the renderer is doing next to what the finger painted,
    // and the two are now allowed to disagree out loud.
    regions:   Partial.regions,
    regionGrid: (() => { const g = regionGrid(Partial.regions); return `${g.cols}x${g.rows}`; })(),
    alpha8:     AlphaPlay.raw,
    alphaFrames: AlphaPlay.framesToFull,
    checkup:   PulseCheckup.hz,
    drawn, deferred, unused,
    // TWO NUMBERS, ON PURPOSE. `expected` is what the mask predicts; `presented`
    // is what the draw block counted. They are allowed to disagree, and the gap
    // is the reading — a prediction printed alone cannot be wrong out loud.
    presented: Math.round(FpsCounter.paintFps),
    expected:  Math.min(drawn, PS.screenHz),
    drawnPct:    pct(drawn),
    deferredPct: pct(deferred),
    unusedPct:   pct(unused),
    interval: Math.max(1, Math.round(RenderPulse.interval)),
    even:     RenderPulse.isEvenRate,
    spare:    Number.isFinite(info.spareMs) ? info.spareMs : 0,
    headroom: info.headroomPct,
    overruns:  info.overruns,
    slotOvers: info.slotOvers,
    worst:    info.worstMs,
    physics:  phase.physics || 0,
    queOps:   phase.queOps || phase.queops || 0,
    render:   phase.render || 0,
    debug:    phase.debug  || 0,
  };
}
