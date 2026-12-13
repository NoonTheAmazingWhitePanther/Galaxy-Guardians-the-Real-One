// → re_particles.md#file
// @role: loose particles, debris and burnt matter — classify once, batch through batchArcs, and gate burntWarm below camZoom 0.15 where nobody can see it anyway
import { hypot, lerp, clamp, PI2 } from '../core/co_math.js';
import { config } from '../core/co_config.js';
import { state, SUN } from '../core/co_state.js';
import { batchArcs } from './re_particle-management.js';
import { ThermalSystem } from '../heat/he_thermal-system.js';
import { DEFAULT_MATERIAL } from '../materials/ma_base-material.js';

export const ParticlesModule = {
  drawLoose: (ctx, camZoom) => {
    // → re_particles.md#drawloose
    if (camZoom < 0.05) return;

    const hot = [];               // → re_particles.md#hot
    const warm = [];               // → re_particles.md#warm
    const cool = new Map();      // → re_particles.md#cool
    const burnt = [];            // → re_particles.md#burnt
    const burntWarm = [];        // → re_particles.md#burntwarm

    for (const p of state.loose) {
      const life = Math.min(p.life, 1);
      const r = Math.max(0.01, config.PARTICLE_R * life);
      // → re_particles.md#thermal-sync
      // p.heat is Celsius now (thermal-sync, pt_loose.js) — every threshold
      // below reads mf (fraction of the way to this particle's own melting
      // point), never raw p.heat. Loose particles carry material forward
      // from whatever body they detached from, DEFAULT_MATERIAL otherwise.
      const mf = ThermalSystem.meltFraction(p.heat, p.material || DEFAULT_MATERIAL);

      if (p.isBurnt) {
        if (mf > 0.5) burntWarm.push({ x: p.x, y: p.y, r, mf });
        else burnt.push({ x: p.x, y: p.y, r });
      } else if (mf > 0.6) {
        hot.push({ x: p.x, y: p.y, r });
      } else if (mf > 0.3) {
        warm.push({ x: p.x, y: p.y, r });
      } else {
        const key = p.pal.gc;
        if (!cool.has(key)) cool.set(key, []);
        cool.get(key).push({ x: p.x, y: p.y, r });
      }
    }

    ctx.shadowBlur = 0;
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = "rgba(255,220,80,1)";
    batchArcs(ctx, hot);

    ctx.globalAlpha = 0.85;
    ctx.fillStyle = "rgba(255,100,30,1)";
    batchArcs(ctx, warm);

    ctx.globalAlpha = 0.8;
    for (const [gc, items] of cool) {
      if (!items.length) continue;
      ctx.fillStyle = `rgba(${gc},1)`;
      batchArcs(ctx, items);
    }

    ctx.globalAlpha = 0.85;
    ctx.fillStyle = "rgba(30,15,8,1)";
    batchArcs(ctx, burnt);

    if (camZoom >= 0.15 && burntWarm.length) {
      const highHeat = [];     // → re_particles.md#highheat
      const mediumHeat = [];   // → re_particles.md#mediumheat
      const lowHeat = [];      // → re_particles.md#lowheat

      for (const { x, y, r, mf } of burntWarm) {
        const item = { x, y, r };
        if (mf >= 0.7) {
          highHeat.push({ ...item, mf });
        } else if (mf >= 0.4) {
          mediumHeat.push(item);
        } else {
          lowHeat.push(item);
        }
      }

      for (const { x, y, r, mf } of highHeat) {
        const intensity = Math.min(mf, 1);
        const red = Math.floor(lerp(150, 180, intensity));
        const green = Math.floor(lerp(40, 60, intensity));
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = `rgba(${red},${green},15,1)`;
        ctx.beginPath(); ctx.arc(x, y, r, 0, PI2); ctx.fill();
      }

      if (mediumHeat.length) {
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = 'rgba(120,35,15,1)';
        batchArcs(ctx, mediumHeat);
      }

      if (lowHeat.length) {
        ctx.globalAlpha = 0.8;
        ctx.fillStyle = 'rgba(80,20,10,1)';
        batchArcs(ctx, lowHeat);
      }
    }

    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  }
};
