// → mr_plane-fields.md#file
// @role: PlaneFields — plane occupancy as a bitmask. NEVER smoothed, NEVER absorbed bilinearly

import { MapRule } from './mr_maprule.js';
// → mr_plane-fields.md#planefields
export const PlaneFields = {
  get renter() {
    return MapRule.declare('planeFields', {
      channels: ['mask'], cellSize: 192, smoothing: 0, skip: 4, decay: {}, resKnob: 'fieldResPlane',
    });
  },
  _dirty: false,
  clear() {
    if (!this._dirty) return;
    this.renter.grid.clear();
    this._dirty = false;
  },

  mark(x, y, radius, plane) {
    this._dirty = true;
    const g = this.renter.grid, d = g.data;
    const bit = 1 << Math.max(0, Math.min(23, plane | 0));
    const c0 = g.colOf(x - radius), c1 = g.colOf(x + radius);
    const r0 = g.rowOf(y - radius), r1 = g.rowOf(y + radius);
    for (let rr = r0; rr <= r1; rr++) {
      const base = rr * g.cols;                   // → mr_plane-fields.md#base
      for (let cc = c0; cc <= c1; cc++) d[base + cc] = d[base + cc] | bit;
    }
  },

  maskAt(x, y) {
    const g = this.renter.grid;
    if (!g.contains(x, y)) return 0;
    return g.data[g.rowOf(y) * g.cols + g.colOf(x)] | 0;
  },

  hasPlane(x, y, plane) {
    return (this.maskAt(x, y) & (1 << Math.max(0, Math.min(23, plane | 0)))) !== 0;
  },

  otherPlanesAt(x, y, plane) {
    return (this.maskAt(x, y) & ~(1 << Math.max(0, Math.min(23, plane | 0)))) !== 0;
  },
};
