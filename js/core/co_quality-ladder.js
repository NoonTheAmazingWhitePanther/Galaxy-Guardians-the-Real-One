// → co_quality-ladder.md#file
// @role: the accuracy law made executable — REJECT / TWEEN / ARCADE / SIMULATION / COMMIT. The same stand-in is honest or a lie depending only on what the app claims to be

export const REJECT     = 0.00;    // → co_quality-ladder.md#reject
export const TWEEN      = 0.25;    // → co_quality-ladder.md#tween
export const ARCADE     = 0.50;    // → co_quality-ladder.md#arcade
export const SIMULATION = 0.78;    // → co_quality-ladder.md#simulation

// → co_quality-ladder.md#commit
export const COMMIT     = 0.90;

export const QualityLadder = {
  REJECT, TWEEN, ARCADE, SIMULATION, COMMIT,

  // → co_quality-ladder.md#qualityladder
  tier(p) {
    if (p >= COMMIT)     return 'commit';
    if (p >= SIMULATION) return 'simulation';
    if (p >= ARCADE)     return 'arcade';
    if (p >= TWEEN)      return 'tween';
    return 'reject';
  },

  accept(p, mode = 'arcade') {
    if (mode === 'commit')     return p >= COMMIT;
    if (mode === 'simulation') return p >= SIMULATION;
    return p >= ARCADE;
  },

  committable(p) { return p >= COMMIT; },

  tweenable(p) { return p >= TWEEN && p < ARCADE; },

  match(predicted, actual, tol = { pos: 60, time: 120 }) {
    const dp = Math.hypot((predicted.x ?? 0) - (actual.x ?? 0),
                          (predicted.y ?? 0) - (actual.y ?? 0));
    const dt = Math.abs((predicted.t ?? 0) - (actual.t ?? 0));
    const posErr  = dp / (tol.pos  || 1);
    const timeErr = dt / (tol.time || 1);
    return Math.max(0, Math.min(1, 1 - Math.max(posErr, timeErr)));
  },
};

export default QualityLadder;
