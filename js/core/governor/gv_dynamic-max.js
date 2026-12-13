// → gv_dynamic-max.md#file
// @role: resolveDynamicMax — a knob whose ceiling tracks a governor's live BASE

import { PhysicsGov } from './gv_physics.js';
import { RenderGov } from './gv_render.js';
import { InputGov } from './gv_input.js';
// → gv_dynamic-max.md#govbase
export function _govBase(source) {
  if (source === 'physics') return PhysicsGov.BASE;
  if (source === 'input')   return InputGov.BASE;
  return RenderGov.BASE;
}

export function resolveDynamicMax(cfg, fallback) {
  if (!cfg?.dynamicMaxFromBase) return cfg?.max ?? fallback;
  return _govBase(cfg.dynamicMaxSource);
}
