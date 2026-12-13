// → ef_burning-particles.md#file
// @role: loose particles emitted from burning planets, drifting toward the heat source. Emission starts at heat 0.5 and scales with it; burnt matter stays burnt

import { hypot } from '../../core/co_math.js';
import { state, SUN } from '../../core/co_state.js';
import { BurnMap } from '../../heat/maps/dynamic/ma_burn-map.js';

export const BurningParticles = {
  // → ef_burning-particles.md#burningparticles
  emit: (body, dt) => {
    if (!body || body.dead) return;
    if (!body.heat || body.heat < 0.5) return;   // → ef_burning-particles.md#emit

    const heat = Math.min(body.heat, 2.0);
    const emitRate = heat * 8;   // → ef_burning-particles.md#emitrate
    const toEmit = Math.floor(emitRate * dt);

    const particles = body.particles;
    if (!particles || particles.length === 0) return;

    const dxSun = SUN.x - body.cx;
    const dySun = SUN.y - body.cy;
    const sunDist = hypot(dxSun, dySun);
    const sunDirX = dxSun / (sunDist + 0.1);
    const sunDirY = dySun / (sunDist + 0.1);

    for (let i = 0; i < toEmit; i++) {
      const sourceP = particles[Math.floor(Math.random() * particles.length)];
      if (!sourceP || sourceP.dead) continue;

      const loosePi = state.loose.length;
      if (loosePi >= state.vault.length) break;

      const loose = state.vault[loosePi];
      state.loose.push(loose);

      loose.x = sourceP.x;
      loose.y = sourceP.y;
      loose.mass = 0.3;
      loose.dead = false;
      loose.isBurnt = true;
      loose.heat = heat * 0.8;
      loose.pal = sourceP.pal;
      loose.material = body.material;   // → ef_burning-particles.md#material-gap — was missing entirely; loose particles carry material now

      const outwardAngle = Math.atan2(loose.y - body.cy, loose.x - body.cx);
      const outwardX = Math.cos(outwardAngle);
      const outwardY = Math.sin(outwardAngle);

      loose.vx = body.vx * 0.7 + outwardX * (2 + heat * 3) + sunDirX * heat * 2;
      loose.vy = body.vy * 0.7 + outwardY * (2 + heat * 3) + sunDirY * heat * 2;

      loose.vx += (Math.random() - 0.5) * heat * 2;
      loose.vy += (Math.random() - 0.5) * heat * 2;
    }
  },

  updateBurningPhysics: (dt) => {
    const gravConst = 120;
    const sunMass = SUN.mass;
    const sunX = SUN.x;
    const sunY = SUN.y;

    for (let i = 0; i < state.loose.length; i++) {
      const lp = state.loose[i];
      if (!lp.isBurnt) continue;
      if (lp.dead) continue;

      // → ef_burning-particles.md#updateburningphysics
      const dx = sunX - lp.x;
      const dy = sunY - lp.y;
      const d2 = dx * dx + dy * dy;
      const d = Math.sqrt(d2) + 0.1;
      const f = (gravConst * sunMass * 0.1) / (d2 + 300);   // → ef_burning-particles.md#f
      lp.vx += (dx / d) * f * dt;
      lp.vy += (dy / d) * f * dt;

      lp.heat = Math.max(0, lp.heat - 0.01 * dt);

      if (lp.heat <= 0) {
        lp.isBurnt = false;
      }

      lp.vx *= 0.992;
      lp.vy *= 0.992;

      if (d < SUN.burnRadius) {
        lp.dead = true;
      }
    }
  }
};
