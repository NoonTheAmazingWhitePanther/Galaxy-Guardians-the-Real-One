// → mr_impact-field.md#file
// @role: ImpactField — the impulse record

import { ManualOverrides } from '../../co_governor.js';
import { MapRule } from './mr_maprule.js';
// → mr_impact-field.md#impactfield
export const ImpactField = {
  get renter() {
    return MapRule.declare('impactField', {
      channels: ['pulse'], cellSize: 128, smoothing: 1, skip: 2, resKnob: 'fieldResImpact',
      decay: { pulse: 0.8 },
    });
  },
  pulse(x, y, strength = 1) {
    if (ManualOverrides.get('mapRuleOn', 1) < 0.5) return;
    this.renter.pulse(x, y, 'pulse', strength, 200);
  },
};
