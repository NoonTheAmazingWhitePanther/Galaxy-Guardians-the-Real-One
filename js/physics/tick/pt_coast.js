// → pt_coast.md#file
// @role: THE COAST CORRECTION — a dormant body advanced by more than one step may have tunnelled, so its jump is swept against every same-plane body and rewound to the first contact

import { Dormancy } from '../../core/co_dormancy.js';
import { QueOps } from '../../core/co_que-ops.js';
import { ImpactField } from '../../core/maps/ma_map-rule.js';

// → pt_coast.md#resolvecoastjumps
export function resolveCoastJumps(bodies, numBodies) {
  for (let bi = 0; bi < numBodies; bi++) {
    const A = bodies[bi];
    if (!A._coastJump) continue;
    A._coastJump = false;

    const x0 = A._coastFromX, y0 = A._coastFromY;
    const dxJ = A.cx - x0, dyJ = A.cy - y0;
    const jump2 = dxJ * dxJ + dyJ * dyJ;
    if (jump2 < 1) continue;

    const rA = (Number.isFinite(A.radius) && A.radius > 0) ? A.radius : 8;
    let bestT = Infinity;
    for (let bj = 0; bj < numBodies; bj++) {
      if (bj === bi) continue;
      const B = bodies[bj];
      if ((B.plane | 0) !== (A.plane | 0)) continue;
      const rB = (Number.isFinite(B.radius) && B.radius > 0) ? B.radius : 8;
      const R = rA + rB;
      const mx = x0 - B.cx, my = y0 - B.cy;
      const b2 = mx * dxJ + my * dyJ;
      const c2 = mx * mx + my * my - R * R;
      if (c2 <= 0) { bestT = 0; break; }
      const disc = b2 * b2 - jump2 * c2;
      if (disc <= 0) continue;
      const t = (-b2 - Math.sqrt(disc)) / jump2;
      if (t >= 0 && t <= 1 && t < bestT) bestT = t;
    }

    if (bestT <= 1) {
      const back = Math.max(0, bestT - 0.02);
      const cx = x0 + dxJ * back, cy = y0 + dyJ * back;
      const ddx = cx - A.cx, ddy = cy - A.cy;
      const ps = A.particles;
      for (let pi = 0; pi < ps.length; pi++) { ps[pi].x += ddx; ps[pi].y += ddy; }
      A.cx = cx; A.cy = cy;
      A.coastHit = true;
      A.coastHitT = bestT;
      Dormancy.wake(A.id);
      const _hx = A.cx, _hy = A.cy;
      QueOps.add({ subject: 'physics', priority: 1, cost: 1, maxLateMs: 150,
                   fn: () => ImpactField.pulse(_hx, _hy, 1) });
    } else if (A.coastHit) {
      A.coastHit = false;
    }
  }
}
