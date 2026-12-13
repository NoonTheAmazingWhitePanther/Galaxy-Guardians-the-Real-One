// → ph_collisions.md#file
// @role: spatial hashing and collision resolution — inter-body and loose-vs-planet. Every particle read from a cell array is guarded, mass validated before division, impulse NaN-checked
import { hypot, clamp, rnd, rndR } from '../core/co_math.js';
import { config } from '../core/co_config.js';
import { state } from '../core/co_state.js';
import { PhysicsCounter } from '../debug/de_physics-counter.js';
import { GravityField } from './maps/dynamic/ma_gravity-field.js';
import { CollisionFields, ImpactField } from '../core/maps/ma_map-rule.js';
import { COLLISION_HEAT_C, ThermalSystem } from '../heat/he_thermal-system.js';
import { DEFAULT_MATERIAL } from '../materials/ma_base-material.js';
import { addNova } from './ph_creation.js';

// → ph_collisions.md#pairsoft
const _pairSoft = (A, B) => {
  const total = config.PLANE_MERGE_SOFT || 45;
  if (!(A.mergeSoft > 0) && !(B.mergeSoft > 0)) return 1;
  const sa = A.mergeSoft > 0 ? 1 - A.mergeSoft / total : 1;
  const sb = B.mergeSoft > 0 ? 1 - B.mergeSoft / total : 1;
  const t = Math.max(0, Math.min(sa, sb));
  return t * t * (3 - 2 * t);
};

// → ph_collisions.md#grid
const _grid = new Map();
const _cellPool = [];
const _cellPoolSize = 256;

// → ph_collisions.md#i
for (let i = 0; i < _cellPoolSize; i++) {
  _cellPool.push([]);
}

// → ph_collisions.md#cpairstested
let _cPairsTested = 0, _cPairsNear = 0, _cTested = 0, _cTunnelRisk = 0;

