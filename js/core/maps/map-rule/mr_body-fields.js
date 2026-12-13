// → mr_body-fields.md#file
// @role: BodyFields — the first renter born under the law. One deposit per body COM per live tick

import { GravityField } from '../../../physics/maps/dynamic/ma_gravity-field.js';
import { ManualOverrides } from '../../co_governor.js';
import { MapRule } from './mr_maprule.js';
import { PlaneFields } from './mr_plane-fields.js';
// → mr_body-fields.md#vals

const _vals = new Float32Array(7);

export const BodyFields = {
  renter: null,
  _prev: new Map(),           // → mr_body-fields.md#bodyfields
  _tick: 0,

  _ensure() {
    if (this.renter) return this.renter;
    this.renter = MapRule.declare('bodyFields', {
      channels: ['weight', 'heat', 'momX', 'momY', 'threat', 'kinetic', 'count'],
      cellSize: 96,
      smoothing: 1,
      skip: 4,
      resKnob: 'fieldResBody',
      decay: { threat: 0.985 },         // → mr_body-fields.md#ensure
    });
    return this.renter;
  },

  get enabled() { return ManualOverrides.get('mapRuleOn', 1) >= 0.5; },

  tick(bodies) {
    if (!this.enabled || GravityField.ghostMode) return;
    const r = this._ensure();
    r.skip = Math.max(1, Math.round(ManualOverrides.get('mapRuleSkip', 4)));
    this._tick++;
    // → mr_body-fields.md#tick
    const _tp0 = performance.now();
    PlaneFields.clear();
    const seen = _seen; seen.clear();
    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      if (b.id == null) continue;
      seen.add(b.id);
      const prev = this._prev.get(b.id);
      _vals[0] = b.mass || 0;
      _vals[1] = b.heat || 0;
      _vals[2] = prev ? (b.mass || 0) * (b.cx - prev.x) : 0;
      _vals[3] = prev ? (b.mass || 0) * (b.cy - prev.y) : 0;
      _vals[4] = 1;
      if (prev) {
        const ddx = b.cx - prev.x, ddy = b.cy - prev.y;
        _vals[5] = 0.5 * (b.mass || 0) * (ddx * ddx + ddy * ddy);
      } else _vals[5] = 0;
      _vals[6] = b.particles ? b.particles.length : 0;
      r.deposit(b.id, b.cx, b.cy, _vals);
      const pr = (Number.isFinite(b.radius) && b.radius > 0) ? b.radius : 8;
      PlaneFields.mark(b.cx, b.cy, pr, b.plane | 0);
      if (prev) { prev.x = b.cx; prev.y = b.cy; }
      else this._prev.set(b.id, { x: b.cx, y: b.cy });
    }
    for (const id of r._deposits.keys()) {
      if (!seen.has(id)) { r.retire(id); this._prev.delete(id); }
    }
    r.notePaint(performance.now() - _tp0, bodies.length);
    MapRule.refreshAll(this._tick);
  },
};
const _seen = new Set();
