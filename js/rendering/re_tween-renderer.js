// → re_tween-renderer.md#file
// @role: THE PROJECTOR — interpolates between cached physics states. Loose particles matched by ID, never by index, and any NaN input skips that object rather than poisoning live state
export const TweenRenderer = {
  lerp: (a, b, t) => a + (b - a) * t,
  _originals: { bodies: [], loose: [] },
  _bodyMap: new Map(),
  _looseMap: new Map(),

  _buildMaps(bodies, loose) {
    this._bodyMap.clear();
    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      if (b.id != null) this._bodyMap.set(b.id, b);
    }
    this._looseMap.clear();
    for (let i = 0; i < loose.length; i++) {
      const p = loose[i];
      if (p.id != null) this._looseMap.set(p.id, p);
    }
  },

  // → re_tween-renderer.md#tweenrenderer
  _safeLerp(a, b, t) {
    if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(t)) return null;
    return a + (b - a) * t;
  },

  applyTween(bodies, loose, interpolationData) {
    if (!interpolationData || interpolationData.alpha <= 0.001) return;
    const { stateA, stateB, stateP, alpha } = interpolationData;

    // → re_tween-renderer.md#applytween
    const wantCoast = alpha > 1;
    const _pMap = new Map();
    if (wantCoast && stateP) {
      for (let i = 0; i < stateP.bodies.length; i++) {
        const p = stateP.bodies[i];
        if (p && p.id != null) _pMap.set(p.id, p);
      }
    }

    this._buildMaps(bodies, loose);
    this._originals.bodies = [];
    this._originals.loose = [];

    for (let i = 0; i < stateA.bodies.length; i++) {
      const a = stateA.bodies[i];
      const b = stateB.bodies[i];
      if (!b || a.dead) continue;

      const liveBody = this._bodyMap.get(a.id);
      if (!liveBody) continue;

      let t = alpha;
      if (wantCoast) {
        const p = _pMap.get(a.id);
        if (!p) {
          t = 1;
        } else {
          const v1x = a.cx - p.cx, v1y = a.cy - p.cy;    // → re_tween-renderer.md#v1y
          const v2x = b.cx - a.cx, v2y = b.cy - a.cy;    // → re_tween-renderer.md#v2y
          const d   = v1x * v2x + v1y * v2y;
          const m1  = v1x * v1x + v1y * v1y;
          const m2  = v2x * v2x + v2y * v2y;
          const struck = d <= 0 || m2 > m1 * 2.56 || m1 > m2 * 2.56;
          if (struck) t = 1;
        }
      }

      const cx = this._safeLerp(a.cx, b.cx, t);
      const cy = this._safeLerp(a.cy, b.cy, t);
      const rot = this._safeLerp(a.rotation, b.rotation, t);
      if (cx === null || cy === null || rot === null) continue;

      this._originals.bodies.push({
        body: liveBody,
        cx: liveBody.cx,
        cy: liveBody.cy,
        rotation: liveBody.rotation || 0
      });

      liveBody.cx = cx;
      liveBody.cy = cy;
      liveBody.rotation = rot;
    }

    const stateBLooseMap = new Map();
    for (let i = 0; i < stateB.loose.length; i++) {
      const p = stateB.loose[i];
      if (p.id != null) stateBLooseMap.set(p.id, p);
    }
    const statePLooseMap = new Map();
    if (wantCoast && stateP) {
      for (let i = 0; i < stateP.loose.length; i++) {
        const p = stateP.loose[i];
        if (p && p.id != null) statePLooseMap.set(p.id, p);
      }
    }

    for (let i = 0; i < stateA.loose.length; i++) {
      const a = stateA.loose[i];
      const liveParticle = this._looseMap.get(a.id);
      if (!liveParticle) continue;

      const b = stateBLooseMap.get(a.id);
      if (!b) continue;

      let t = alpha;
      if (wantCoast) {
        const p = statePLooseMap.get(a.id);
        if (!p) {
          t = 1;
        } else {
          const v1x = a.x - p.x, v1y = a.y - p.y;
          const v2x = b.x - a.x, v2y = b.y - a.y;
          const d  = v1x * v2x + v1y * v2y;
          const m1 = v1x * v1x + v1y * v1y;
          const m2 = v2x * v2x + v2y * v2y;
          if (d <= 0 || m2 > m1 * 2.56 || m1 > m2 * 2.56) t = 1;
        }
      }

      const x = this._safeLerp(a.x, b.x, t);
      const y = this._safeLerp(a.y, b.y, t);
      if (x === null || y === null) continue;

      this._originals.loose.push({
        particle: liveParticle,
        x: liveParticle.x,
        y: liveParticle.y
      });

      liveParticle.x = x;
      liveParticle.y = y;
    }
  },

  revertTween() {
    for (let i = 0; i < this._originals.bodies.length; i++) {
      const orig = this._originals.bodies[i];
      orig.body.cx = orig.cx;
      orig.body.cy = orig.cy;
      orig.body.rotation = orig.rotation;
    }
    for (let i = 0; i < this._originals.loose.length; i++) {
      const orig = this._originals.loose[i];
      orig.particle.x = orig.x;
      orig.particle.y = orig.y;
    }
    this._originals.bodies = [];
    this._originals.loose = [];
  }
};
