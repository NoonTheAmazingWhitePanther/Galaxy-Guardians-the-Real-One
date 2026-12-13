// → qo_config.md#file
// @role: declared config — cooling states, order policies, subjects. The exported object stays a facade in co_que-ops.js; these are the module functions it points at

export const COOLING_STATES = [16, 32, 64, 128, 256, 512, 1024];    // → qo_config.md#cooling-states
const DEFAULT_CONFIG = {
  maxOpsPerFrame: 128, fpsSampleSize: 60,
  lowFpsThreshold: 45, highFpsThreshold: 58,
  stableFramesToAdjust: 120, autoBatch: true,
  strictBudget: true, enableStagger: true,
  maxFrameTimeMs: 14, staggerPrecisionMs: 0.5,
  defaultDelayMs: 0.2, deferredWarnThreshold: 50, skippedWarnThreshold: 20,
  orderPolicy: 'priority'    // → qo_config.md#default-config
};

// → qo_config.md#order-policies
export const ORDER_POLICIES = {
  priority: (a, b) => { if (a.priority !== b.priority) return a.priority - b.priority; if (a.delayMs !== b.delayMs) return a.delayMs - b.delayMs; return a.cycleEvery - b.cycleEvery; },
  fifo:     (a, b) => a.enqueuedAt - b.enqueuedAt,
  lifo:     (a, b) => b.enqueuedAt - a.enqueuedAt,
  deadline: (a, b) => { if (a.dueAt !== b.dueAt) return a.dueAt - b.dueAt; return a.priority - b.priority; }
};

export const SUBJECTS = {
  physics:       { maxPerFrame: 40,  cycleEvery: 1, costMult: 1.5, delayMs: 0.01 },
  rendering:     { maxPerFrame: 128, cycleEvery: 1, costMult: 2.0, delayMs: 0.2 },
  particles:     { maxPerFrame: 30,  cycleEvery: 2, costMult: 1.0, delayMs: 0.2 },
  logic:         { maxPerFrame: 20,  cycleEvery: 1, costMult: 1.0, delayMs: 0.0 },
  ai:            { maxPerFrame: 15,  cycleEvery: 3, costMult: 1.8, delayMs: 0.5 },
  audio:         { maxPerFrame: 10,  cycleEvery: 1, costMult: 0.8, delayMs: 0.1 },
  ui:            { maxPerFrame: 25,  cycleEvery: 1, costMult: 1.2, delayMs: 0.4 },
  gc_management: { maxPerFrame: 5,   cycleEvery: 4, costMult: 0.5, delayMs: 0.6 },
  custom:        { maxPerFrame: 20,  cycleEvery: 1, costMult: 1.0, delayMs: 0.0 },
  // → qo_config.md#subjects
  input:         { maxPerFrame: 30,  cycleEvery: 1, costMult: 0.8, delayMs: 0.05 },
  debug:         { maxPerFrame: 40,  cycleEvery: 2, costMult: 1.0, delayMs: 0.3 },
  cache:         { maxPerFrame: 25,  cycleEvery: 1, costMult: 1.5, delayMs: 0.1 },
  wires:         { maxPerFrame: 60,  cycleEvery: 1, costMult: 0.5, delayMs: 0.0 }
};

export const _state = {
  config: { ...DEFAULT_CONFIG },
  queue: [],
  stats: {
    fps: 60, frameCount: 0,
    opsProcessed: 0, opsDeferred: 0, opsSkipped: 0, opsStaggered: 0,
    budgetUsed: 0, subjectBreakdown: {},
    coolingStateIndex: 3, framesAtThreshold: 0,
    lastFpsUpdate: performance.now(),
    totalEnqueued: 0, totalCompleted: 0, totalTossed: 0, totalFailed: 0, totalCoalesced: 0, totalExpired: 0, totalStale: 0
  },
  initialized: false
};
