// → mr_loose-fields.md#file
// @role: LooseFields — density census. THE PAINT LAW: cleared and repainted every live tick

import { ManualOverrides } from '../../co_governor.js';
import { MapRule } from './mr_maprule.js';
// → mr_loose-fields.md#loosefields
export const LooseFields = {
  get renter() {
    return MapRule.declare('looseFields', {
      channels: ['density'], cellSize: 192, smoothing: 1, skip: 4, decay: {}, resKnob: 'fieldResLoose',
    });
  },
  get enabled() { return ManualOverrides.get('mapRuleOn', 1) >= 0.5; },
  _dirty: false,
  clear() {
    if (!this._dirty) return;
    const t0 = performance.now();
    this.renter.grid.clear();
    this._dirty = false;
    this.renter.notePaint(performance.now() - t0);
  },
  mark(x, y, v = 1) { this._dirty = true; this.renter.grid.splat(x, y, 0, v); this.renter.win.paintOps++; },
};