export const interBodyCollisions = (checkDt = 0) => {
  const bodies = state.bodies;
  const numBodies = bodies.length;
  if (numBodies < 2) return;

  const collisionR = config.COLLISION_R;
  const cellSize = collisionR * 2;
  const invCellSize = 1 / cellSize;
  const collisionRSq = collisionR * collisionR;

  // → ph_collisions.md#interbodycollisions
  const _count = PhysicsCounter.active();
  const _tunnelOn = _count && checkDt > 0;
  const _dt2 = checkDt * checkDt;
  _cPairsTested = _cPairsNear = _cTested = _cTunnelRisk = 0;

  for (let bi = 0; bi < numBodies; bi++) {
    const A = bodies[bi];
    for (let bj = bi + 1; bj < numBodies; bj++) {
      const B = bodies[bj];
      if ((A.plane | 0) !== (B.plane | 0)) continue;
      if (_count) _cPairsTested++;
      const cdx = A.cx - B.cx, cdy = A.cy - B.cy;
      const cd2 = cdx * cdx + cdy * cdy;
      const thresh = A.radius + B.radius + collisionR * 4;
      if (cd2 > thresh * thresh) continue;
      if (_count) _cPairsNear++;

      const soft = _pairSoft(A, B);    // → ph_collisions.md#soft
      let pairImpulse = 0;             // → ph_collisions.md#pairimpulse

      _grid.clear();
      let poolIdx = 0;

      const addParticle = (p, tag) => {
        const gx = (p.x * invCellSize) | 0;
        const gy = (p.y * invCellSize) | 0;
        // → ph_collisions.md#addparticle
        const key = ((gx * 73856093) ^ (gy * 19349663)) | 0;

        let cell = _grid.get(key);
        if (!cell) {
          cell = _cellPool[poolIdx++];
          if (!cell) {
            cell = [];
            _cellPool.push(cell);
          }
          cell.length = 0;
          _grid.set(key, cell);
        }
        cell.push(p, tag);
      };

      const aParticles = A.particles;
      for (let i = 0; i < aParticles.length; i++) {
        const p = aParticles[i];
        if (!p.dead) addParticle(p, 0);
      }

      const bParticles = B.particles;
      for (let i = 0; i < bParticles.length; i++) {
        const p = bParticles[i];
        if (!p.dead) addParticle(p, 1);
      }

      for (const cell of _grid.values()) {
        const len = cell.length;
        if (len < 4) continue;

        for (let i = 0; i < len; i += 2) {
          const pa = cell[i];
          if (!pa || cell[i + 1] !== 0) continue;

          for (let j = 0; j < len; j += 2) {
            if (cell[j + 1] !== 1) continue;
            const pb = cell[j];
            if (!pb) continue;

            const dx = pb.x - pa.x, dy = pb.y - pa.y;
            const d2 = dx * dx + dy * dy;
            if (_count) _cTested++;
            if (d2 >= collisionRSq) {
              if (_tunnelOn) {
                const rvx = pa.vx - pb.vx, rvy = pa.vy - pb.vy;
                if ((rvx * rvx + rvy * rvy) * _dt2 > d2) _cTunnelRisk++;
              }
              continue;
            }

            const d = Math.sqrt(d2) || 0.001;
            const nx = dx / d, ny = dy / d;
            const ov = (collisionR - d) * soft;    // → ph_collisions.md#ov
            const ma = pa.mass, mb = pb.mass;
            const mt = ma + mb;

            if (mt <= 0 || !Number.isFinite(mt)) continue;

            pa.x -= nx * ov * (mb / mt); pa.y -= ny * ov * (mb / mt);
            pb.x += nx * ov * (ma / mt); pb.y += ny * ov * (ma / mt);

            const vn = (pa.vx - pb.vx) * nx + (pa.vy - pb.vy) * ny;
            if (vn < 0) {
              const denom = (1 / ma + 1 / mb);
              if (denom <= 0 || !Number.isFinite(denom)) continue;
              const jVal = -(1.35) * vn * soft / denom;   // → ph_collisions.md#jval
              PhysicsCounter.add('collisionsResolved');
              pairImpulse += Math.abs(jVal);
              GravityField.noteCollision(pa.x, pa.y, 1);
              pa.vx += jVal * nx / ma; pa.vy += jVal * ny / ma;
              pb.vx -= jVal * nx / mb; pb.vy -= jVal * ny / mb;
              const h = Math.min(0.4, Math.abs(vn) * 0.12) * soft;
              // → ph_collisions.md#thermal-sync — Celsius now, no cap; ambientC pulls it back down if not sustained
              pa.heat += h * COLLISION_HEAT_C;
              pb.heat += h * COLLISION_HEAT_C;
            }
          }
        }
      }

      if (pairImpulse > 0) {
        const mx = (A.cx + B.cx) * 0.5, my = (A.cy + B.cy) * 0.5;
        CollisionFields.mark(mx, my, 1);
        ImpactField.pulse(mx, my, Math.min(10, pairImpulse * 0.01));
      }
    }
  }

  if (_count) {
    PhysicsCounter.add('collisionPairsTested', _cPairsTested);
    PhysicsCounter.add('collisionPairsNear',   _cPairsNear);
    PhysicsCounter.add('collisionsTested',     _cTested);
    if (_tunnelOn) PhysicsCounter.add('collisionsTunnelRisk', _cTunnelRisk);
  }
};

