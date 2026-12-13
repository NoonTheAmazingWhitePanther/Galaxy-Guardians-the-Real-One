// → co_governor.md#file
// @role: THE BARREL and nothing else — 66 import sites depend on this path and this export set. Knobs are gv_knobs.js; the object that owns them is gv_overrides.js

export { GovernorRegistry, resolveVariable, openReadScope, closeReadScope, readScopeStats } from './governor/gv_registry.js';
export { RENDER_PATHS, renderPath } from './governor/gv_render-path.js';
export { ManualOverrides } from './governor/gv_overrides.js';
export { Gain, MASTER } from './governor/gv_gain.js';
export { OVERRIDE_DEFAULTS } from './governor/gv_defaults.js';
export { TrailGov } from './governor/gv_trail.js';
export { PhysicsGov } from './governor/gv_physics.js';
export { ScreenGov } from './governor/gv_screen.js';
export { RenderGov } from './governor/gv_render.js';
export { InputGov } from './governor/gv_input.js';
export { CacheGov } from './governor/gv_cache.js';
export { resolveDynamicMax } from './governor/gv_dynamic-max.js';
export { Governor } from './governor/gv_class.js';

import { Governor } from './governor/gv_class.js';
export default Governor;
