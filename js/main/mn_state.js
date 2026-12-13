// → mn_state.md#file
// @role: the engine's mutable frame state in one named place. Nineteen module-level lets, thirteen shared across sections — shared module scope does not survive being moved, which is why F had to exist first
import { CONFIG } from '../config/cf_config-index.js';

export const F = {
  currentPhysicsStep: CONFIG.physics.TIMESTEP,
  maxCatchupSteps:    CONFIG.physics.MAX_FRAME_SKIP,
  physicsAccumulator: 0,
  ticksSinceRender:   0,    // → mn_state.md#f
  lastPhysicsTime:    performance.now(),
  isPreCalculating:   true,
  preCalcCounter:     0,
  frameCount:         0,
  lastFpsTime:        0,
  pendingFpsPaint:    null,
  pendingDetailPaint: false,   // → mn_state.md#pendingdetailpaint
  lastFrameTime:      0,
  _appliedScale:      0,
  _worldDpr:          1,
  _appliedGui:        0,
  _settleTimer:       null,
  _lastVW:            0,
  _lastVH:            0,
  _stepCostMs:        4.0,
  _coastSteps:        0,
};
