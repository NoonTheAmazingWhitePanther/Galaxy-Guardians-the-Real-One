// → in_droplist.md#file
// @role: THE BARREL for js/input/droplist/ — the registry of every function a grid cell can hold. Adding a widget is adding an entry here, never editor code

import { InDroplist } from './droplist/dl_core.js';

import './droplist/dl_camera.js';
import './droplist/dl_render-path.js';
import './droplist/dl_painting.js';
import './droplist/dl_debug.js';
import './droplist/dl_system.js';
import './droplist/dl_keys.js';
import './droplist/dl_stats.js';

if (typeof window !== 'undefined') window._InDroplist = InDroplist;
export { InDroplist } from './droplist/dl_core.js';
export { syncDebugDial } from './droplist/dl_debug.js';

export default InDroplist;
