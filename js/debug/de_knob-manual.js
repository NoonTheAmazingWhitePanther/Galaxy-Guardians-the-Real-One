// → de_knob-manual.md#file
// @role: THE BARREL for js/debug/knob-manual/. A comment says WHAT a knob is; the Manual says what dragging it DOES, at LOW, HIGH and AUTO. HONESTY LAW: a dead knob gets no Manual until it is wired

import { SYSTEMS } from './knob-manual/km_systems.js';
import { SURFACE } from './knob-manual/km_surface.js';
import { POWER } from './knob-manual/km_power.js';

// → de_knob-manual.md#m
const _M = { ...SYSTEMS, ...SURFACE, ...POWER };

export const KnobManual = {
  get(path) {
    if (!path) return null;
    const key = String(path).replace(/^ManualOverrides\./, '').replace(/\.value$/, '');
    return _M[key] || _M[path] || null;
  },
  has(path) { return this.get(path) !== null; },
  get count() { return Object.keys(_M).length; },
};

export default KnobManual;
