// → pt_springs.md#file
// @role: THE SPRING SOLVER — one pass per body over its springs, in the structure-of-arrays path or the object path, breaking anything past its break length

import { ManualOverrides } from '../../core/co_governor.js';
import { PhysicsCounter } from '../../debug/de_physics-counter.js';
import { springView, bumpStamp } from './pt_view.js';

export function solveSprings(body, dt) {
  const ps = body.particles;
  const ss = body.springs;
  const n = ss.length;
  if (!n) return;
  bumpStamp();
  // → pt_springs.md#solvesprings
  const fast = ManualOverrides.get('springFastLen', 0) >= 0.5;
  const soa  = ManualOverrides.get('springSoA', 1) >= 0.5 && body.id != null;

  let solved = 0;

  if (soa) {
    const v = springView(body);
    const va = v.a, vb = v.b, vs = v.stiff, vr = v.rest, vr2 = v.rest2,
          vk2 = v.break2, vwa = v.wA, vwb = v.wB;
    for (let i = 0; i < n; i++) {
      const sp = ss[i];
      if (sp.broken) continue;
      const pa = ps[va[i]], pb = ps[vb[i]];
      if (!pa || !pb || pa.dead || pb.dead) { sp.broken = true; continue; }
      const dx = pb.x - pa.x, dy = pb.y - pa.y;
      const d2 = dx * dx + dy * dy;
      if (d2 > vk2[i]) { sp.broken = true; continue; }
      solved++;
      let s;
      if (fast) {
        s = vs[i] * dt * (d2 - vr2[i]) / (d2 + vr2[i]);
      } else {
        const len = Math.sqrt(d2) || 0.001;
        s = vs[i] * (len - vr[i]) * dt / len;
      }
      const sx = dx * s, sy = dy * s;
      pa.vx += sx * vwa[i]; pa.vy += sy * vwa[i];
      pb.vx -= sx * vwb[i]; pb.vy -= sy * vwb[i];
    }
  } else {
    for (let i = 0; i < n; i++) {
      const sp = ss[i];
      if (sp.broken) continue;
      if (sp.a < 0 || sp.a >= ps.length || sp.b < 0 || sp.b >= ps.length) { sp.broken = true; continue; }
      const pa = ps[sp.a], pb = ps[sp.b];
      if (!pa || !pb || pa.dead || pb.dead) { sp.broken = true; continue; }
      if (sp.wA === undefined) {
        const tm = pa.mass + pb.mass;
        sp.wA = pb.mass / tm;
        sp.wB = pa.mass / tm;
        sp.breakAt2 = sp.breakAt * sp.breakAt;
        sp.rest2 = sp.restLen * sp.restLen;
      }
      const dx = pb.x - pa.x, dy = pb.y - pa.y;
      const d2 = dx * dx + dy * dy;
      if (d2 > sp.breakAt2) { sp.broken = true; continue; }
      solved++;
      let s;
      if (fast) {
        s = sp.stiff * dt * (d2 - sp.rest2) / (d2 + sp.rest2);
      } else {
        const len = Math.sqrt(d2) || 0.001;
        s = sp.stiff * (len - sp.restLen) * dt / len;
      }
      const sx = dx * s, sy = dy * s;
      pa.vx += sx * sp.wA; pa.vy += sy * sp.wA;
      pb.vx -= sx * sp.wB; pb.vy -= sy * sp.wB;
    }
  }

  PhysicsCounter.add('springsDue', n);
  if (solved) PhysicsCounter.add('springsSolved', solved);
}
