// → fc_util.md#file
// @role: the cache's shared constants and helpers, lifted verbatim. A part of FutureCache, assembled by the barrel
import { state } from '../co_state.js';
import { tickBodies, tickLoose } from '../../physics/ph_tick.js';
import { GravityField } from '../../physics/maps/dynamic/ma_gravity-field.js';
import { AsteroidsModule } from '../../entities/en_asteroids.js';
import { QueOps } from '../co_que-ops.js';
import { PhysicsCounter } from '../../debug/de_physics-counter.js';
import { MsProbe } from '../co_ms-probe.js';
import { PhysicsGov, CacheGov, ManualOverrides } from '../co_governor.js';
import { config } from '../co_config.js';

// → fc_util.md#hard-cap
export const HARD_CAP = 4096;

// → fc_util.md#wrap-max
export const WRAP_MAX = 100000;

export function cloneBodies(bodies) {
  const out = new Array(bodies.length);
  for (let i = 0; i < bodies.length; i++) {
    const b = bodies[i];
    out[i] = {
      ...b,
      particles: b.particles.map(p => ({ ...p })),
      springs: b.springs.map(s => ({ ...s })),
    };
  }
  return out;
}
export function cloneLoose(loose) {
  return loose.map(p => ({ ...p }));
}
export function cloneAsteroids(asteroids) {
  return asteroids.map(a => ({ ...a }));
}

// → fc_util.md#pstride
export const PSTRIDE = 5;
