// → ph_tick.md#file
// @role: THE PHYSICS TICK, as a conductor — substep order, the world constants each phase reads, and one named bracket per phase. The work itself lives in tick/

import { config } from '../core/co_config.js';
import { state, SUN, sunGravMult } from '../core/co_state.js';
import { interBodyCollisions, looseVsPlanets } from './ph_collisions.js';
import { PhysicsCounter } from '../debug/de_physics-counter.js';
import { GravityField } from './maps/dynamic/ma_gravity-field.js';
import { SunGravMap } from './maps/static/ma_sun-grav-map.js';
import { TweenGovernor } from '../core/governors/go_tween-governor.js';
import { BurningParticles } from '../rendering/effects/ef_burning-particles.js';
import { BurningSystem } from '../heat/he_burning-system.js';
import { Dormancy } from '../core/co_dormancy.js';
import { ManualOverrides, PhysicsGov } from '../core/co_governor.js';
import { BodyFields, ForceField } from '../core/maps/ma_map-rule.js';
import { FutureCache } from '../core/co_future-cache.js';
import { Nova } from '../rendering/effects/ef_nova.js';

import { phaseOpen, phaseClose, lap } from './tick/pt_phase.js';
import { applyGravity, prepGhostFar, resetGravityPathMix, gravityPathMix } from './tick/pt_gravity.js';
import { updateCOM, integrateBody } from './tick/pt_integrate.js';
import { solveSprings } from './tick/pt_springs.js';
import { resolveCoastJumps } from './tick/pt_coast.js';
import { splitChangedBodies, compactDead } from './tick/pt_split.js';
import { mergePlanes } from './tick/pt_planes.js';
import { tickLoose } from './tick/pt_loose.js';

export { tickLoose, applyGravity, updateCOM, solveSprings, mergePlanes,
         resetGravityPathMix, gravityPathMix };

const _ffOut = { x: 0, y: 0 };   // → ph_tick.md#ffout

// → ph_tick.md#tickbodies
export function tickBodies(scaledDt) {
  if (!GravityField.ghostMode && ManualOverrides.get('physicsSubstepsLive', 1) >= 1) {
    const want = Math.max(1, Math.min(32, PhysicsGov.substeps | 0));
    if (want && want !== config.SUBSTEPS) config.SUBSTEPS = want;
  }

  const bodies = state.bodies;
  const numBodies = bodies.length;
  if (numBodies === 0) return;    // → ph_tick.md#numbodies

  phaseOpen();
  const dt = scaledDt / config.SUBSTEPS;

  BurningParticles.updateBurningPhysics(scaledDt);
  for (const body of bodies) {
    if (body.dead) continue;
    BurningSystem.updateBodyHeat(body);
    BurningSystem.onBurnStart(body);
  }
  lap('heat');

  const declaredDamping = config.DAMPING;
  const w = {
    gravConst: config.GRAV_CONST,
    sunMass: SUN.mass, sunX: SUN.x, sunY: SUN.y,
    sunGrav: sunGravMult,
    bodies, ffOut: _ffOut,
    damping: (declaredDamping !== 1 && ManualOverrides.get('physicsDampingPerTick', 1) >= 1)
      ? Math.pow(declaredDamping, 1 / Math.max(1, config.SUBSTEPS))
      : declaredDamping,
    sunSurfaceSq: SUN.radius * SUN.radius,
    burnZoneR: SUN.burnRadius,
    burnZoneSq: SUN.burnRadius * SUN.burnRadius,
    forceHot: false, ffScale: 1,
  };

  const nAlives = new Array(numBodies);

  for (let sub = 0; sub < config.SUBSTEPS; sub++) {
    w.forceHot = ForceField.hot;
    w.ffScale = 1;
    if (w.forceHot && GravityField.ghostMode) {
      w.ffScale = ForceField.ghostScale(FutureCache.bufferedAhead + 1);
      if (w.ffScale < 0.01) w.forceHot = false;
    }

    if (sub === 0) {
      for (let bi = 0; bi < numBodies; bi++) {
        let n = 0;
        const particles = bodies[bi].particles;
        for (let pi = 0; pi < particles.length; pi++) if (!particles[pi].dead) n++;
        nAlives[bi] = n || 1;
      }
      prepGhostFar(bodies, w.gravConst);
      // The sun map builds eight rows a tick and is read by every particle.
      // It runs whenever there is at least one body to read it, in real ticks
      // only — never gated on the probe. → ph_tick.md#sungravmap
      if (!GravityField.ghostMode) SunGravMap.update();
    }
    lap('prologue');

    for (let bi = 0; bi < numBodies; bi++) {
      const body = bodies[bi];
      if (TweenGovernor.shouldPause(body.id)) continue;
      const coastMult = Dormancy.coastMultiplier(body);
      if (coastMult === 0) continue;
      if (coastMult > 1 && sub === 0) {
        body._coastFromX = body.cx;
        body._coastFromY = body.cy;
        body._coastJump = true;
      }
      integrateBody(body, nAlives[bi], coastMult === 1 ? dt : dt * coastMult, w);
    }
    lap('motion');

    for (let bi = 0; bi < numBodies; bi++) {
      const body = bodies[bi];
      if (TweenGovernor.shouldPause(body.id)) continue;
      solveSprings(body, dt);
    }
    lap('springs');

    for (let bi = 0; bi < numBodies; bi++) {
      const body = bodies[bi];
      if (body.heat && body.heat > 0.5) BurningParticles.emit(body, dt);
    }
    lap('emit');

    if (sub === config.SUBSTEPS - 1) interBodyCollisions(scaledDt);
    lap('collisions');
  }

  for (let bi = 0; bi < numBodies; bi++) {
    if (TweenGovernor.shouldPause(bodies[bi].id)) continue;
    updateCOM(bodies[bi]);
  }
  BodyFields.tick(bodies);
  if (!GravityField.ghostMode) { ForceField.coolOne(); Nova.tickLife(); }
  lap('com');

  resolveCoastJumps(bodies, numBodies);
  lap('coast');

  splitChangedBodies(bodies, numBodies);
  compactDead(bodies, numBodies);
  lap('split');

  mergePlanes(bodies);
  lap('merge');

  if (state.loose.length >= 5) looseVsPlanets();
  lap('planets');

  phaseClose('physics.tick.');

  if (!GravityField.ghostMode) {
    const mix = gravityPathMix();
    for (const k in mix) if (mix[k]) PhysicsCounter.add(k, mix[k]);
  }
}
