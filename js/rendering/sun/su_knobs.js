// → su_knobs.md#file
// @role: the sun's knob readers, clamped at the read
import { ManualOverrides } from '../../core/co_governor.js';

// → su_knobs.md#mo
const MO = ManualOverrides;
const _k = (name, def, lo, hi) => Math.max(lo, Math.min(hi, MO.get(name, def)));
export const SunKnobs = {
  // → su_knobs.md#sunknobs
  get bake()      { return _k('sunBake', 0, 0, 1) !== 0; },
  get glow()      { return _k('sunGlow', 1, 0, 2); },
  get ambient()   { return _k('sunAmbient', 1, 0, 2); },
  get halos()     { return Math.round(_k('sunHalos', 4, 0, 4)); },
  get flares()    { return Math.round(_k('sunFlares', 6, 0, 12)); },
  get godRays()   { return Math.round(_k('sunGodRays', 3, 0, 8)); },
  get rays()      { return Math.round(_k('sunRays', 8, 0, 16)); },
  get tentacles() { return Math.round(_k('sunTentacles', 6, 0, 18)); },
  get pulse()     { return _k('sunPulse', 1, 0, 2); },
  get atlas()     { return _k('sunAtlas', 1, 0, 1) !== 0; },
};

export default SunKnobs;
