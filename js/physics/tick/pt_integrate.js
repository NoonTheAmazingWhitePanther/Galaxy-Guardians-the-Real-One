// → pt_integrate.md#file
// @role: THE MOTION PASS — one call per body per substep: gravity, force field, the integrator and the sun burn, in a single walk of the particle list

import { PhysicsCounter } from '../../debug/de_physics-counter.js';
import { ForceField } from '../../core/maps/ma_map-rule.js';
import { applyGravity } from './pt_gravity.js';
import { ThermalSystem } from '../../heat/he_thermal-system.js';

// → pt_integrate.md#updatecom
export function updateCOM(body) {
  let sx = 0, sy = 0, sm = 0;
  const particles = body.particles;
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    if (p.dead) continue;
    sx += p.x * p.mass;
    sy += p.y * p.mass;
    sm += p.mass;
  }
  if (sm > 0) {
    const newCx = sx / sm;
    const newCy = sy / sm;
    if (Number.isFinite(newCx) && Number.isFinite(newCy)) {
      body.cx = newCx;
      body.cy = newCy;
      body.mass = sm;
    }
  }
}

// → pt_integrate.md#integratebody
export function integrateBody(body, na, bodyDt, w) {
  const particles = body.particles;
  const gravConst = w.gravConst, sunMass = w.sunMass;
  const sunX = w.sunX, sunY = w.sunY;
  const bodies = w.bodies, sunGrav = w.sunGrav, damping = w.damping;
  const forceHot = w.forceHot, ffScale = w.ffScale, ffOut = w.ffOut;
  const sunSurfaceSq = w.sunSurfaceSq;

  for (let pi = 0; pi < particles.length; pi++) {
    const p = particles[pi];
    if (p.dead) continue;
    PhysicsCounter.add('particlesIntegrated');

    applyGravity(p, na, gravConst, sunMass, sunX, sunY, bodies, sunGrav);

    if (forceHot && ForceField.absorbInto(p.x, p.y, ffOut)) {
      p.fx += ffOut.x * p.mass * ffScale;
      p.fy += ffOut.y * p.mass * ffScale;
    }

    p.vx = (p.vx + (p.fx / p.mass) * bodyDt) * damping;
    p.vy = (p.vy + (p.fy / p.mass) * bodyDt) * damping;
    p.x += p.vx * bodyDt;
    p.y += p.vy * bodyDt;
    p.fx = 0;
    p.fy = 0;

    const dx = sunX - p.x, dy = sunY - p.y;
    const sd2 = dx * dx + dy * dy;

    // → pt_integrate.md#thermal-sync
    // SINGLE PRODUCER. p.heat now IS ambient Celsius at this particle's own
    // world position, approached via the body's Material.specificHeat — not
    // a flat accumulator on an unnamed scale. Reading BurnMap here, instead
    // of raw sun-distance, means nova/supernova heat can now structurally
    // kill a particle, not just tint it — a real, disclosed behavior change.
    const ambientC = ThermalSystem.ambientC(p.x, p.y);
    ThermalSystem.stepParticleHeat(p, ambientC, body.material, bodyDt);

    const vaporPoint = body.material ? body.material.vaporPoint : 1200;
    if (sd2 < sunSurfaceSq || p.heat >= vaporPoint) {
      p.dead = true;
      body._burnDied = true;
    }
  }
}
