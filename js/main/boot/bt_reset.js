// → bt_reset.md#file
// @role: resetGame and the metaverse-refresh door the red button reaches through

import { CONFIG } from '../../config/cf_config-index.js';
import { FutureCache } from '../../core/co_future-cache.js';
import { QueOps } from '../../core/co_que-ops.js';
import { StateCache } from '../../core/co_state-cache.js';
import { state } from '../../core/co_state.js';
import { InAims } from '../../input/in_input.js';
import { Accumulator } from '../../rendering/re_accumulator.js';
import { F } from '../mn_state.js';
export function resetGame() {
  state.physicsStep = CONFIG.physics.TIMESTEP;
  state.vaultSize = CONFIG.physics.VAULT_SIZE;
  state.maxBodies = CONFIG.physics.MAX_BODIES;
  F.currentPhysicsStep = CONFIG.physics.TIMESTEP;
  F.maxCatchupSteps = CONFIG.physics.MAX_FRAME_SKIP;
  F.physicsAccumulator = 0;
  F.ticksSinceRender = 0;
  F.lastPhysicsTime = performance.now();
  F.isPreCalculating = true;
  F.preCalcCounter = 0;

  if (window.Sim) {
    window.Sim.QueOps = QueOps;
    window._InAims = InAims;
    window.Sim.F.physicsAccumulator = 0;
    window.Sim.F.isPreCalculating = true;
    window.Sim.F.lastPhysicsTime = F.lastPhysicsTime;
    window.Sim.F.preCalcCounter = 0;
  }

  state.bodies = [];
  state.loose = [];
  state.flashes = [];
  state.asteroids = [];
  state.astTimer = 0;
  StateCache.clear();
  FutureCache.reset();
  Accumulator.clear();
  document.body.style.backgroundColor = CONFIG.render.BACKGROUND_COLOR;
}

if (typeof window !== 'undefined') { window.Sim = window.Sim || {}; window.Sim.reset = resetGame; }

