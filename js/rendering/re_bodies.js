// → re_bodies.md#file
// @role: the soft bodies — hull, springs, particles, atmosphere. Every createRadialGradient sits behind a finite guard, because one NaN coordinate throws IndexSizeError and takes the frame with it
import { hypot, lerp, clamp, convexHull, PI2 } from '../core/co_math.js';
import { config } from '../core/co_config.js';
import { state, SUN, DYING_FRAMES } from '../core/co_state.js';
import { AnimOps } from '../core/co_anim-ops.js';
import { CameraModule } from '../camera/ca_camera.js';
import { renderParticles } from './re_particle-management.js';
import { ThermalSystem } from '../heat/he_thermal-system.js';
import { DotAtlasRenderer } from './re_dot-atlas-renderer.js';
import { HeatSparkles } from './effects/ef_heat-sparkles.js';
import { AshOverlay } from './effects/ef_ash-overlay.js';
import { BodyGlowBake } from './effects/ef_body-glow-bake.js';
import { BodyCull } from './re_cull.js';

export const BodiesModule = {
  // → re_bodies.md#drawbodies
  // THE REGION SET ARRIVES AS AN ARGUMENT, never as a second Partial.rects()
  // call. One producer (re_renderer), four readers; under NOISE a second call
  // would return different regions and the cull would judge the wrong rects.
  drawBodies: (ctx, regions = null) => {
    const cam = CameraModule.cam;
    const w = CameraModule.width, h = CameraModule.height;
    BodyCull.reset();
    for (const b of state.bodies) {
      if (b.dead) continue;
      if (!BodyCull.shouldDraw(b, regions, cam, w, h)) continue;
      BodiesModule.drawBody(ctx, b);
    }
  },

  drawBody: (ctx, body) => {
    const { particles: ps, springs: ss, pal } = body;

    // → re_bodies.md#dying-fade
    // A DYING BODY HAS NO HULL LEFT TO DRAW. By the time body._dying is set,
    // alive particles are already under what buildHull needs below — that's
    // what triggered it. This is the one visible span between "still there"
    // and gone; melt.${body.id}'s own AnimOps index drives it, nothing here
    // computes a second copy of the timing.
    if (body._dying) {
      const idx = AnimOps.index(`melt.${body.id}`);
      const t = Math.min(1, idx / Math.max(1, DYING_FRAMES - 1));
      const r = (body._dyingRadius ?? body.radius) * (1 - t);
      if (r > 0.5 && Number.isFinite(body.cx) && Number.isFinite(body.cy)) {
        const gc = (pal && pal.gc) ? pal.gc : '255,140,50';
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - t);
        const grad = ctx.createRadialGradient(body.cx, body.cy, 0, body.cx, body.cy, r);
        grad.addColorStop(0, `rgba(${gc},0.9)`);
        grad.addColorStop(1, `rgba(${gc},0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(body.cx, body.cy, r, 0, PI2);
        ctx.fill();
        ctx.restore();
      }
      return;
    }

    // → re_bodies.md#drawbody
    let _alive = null, _hull = null, _hullBuilt = false;
    const buildHull = () => {
      if (_hullBuilt) return _hull;
      _hullBuilt = true;
      _alive = ps.filter(p => !p.dead);
      const h = convexHull(_alive);
      _hull = (h && h.length >= 3) ? h : null;
      return _hull;
    };

    let aliveCount = 0;
    for (let i = 0; i < ps.length; i++) if (!ps[i].dead) aliveCount++;
    if (aliveCount < 3) return;

    if (!Number.isFinite(body.cx) || !Number.isFinite(body.cy)) return;

    const drawNormal = (targetCtx = ctx) => {
      const hull = buildHull();
      if (!hull) return;
      const alive = _alive;
      // → re_bodies.md#thermal-sync
      // Was a raw sun-distance calculation independent of BurnMap, body.heat
      // AND p.heat — a third, unsynced producer. Now reads the same field
      // every particle reads, through the same meltFraction conversion.
      // The corona pulse flourish is kept; only the source changed.
      const material = body.material;
      const ambientC = ThermalSystem.ambientC(body.cx, body.cy);
      let burnFactor = clamp(ThermalSystem.meltFraction(ambientC, material), 0, 1);
      burnFactor *= (0.9 + 0.1 * Math.sin(SUN.coronaTime * 15));
      burnFactor = clamp(burnFactor, 0, 1);

      // → re_bodies.md#drawnormal
      targetCtx.beginPath();
      targetCtx.moveTo(hull[0].x, hull[0].y);
      for (let i = 1; i < hull.length; i++) targetCtx.lineTo(hull[i].x, hull[i].y);
      targetCtx.closePath();
      if (!BodyGlowBake.drawFill(targetCtx, body.cx, body.cy, body.radius, pal)) {
        const gr = targetCtx.createRadialGradient(body.cx, body.cy, 0, body.cx, body.cy, body.radius);
        gr.addColorStop(0, pal.hi + 'dd'); gr.addColorStop(0.35, pal.mid + 'cc');
        gr.addColorStop(0.75, pal.lo + 'bb'); gr.addColorStop(1, pal.lo + '44');
        targetCtx.fillStyle = gr; targetCtx.fill();
      }

      if (burnFactor > 0.05) {
        if (!BodyGlowBake.drawBurn(targetCtx, body.cx, body.cy, body.radius, burnFactor)) {
          const burnGrad = targetCtx.createRadialGradient(body.cx, body.cy, 0, body.cx, body.cy, body.radius * 1.1);
          burnGrad.addColorStop(0, `rgba(255,240,100,${burnFactor * 0.7})`);
          burnGrad.addColorStop(0.4, `rgba(220,60,10,${burnFactor * 0.8})`); burnGrad.addColorStop(0.8, `rgba(30,5,0,${burnFactor * 0.9})`);
          burnGrad.addColorStop(1, `rgba(0,0,0,${burnFactor * 0.95})`);
          targetCtx.fillStyle = burnGrad; targetCtx.fill();
        }
      }

      if (burnFactor > 0.1) {
        targetCtx.save();
        targetCtx.globalCompositeOperation = 'lighter';
        targetCtx.strokeStyle = `rgba(255,120,20,${burnFactor * 0.9})`;
        targetCtx.lineWidth = (2 + burnFactor * 2) / CameraModule.cam.zoom;
        targetCtx.stroke();
        if (burnFactor > 0.2) {
          targetCtx.shadowBlur = 15 + burnFactor * 20;
          targetCtx.shadowColor = `rgba(255,80,20,${burnFactor * 0.7})`;
          targetCtx.strokeStyle = `rgba(255,100,30,${burnFactor * 0.5})`;
          targetCtx.lineWidth = (3 + burnFactor * 3) / CameraModule.cam.zoom;
          targetCtx.stroke();
          targetCtx.shadowBlur = 0;
        }
        targetCtx.restore();
      } else {
        targetCtx.strokeStyle = `rgba(${pal.gc},.35)`;
        targetCtx.lineWidth = 1.5 / CameraModule.cam.zoom;
        targetCtx.stroke();
      }

      targetCtx.globalAlpha = 0.08;
      targetCtx.strokeStyle = `rgba(${pal.gc},.9)`;
      targetCtx.lineWidth = 0.8 / CameraModule.cam.zoom;
      targetCtx.beginPath();
      for (const sp of ss) {
        if (sp.broken) continue;
        const pa = ps[sp.a], pb = ps[sp.b];
        if (pa.dead || pb.dead) continue;
        if (hypot(pb.x - pa.x, pb.y - pa.y) / sp.restLen < 1.1) continue;
        targetCtx.moveTo(pa.x, pa.y); targetCtx.lineTo(pb.x, pb.y);
      }
      targetCtx.stroke();
      targetCtx.globalAlpha = 1;

      renderParticles(targetCtx, alive, pal, burnFactor, config.PARTICLE_R, lerp, material ? material.meltPoint : undefined);

      if (body.heat && body.heat > 0.1) {
        AshOverlay.draw(targetCtx, body, body.heat);
      }

      const auraRadius = body.radius * 1.6;
      if (!BodyGlowBake.drawAura(targetCtx, body.cx, body.cy, auraRadius, body.pal.hi, body.pal.lo)) {
        const auraGrad = targetCtx.createRadialGradient(
          body.cx, body.cy, body.radius * 0.01,
          body.cx, body.cy, auraRadius * 1.1
        );
        targetCtx.save();
        auraGrad.addColorStop(0, body.pal.hi + '66');
        auraGrad.addColorStop(0.5, body.pal.lo + '33');
        auraGrad.addColorStop(1, body.pal.lo + '00');
        targetCtx.fillStyle = auraGrad;
        targetCtx.beginPath();
        targetCtx.arc(body.cx, body.cy, auraRadius, 0, Math.PI * 2);
        targetCtx.fill();
        targetCtx.restore();
      }

      if (body.heat && body.heat > 0.3) {
        HeatSparkles.draw(targetCtx, body, body.heat);
      }
    };

    DotAtlasRenderer.draw(ctx, body, drawNormal);
  }
};
