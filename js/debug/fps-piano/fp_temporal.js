// → fp_temporal.md#file
// @role: THE TEMPORAL MODEL — one key per beat of the effective rate, and the slots inside them; owns the pattern and both directions of its traffic with RenderPulse

import { RenderPulse } from '../../core/co_render-pulse.js';
import { SUB_DIVS } from './fp_const.js';
import { PS, invalidate } from './fp_state.js';
import { screenRate } from './fp_screen.js';

// → fp_temporal.md#subdiv
// THE DIVISION SURVIVES A RATE CHANGE, the slot count does not. Moving from
// 60Hz to 8Hz at division 3 must stay division 3 — 24 sub-slots, not the 180
// the old absolute number would have carried across.
export function clampDiv(v) {
  const n = Math.round(Number(v));
  if (!Number.isFinite(n)) return 1;
  return SUB_DIVS.reduce((best, x) => Math.abs(x - n) < Math.abs(best - n) ? x : best, SUB_DIVS[0]);
}

// → fp_temporal.md#subdivread
// THE DIVISION IS STORED, NEVER DERIVED. Deriving it as simFps/slots looked
// equivalent and was not: at 60Hz division 2 simFps is 120, and at 8Hz that
// same 120 divides to 15 and clamps to 8. The rate change silently promoted a
// x2 to a x8. The division is the setting; the slot count is its consequence.
export function subDiv() {
  return clampDiv(PS.subDiv);
}

export function defaultSim() {
  return Math.max(1, RenderPulse.slots);
}

export function clampSim(v) {
  const K = Math.max(1, RenderPulse.slots);
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) return K * clampDiv(PS.subDiv);
  return K * clampDiv(n / K);
}

export function buildOffsets(simFps) {
  const K = RenderPulse.slots;
  const offsets = new Int32Array(K + 1);
  for (let i = 0; i <= K; i++) offsets[i] = Math.floor((i * simFps) / K);
  offsets[K] = simFps;
  return offsets;
}

function recomputeAllOn() {
  let all = true;
  for (let i = 0; i < PS.pattern.length; i++) if (!PS.pattern[i]) { all = false; break; }
  PS.allOn = all;
}

export function rebuildTemporal(screenHz, simFps, preserve = true) {
  const old = PS.pattern;
  const oldCount = PS.slotCount;
  PS.screenHz    = screenHz;
  PS.simFps      = simFps;
  PS.subDiv      = clampDiv(simFps / Math.max(1, RenderPulse.slots));
  PS.slotOffsets = Array.from(buildOffsets(simFps));
  PS.slotCount   = simFps;
  PS.pattern     = new Uint8Array(simFps);
  if (preserve && old.length) {
    for (let i = 0; i < simFps; i++) {
      const u  = (i + 0.5) / simFps;
      const oi = Math.min(oldCount - 1, Math.floor(u * oldCount));
      PS.pattern[i] = old[oi] || 0;
    }
  }
  PS.patternRev++;
  recomputeAllOn();
}

export function applyPatternToPulse() {
  for (let k = 0; k < RenderPulse.slots; k++) {
    const a = PS.slotOffsets[k], z = PS.slotOffsets[k + 1];
    let on = 0;
    for (let i = a; i < z; i++) if (PS.pattern[i]) on++;
    // → fp_temporal.md#vote
    // ANY REGION IS A PRESENT. Under the region model a beat that repaints one
    // third of the screen is a beat that drew; the old majority vote silently
    // discarded a single painted sub-slot and the key stayed dark.
    RenderPulse.setKey(k, on > 0 ? 1 : 0);
  }
  PS.lastMaskRev = RenderPulse.maskRev;
  recomputeAllOn();
}

export function syncFromPulse() {
  const nextScreen = screenRate();
  // THE DIVISION CROSSES THE RATE CHANGE, the slot count does not.
  const nextSim    = Math.max(1, RenderPulse.slots) * clampDiv(PS.subDiv);
  rebuildTemporal(nextScreen, nextSim, false);
  for (let k = 0; k < RenderPulse.slots; k++) {
    const on = RenderPulse.isKeyOn(k) ? 1 : 0;
    const a = PS.slotOffsets[k], z = PS.slotOffsets[k + 1];
    for (let s = a; s < z; s++) PS.pattern[s] = on;
  }
  PS.patternRev++;
  PS.lastMaskRev  = RenderPulse.maskRev;
  PS.lastScreenHz = PS.screenHz;
  recomputeAllOn();
}

export function applyPreset(targetFps, mode = 'fixed') {
  const K = RenderPulse.slots;
  const target = Math.max(1, Math.min(K, Number(targetFps)));
  PS.mode = mode;
  PS.pattern.fill(0);
  if (mode === 'fixed') {
    const n = Math.max(1, Math.round(K / target));
    for (let i = 0; i < K; i++) {
      if (i % n !== 0) continue;
      const a = PS.slotOffsets[i], z = PS.slotOffsets[i + 1];
      for (let s = a; s < z; s++) PS.pattern[s] = 1;
    }
  } else {
    const wanted = Math.max(1, Math.min(K, Math.round(target)));
    let acc = 0;
    for (let i = 0; i < K; i++) {
      acc += wanted;
      if (acc < K) continue;
      acc -= K;
      const a = PS.slotOffsets[i], z = PS.slotOffsets[i + 1];
      for (let s = a; s < z; s++) PS.pattern[s] = 1;
    }
  }
  PS.patternRev++;
  applyPatternToPulse();
  invalidate();
}

// → fp_temporal.md#setsubdiv
// THE DIVISION IS TEMPORAL AND THE REGIONS ARE SPATIAL. These were one number
// once, on the reading that the box the board draws inside a key IS the piece
// of screen the renderer cuts. It was a good identity and it capped the engine
// at 8: the pattern array is slots x div, so 60 keys at div 64 is 3,840
// sub-slots and the board draws every painted one of them, every frame. The
// instrument would have cost more than the saving (ru_01).
//
// So the Piano no longer writes partialRegions. It READS it, and prints what
// the renderer is actually doing beside what the finger is actually painting.
// Region count is set on its own knob, with its own 1..256 range.
export function setSubDiv(n) {
  const d = clampDiv(n);
  PS.subDiv = d;
  setSimFps(Math.max(1, RenderPulse.slots) * d);
}

export function setSimFps(v) {
  const next = clampSim(v);
  if (next === PS.simFps && PS.screenHz === screenRate()) return;
  rebuildTemporal(screenRate(), next, true);
  applyPatternToPulse();
  invalidate();
}

export function setTemporalCell(index, value) {
  if (index < 0 || index >= PS.pattern.length) return;
  const v = value ? 1 : 0;
  if (PS.pattern[index] === v) return;
  PS.pattern[index] = v;
  PS.patternRev++;
  applyPatternToPulse();
  invalidate();
}

export function keyIsPainted(i) {
  const a = PS.slotOffsets[i], z = PS.slotOffsets[i + 1];
  for (let s = a; s < z; s++) if (PS.pattern[s]) return true;
  return false;
}
