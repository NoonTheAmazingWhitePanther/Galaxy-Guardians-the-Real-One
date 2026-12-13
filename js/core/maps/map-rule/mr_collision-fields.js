// → mr_collision-fields.md#file
// @role: CollisionFields — ongoing contact presence per pair, decaying. Awareness only

import { ManualOverrides } from '../../co_governor.js';
import { MapRule } from './mr_maprule.js';
// → mr_collision-fields.md#collisionfields
export const CollisionFields = {
  get renter() {
    return MapRule.declare('collisionFields', {
      channels: ['contact'], cellSize: 128, smoothing: 1, skip: 4, resKnob: 'fieldResColl',
      decay: { contact: 0.9 },
    });
  },
  mark(x, y, strength = 1) {
    if (ManualOverrides.get('mapRuleOn', 1) < 0.5) return;
    this.renter.pulse(x, y, 'contact', strength, 160);
  },
};
