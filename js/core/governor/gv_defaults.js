// → gv_defaults.md#file
// @role: OVERRIDE_DEFAULTS — the frozen base snapshot, taken at load before anything can overwrite a default

import { ManualOverrides } from './gv_overrides.js';
// → gv_defaults.md#override-defaults
export const OVERRIDE_DEFAULTS = Object.freeze(
  Object.fromEntries(
    Object.entries(ManualOverrides)
      .filter(([, o]) => o && typeof o === 'object' && 'value' in o && 'isManual' in o)
      .map(([k, o]) => [k, o.value])
  )
);
