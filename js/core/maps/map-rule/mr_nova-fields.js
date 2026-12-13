// → mr_nova-fields.md#file
// @role: NovaFields — chaotic transient gravity. Marks its own grid AND implants the push into ForceField

import { ManualOverrides } from '../../co_governor.js';
import { MapRule } from './mr_maprule.js';
import { ForceField } from './mr_force-field.js';
// → mr_nova-fields.md#novafields

export const NovaFields = {
  get renter() {
    return MapRule.declare('novaFields', {
      channels: ['energy', 'chaos'], cellSize: 192, smoothing: 2, skip: 4, resKnob: 'fieldResNova',
      decay: { energy: 0.97, chaos: 0.94 },
    });
  },
  explode(x, y, energy = 1000, radius = 900) {
    if (ManualOverrides.get('mapRuleOn', 1) < 0.5) return;
    const r = this.renter;
    r.pulse(x, y, 'energy', energy, radius);
    // → mr_nova-fields.md#explode
    for (let i = 0; i < 6; i++) {
      const a = Math.random() * Math.PI * 2, d = radius * (0.2 + Math.random() * 0.6);
      r.pulse(x + Math.cos(a) * d, y + Math.sin(a) * d, 'chaos',
              (Math.random() < 0.5 ? -1 : 1) * energy * 0.3, radius * 0.35);
    }
    const ka = energy * 0.002;                        // → mr_nova-fields.md#ka
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const px = x + Math.cos(a) * radius * 0.5, py = y + Math.sin(a) * radius * 0.5;
      ForceField.implant(px, py, Math.cos(a) * ka, Math.sin(a) * ka, radius * 0.5);
    }
  },
};
