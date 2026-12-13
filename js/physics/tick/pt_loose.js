// → pt_loose.md#file
// @role: THE LOOSE MATTER TICK — heat, decay, sun and body gravity for every free particle, with a hard survivor cap so a debris storm cannot own the frame

import { config } from '../../core/co_config.js';
import { state, SUN, sunGravMult } from '../../core/co_state.js';
import { PhysicsCounter } from '../../debug/de_physics-counter.js';
import { GravityField } from '../maps/dynamic/ma_gravity-field.js';
import { BurnMap } from '../../heat/maps/dynamic/ma_burn-map.js';
import { LooseFields } from '../../core/maps/ma_map-rule.js';
import { MsProbe } from '../../core/co_ms-probe.js';
import { resetGravityPathMix } from './pt_gravity.js';
import { ThermalSystem } from '../../heat/he_thermal-system.js';
import { DEFAULT_MATERIAL } from '../../materials/ma_base-material.js';

const MAX_SURVIVORS = 350;
const HARD_CAP_AT   = 400;

// → pt_loose.md#tickloose
export function tickLoose(dt) {
  const probe = MsProbe.enabled && !GravityField.ghostMode;   // → pt_loose.md#probe
  if (!GravityField.ghostMode) resetGravityPathMix();
  const t0 = probe ? performance.now() : 0;

  const gravConst = config.GRAV_CONST;
  const sunMass = SUN.mass, sunX = SUN.x, sunY = SUN.y;
  const sunGrav = sunGravMult;
  const bodies = state.bodies;

  const looseArr = state.loose;
  const survivors = [];
  const hardCap = looseArr.length > HARD_CAP_AT;

  BurnMap.update(SUN, state.novas || [], state.supernovas || []);

  const paint = LooseFields.enabled && !GravityField.ghostMode;
  if (paint) LooseFields.clear();

  for (let li = looseArr.length - 1; li >= 0; li--) {
    const lp = looseArr[li];
    if (lp.life <= 0.02) continue;
    PhysicsCounter.add('looseTicked');
    if (hardCap && survivors.length >= MAX_SURVIVORS) break;

    // → pt_loose.md#thermal-sync
    // Was its own independent 0..1 accumulator reading BurnMap directly —
    // a fourth heat producer, unrelated to what body-owned particles do.
    // Loose particles now read the same ThermalSystem, keyed off whatever
    // material they carried over from the body they detached from
    // (DEFAULT_MATERIAL for anything with no lineage, e.g. nova debris).
    // Same rules unless declared otherwise, per the ruling.
    const material = lp.material || DEFAULT_MATERIAL;
    const ambientC = ThermalSystem.ambientC(lp.x, lp.y);
    const mf = ThermalSystem.meltFraction(ambientC, material);
    const inBurnZone = mf > 0.1;
    const inCritical = ambientC >= material.vaporPoint;

    if (!lp.isBurnt && mf > 0.7 && !inBurnZone) {
      lp.isBurnt = true;
      lp.burnedAt = performance.now();
    }
    if (inCritical) continue;

    if (lp.isBurnt && inBurnZone) {
      // → pt_loose.md#hot-branch-decay
      // Was *2.5 — the fastest decay in the file, running exactly while
      // this particle is also being nudged toward the sun. Life almost
      // always hit zero before position did; "absorbed into the sun" was
      // actually "died mid-flight, looked similar." Still a clock, not
      // arrival (that's the Option A this wasn't) — just a slower one, so
      // debris visibly closes most of the distance before it runs out.
      // Not measured against the pull force below; if the POCO shows it's
      // still racing, this number moves again.
      lp.life -= lp.meltRate * dt * 0.6;
      const sdx = sunX - lp.x, sdy = sunY - lp.y;
      const sd = Math.sqrt(sdx * sdx + sdy * sdy) + 0.1;
      const escapeFactor = lp.detachSpeed / 15;
      lp.vx += (sdx / sd) * escapeFactor * 0.3 * dt;
      lp.vy += (sdy / sd) * escapeFactor * 0.3 * dt;
    } else if (mf > 0.7) {
      lp.life -= (lp.decay + 0.012) * dt;
    } else if (lp.isBurnt) {
      lp.life -= lp.decay * dt;
    } else {
      lp.life -= (lp.decay + 0.008) * dt;
    }

    if (lp.isBurnt) {
      lp.vx += (Math.random() - 0.5) * 0.1 * dt;
      lp.vy += (Math.random() - 0.5) * 0.1 * dt;
    }

    const sdx = sunX - lp.x, sdy = sunY - lp.y;
    const sd2 = sdx * sdx + sdy * sdy;
    const sd = Math.sqrt(sd2) + 0.1;
    const sf = gravConst * sunMass * sunGrav / (sd2 + 500) * 0.04;
    lp.vx += sdx / sd * sf * dt;
    lp.vy += sdy / sd * sf * dt;

    for (let bi = 0; bi < bodies.length; bi++) {
      const b = bodies[bi];
      const dx = b.cx - lp.x, dy = b.cy - lp.y;
      const d2 = dx * dx + dy * dy;
      if (d2 > b.mass * 8000) continue;
      const d = Math.sqrt(d2) + 0.1;
      const f = gravConst * b.mass * 0.06 / (d2 + 150);
      lp.vx += dx / d * f * dt;
      lp.vy += dy / d * f * dt;
    }

    lp.vx *= 0.995;
    lp.vy *= 0.995;
    lp.x += lp.vx * dt;
    lp.y += lp.vy * dt;

    // → pt_loose.md#thermal-sync-final
    // Recompute at the post-movement position, same as before — was two
    // hand-tuned lerp rates (0.015/0.02) on the old 0..1 scale; now the
    // same stepParticleHeat every body-owned particle uses. Burnt embers
    // keep a lingering-glow floor instead of going stone cold — a real,
    // disclosed placeholder (30% of the way to melting), not measured.
    const ambientC2 = ThermalSystem.ambientC(lp.x, lp.y);
    ThermalSystem.stepParticleHeat(lp, ambientC2, material, dt);
    if (lp.isBurnt) {
      const emberFloor = material.meltPoint * 0.3;
      if (lp.heat < emberFloor) lp.heat = emberFloor;
    }

    survivors.push(lp);
    if (paint) LooseFields.mark(lp.x, lp.y, 1);
  }

  state.loose = survivors;
  if (probe) MsProbe.record('physics.tick.loose', performance.now() - t0);
}
