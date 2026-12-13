// → de_fps-piano.md#file
// @role: THE PIANO ROUTER — keeps the original path and export surface while the module itself lives in fps-piano/; this file adds no behaviour and holds no state

import { FpsPiano } from './fps-piano/fp_piano.js';

export { FpsPiano };
export default FpsPiano;