export const looseVsPlanets = () => {
  const MAX_CHECKS = 250;
  const looseArr = state.loose;
  const looseLen = looseArr.length;
  const step = looseLen > MAX_CHECKS ? Math.floor(looseLen / MAX_CHECKS) : 1;
  const looseHitR = config.LOOSE_HIT_R;
  const looseHitR15 = looseHitR * 1.5;
  const looseHitR25 = looseHitR * 2.5;

  for (let li = looseLen - 1; li >= 0; li -= step) {
    const lp = looseArr[li];
    if (!lp || lp.life <= 0.1) continue;

    const bodies = state.bodies;
    for (let bi = 0; bi < bodies.length; bi++) {
      const body = bodies[bi];
      if ((lp.plane | 0) !== (body.plane | 0)) continue;    // → ph_collisions.md#loosevsplanets
      const bdx = body.cx - lp.x, bdy = body.cy - lp.y;
      const bd2 = bdx * bdx + bdy * bdy;
      const thresh = body.radius + looseHitR25;
      if (bd2 > thresh * thresh) continue;

      let nearP = null, nearD2 = Infinity;
      const bpArr = body.particles;
      for (let pi = 0; pi < bpArr.length; pi++) {
        const bp = bpArr[pi];
        if (!bp || bp.dead) continue;
        const d2 = (bp.x - lp.x) ** 2 + (bp.y - lp.y) ** 2;
        if (d2 < nearD2) { nearD2 = d2; nearP = bp; }
      }

      if (!nearP) continue;
      const nearD = Math.sqrt(nearD2);
      if (nearD > looseHitR15) continue;

      const dx = nearP.x - lp.x, dy = nearP.y - lp.y;
      const d = hypot(dx, dy) || 0.001;
      const nx = dx / d, ny = dy / d;
      const vn = (lp.vx - nearP.vx) * nx + (lp.vy - nearP.vy) * ny;

      if (Math.abs(vn) < 1.5) {
        nearP.vx += lp.vx * lp.mass / nearP.mass * 0.5;
        nearP.vy += lp.vy * lp.mass / nearP.mass * 0.5;
        nearP.heat += 0.4 * COLLISION_HEAT_C;   // → ph_collisions.md#thermal-sync — nearP is body-owned, Celsius now
        GravityField.noteCollision(lp.x, lp.y, 0);
        lp.life = 0;
        // → ph_collisions.md#tiny-nova
        // Was a single bare flash, gated on raw lp.heat > 0.4 — a leftover
        // from the old 0..1 scale. lp.heat is Celsius now (thermal-sync,
        // pt_loose.js), so the gate reads meltFraction against the material
        // the particle actually carries, same as everything else this
        // session. addNova is the same multi-layer burst every other nova
        // uses, just small — "little tiny novas," not a new effect.
        {
          const mat = lp.material || DEFAULT_MATERIAL;
          if (ThermalSystem.meltFraction(lp.heat, mat) > 0.4) {
            addNova(lp.x, lp.y, 3, lp.pal.gc);
          }
        }
        break;
      } else if (vn > 0) {
        lp.x -= nx * (looseHitR - nearD) * 0.95;
        lp.y -= ny * (looseHitR - nearD) * 0.95;
        const ma = lp.mass, mb = nearP.mass;
        const denom = (1 / ma + 1 / mb);
        if (denom <= 0 || !Number.isFinite(denom)) continue;
        const j = -(1 + 0.45) * vn / denom;
        PhysicsCounter.add('collisionsResolved');
        GravityField.noteCollision(lp.x, lp.y, 0);
        lp.vx -= j * nx / ma; lp.vy -= j * ny / ma;
        nearP.vx += j * nx / mb; nearP.vy += j * ny / mb;
        const h = clamp(Math.abs(vn) * 0.12, 0, 1);
        lp.heat = Math.min(1, lp.heat + h);          // loose debris — old 0-1 cosmetic scale, unchanged
        nearP.heat += h * COLLISION_HEAT_C;           // → ph_collisions.md#thermal-sync — body-owned, Celsius

        if (Math.abs(vn) > 3 && looseArr.length < 380) {
          for (let k = 0; k < 2; k++) {
            const a = Math.atan2(-ny, -nx) + (rnd() - 0.5) * 1.0;
            const s = rnd() * Math.abs(vn) * 0.25 + 0.2;
            looseArr.push({
              x: lp.x, y: lp.y,
              vx: Math.cos(a) * s, vy: Math.sin(a) * s,
              mass: lp.mass * 0.08, pal: lp.pal, material: lp.material,
              plane: lp.plane | 0,
              heat: (lp.material || DEFAULT_MATERIAL).vaporPoint * 0.9, life: 0.3, decay: 0.06,
              isBurnt: false, burnedAt: 0,
              meltRate: rndR(0.002, 0.006),
              detachSpeed: rndR(6, 12),
              birthTime: performance.now()
            });
          }
        }
        break;
      }
    }
  }
};
