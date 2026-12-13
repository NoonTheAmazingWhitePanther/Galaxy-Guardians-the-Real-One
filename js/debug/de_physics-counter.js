// → de_physics-counter.md#file
// @role: per-frame physics operation counts. Every increment goes through add(), a no-op while debug is off, and reset() runs once per rAF from DebugRouter.resetAll()

function _debugOn() {
  if (window._DebugRouter?.masterEnabled) return true;
  if (window._TuningLayer?._panels?.length > 0) return true;
  // → de_physics-counter.md#debugon
  if (window._GG_MEASURE_DEMAND) return true;
  return false;
}

export const PhysicsCounter = {
  stats: {
    particlesIntegrated: 0,
    springsSolved:       0,
    // → de_physics-counter.md#physicscounter
    springsDue:          0,
    collisionsResolved:  0,
    looseTicked:         0,
    gravSunMap:          0,
    gravSunExact:        0,
    gravGrid:            0,
    gravGhostFar:        0,
    gravLegacy:          0,

    gravNearChecks:      0,
    gravFarNearChecks:   0,
    gravLegacyChecks:    0,

    collisionPairsTested: 0,
    collisionPairsNear:   0,
    collisionsTested:     0,
    collisionsTunnelRisk: 0,
  },

  _labels: {
    particlesIntegrated: 'Particles',
    springsSolved:        'Springs · solved',
    springsDue:           'Springs · due',
    collisionsResolved:   'Collisions · resolved',
    looseTicked:          'Loose bodies',
    gravSunMap:           'Sun · map',
    gravSunExact:         'Sun · exact',
    gravGrid:             'Planets · grid',
    gravGhostFar:         'Planets · far COM',
    gravLegacy:           'Planets · legacy O(N)',
    gravNearChecks:       'Exact · near ring',
    gravFarNearChecks:    'Exact · far-COM near',
    gravLegacyChecks:     'Exact · legacy walk',
    collisionPairsTested: 'Coll · body pairs',
    collisionPairsNear:   'Coll · pairs near',
    collisionsTested:     'Coll · particle tests',
    collisionsTunnelRisk: 'Coll · tunnel risk',
  },

  _LIVE_KEYS: new Set(['collisionsResolved', 'springsSolved']),

  active() { return _debugOn(); },

  add(key, n = 1) {
    if (!this._LIVE_KEYS.has(key) && !_debugOn()) return;
    if (this.stats[key] !== undefined) this.stats[key] += n;
  },

  get total() {
    let t = 0;
    for (const v of Object.values(this.stats)) t += v;
    return t;
  },

  reset() {
    for (const key in this.stats) this.stats[key] = 0;
  }
};

if (typeof window !== 'undefined') window._PhysicsCounter = PhysicsCounter;
export default PhysicsCounter;
