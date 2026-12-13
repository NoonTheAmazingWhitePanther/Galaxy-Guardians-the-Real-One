// → pt_planes.md#file
// @role: THE PLANE MERGE — a body off the main plane rejoins it only when no on-plane body is within its radius plus margin, or when it has tried often enough to be forced

import { config } from '../../core/co_config.js';

// → pt_planes.md#mergeplanes
export function mergePlanes(bodies) {
  const n = bodies.length;
  const margin = config.COLLISION_R * 4;
  for (let i = 0; i < n; i++) {
    const b = bodies[i];
    if (b.mergeSoft > 0) b.mergeSoft--;
    if ((b.plane | 0) === 0) continue;
    if (b.mergeDelay === undefined) b.mergeDelay = config.PLANE_MERGE_GRACE | 0;
    if (b.mergeDelay > 0) { b.mergeDelay--; continue; }

    let clear = true;
    for (let j = 0; j < n; j++) {
      const o = bodies[j];
      if ((o.plane | 0) !== 0) continue;
      const dx = o.cx - b.cx, dy = o.cy - b.cy;
      const need = o.radius + b.radius + margin;
      if (dx * dx + dy * dy < need * need) { clear = false; break; }
    }

    b.mergeTries = (b.mergeTries | 0) + 1;
    if (clear || b.mergeTries >= (config.PLANE_MERGE_FORCE | 0)) {
      b.plane = 0;
      b.mergeSoft = config.PLANE_MERGE_SOFT | 0;
      const ps = b.particles;
      for (let k = 0; k < ps.length; k++) ps[k].plane = 0;   // → pt_planes.md#k
    } else {
      b.mergeDelay = config.PLANE_MERGE_RETRY | 0;
    }
  }
}
