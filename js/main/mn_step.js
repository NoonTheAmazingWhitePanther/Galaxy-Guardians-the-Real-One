// → mn_step.md#file
// @role: physics stepping — the step-cost EMA, the tick, the pre-calc. Bodies unchanged; frame state reached through F
import { CONFIG } from '../config/cf_config-index.js';
import { MsProbe } from '../core/co_ms-probe.js';
import { RenderPulse } from '../core/co_render-pulse.js';
import { StateCache } from '../core/co_state-cache.js';
import { state } from '../core/co_state.js';
import { AsteroidsModule } from '../entities/en_asteroids.js';
import { NoonTitan } from '../entities/en_noon-titan.js';
import { tickBodies, tickLoose } from '../physics/ph_tick.js';
import { F } from './mn_state.js';

export const _STEP_COST_EMA = 0.2;          // → mn_step.md#step-cost-ema
const _HARD_STEP_CAP = 60;           // → mn_step.md#hard-step-cap

// → mn_step.md#coast-max
export const _COAST_MAX = 6;

// → mn_step.md#maxstepsthisframe
export function maxStepsThisFrame() {
  const budget = Math.max(1.0, RenderPulse.interval - RenderPulse.renderReserve());
  const n = Math.floor(budget / Math.max(0.05, F._stepCostMs));
  return Math.max(1, Math.min(_HARD_STEP_CAP, n));
}

export function physicsTick(skipSnapshot = false) {
  if (!skipSnapshot) {
    MsProbe.call('physics.snapshot', () =>
      StateCache.push(StateCache.captureSnapshot(state.bodies, state.loose)));
  }
  MsProbe.call('physics.tick', () => {
    tickBodies(F.currentPhysicsStep);
    tickLoose(F.currentPhysicsStep);
    AsteroidsModule.tick(F.currentPhysicsStep);
    // → mn_step.md#physicstick
    MsProbe.call('physics.noonTitan', () => NoonTitan.tick(F.currentPhysicsStep * 16.67));
  });
}

export function runPreCalc() {
  const steps = 8;
  for (let i = 0; i < steps; i++) physicsTick();
  F.preCalcCounter += steps;
  if (window.Sim) window.Sim.F.preCalcCounter = F.preCalcCounter;
  return F.preCalcCounter >= CONFIG.physics.VAULT_SIZE;
}

