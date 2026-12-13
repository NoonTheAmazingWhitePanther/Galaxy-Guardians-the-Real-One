// → mr_force-field.md#file
// @role: ForceField — the one absorption point. Every other renter's push lands here

import { ManualOverrides } from '../../co_governor.js';
import { MapRule } from './mr_maprule.js';
// → mr_force-field.md#ffscr
const _ffScr = { x: 0, y: 0 };
export const ForceField = {
  _hotTicks: 0,
  get renter() {
    return MapRule.declare('forceField', {
      channels: ['fx', 'fy'], cellSize: 128, smoothing: 2, skip: 2, resKnob: 'fieldResForce',
      decay: { fx: 0.96, fy: 0.96 },
    });
  },
  get hot() { return this._hotTicks > 0 && ManualOverrides.get('mapRuleOn', 1) >= 0.5; },
  coolOne() { if (this._hotTicks > 0) this._hotTicks--; },
  // → mr_force-field.md#forcefield
  implant(x, y, ax, ay, radius = 300) {
    if (ManualOverrides.get('mapRuleOn', 1) < 0.5) return;
    const r = this.renter;
    r.pulse(x, y, 'fx', ax, radius);
    r.pulse(x, y, 'fy', ay, radius);
    this._hotTicks = 240;               // → mr_force-field.md#implant
  },
  absorbInto(x, y, out) {
    const r = this.renter;
    return r.grid.sample2(x, y, 0, 1, out, r.smoothed);
  },
  ghostScale(ticksAhead) {
    if (ticksAhead <= 0) return 1;
    return Math.pow(this.renter.decay.fx ?? 0.96, ticksAhead);
  },
};
