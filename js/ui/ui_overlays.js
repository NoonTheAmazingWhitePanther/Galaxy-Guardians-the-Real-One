// → ui_overlays.md#file
// @role: the charge indicator, orbit preview, fps readout and spawn helpers — the overlays drawn above the world
import { hypot, clamp, lerp, PI2 } from '../core/co_math.js';
import { config } from '../core/co_config.js';
import { CONFIG } from '../config/cf_config-index.js';
import { state, SUN, sunGravMult, physSpeed } from '../core/co_state.js';
import { MATERIALS } from '../materials/ma_base-material.js';
import { makeBody, estimateParticleCount } from '../physics/ph_creation.js';
import { CameraModule } from '../camera/ca_camera.js';
import { FutureCache } from '../core/co_future-cache.js';
import { TrajectoryPreview } from '../debug/de_trajectory-preview.js';
import { DEBUG_STATE } from '../debug/de_state.js';

export const OverlaysModule = {
  fpsSamples: [],
  fpsDisplay: 0,

  // → ui_overlays.md#overlaysmodule
  updateFPS: (rawDt) => {
    if (rawDt > 0) {
      OverlaysModule.fpsSamples.push(1 / rawDt);
      if (OverlaysModule.fpsSamples.length > 30) OverlaysModule.fpsSamples.shift();
    }
    if (OverlaysModule.fpsSamples.length > 0) {
      OverlaysModule.fpsDisplay = Math.round(
        OverlaysModule.fpsSamples.reduce((a, b) => a + b) / OverlaysModule.fpsSamples.length
      );
    }
  },

  drawFPS: () => {
    const fpsElem = document.getElementById('fpsCounter');
    if (fpsElem) fpsElem.textContent = `${OverlaysModule.fpsDisplay || 0} FPS`;
  },

  updateCount: (pcountEl) => {
    let n = 0;
    for (const b of state.bodies) if (!b.dead) n++;
    if (pcountEl) pcountEl.textContent = n === 0 ? "—" : `${n} 🌕${n !== 1 ? "" : ""}`;
  },

  spawnPlanet: (x, y, size, pcountEl, plane = 0, palIdx = -1, usePreview = false) => {
    if (state.bodies.length >= CONFIG.physics.MAX_BODIES) return;
    const radius = clamp(size * 8, 16, 110);
    const material = (palIdx >= 0 && palIdx < MATERIALS.length)
      ? MATERIALS[palIdx | 0]
      : MATERIALS[Math.floor(Math.random() * MATERIALS.length)];    // → ui_overlays.md#pal
    const body = makeBody(x, y, radius, material, plane | 0);
    const nP = body.particles.length;
    body.gravMult = sunGravMult;

    const dist = hypot(x - SUN.x, y - SUN.y) || 1;
    const v = Math.sqrt(config.GRAV_CONST * SUN.mass * sunGravMult / Math.max(nP, 1) / Math.max(dist, 1));
    const vx = -(y - SUN.y) / dist * v;
    const vy = (x - SUN.x) / dist * v;

    for (const p of body.particles) { p.vx = vx; p.vy = vy; }
    state.bodies.push(body);

    // → ui_overlays.md#spawnplanet
    if (usePreview) {
      TrajectoryPreview.commit(body);
    } else {
      FutureCache.invalidate();
    }

    state.flashes.push({
      x, y, r: radius * 0.1, maxR: radius * 2, gc: material.baseColor.gc,
      life: 0.45, speed: 0.12, kind: "fill"
    });
    OverlaysModule.updateCount(pcountEl);
  },

  drawCharge: (ctx, holding, holdT, tx, ty, sliderVal) => {
    if (!holding) return;
    const charge = Math.min((performance.now() - holdT) / 2000, 1);
    const r = clamp(parseFloat(sliderVal) * (1 + charge * 4) * 8, 16, 110) * charge;

    ctx.beginPath();
    ctx.arc(tx, ty, r, 0, PI2);
    ctx.strokeStyle = `rgba(255,190,50,${0.15 + charge * 0.3})`;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.arc(tx, ty, 14, -Math.PI / 2, -Math.PI / 2 + PI2 * charge);
    ctx.strokeStyle = `rgba(255,190,50,${0.5 + charge * 0.4})`;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(tx, ty, 3, 0, PI2);
    ctx.fillStyle = `rgba(255,210,80,${0.7 + charge * 0.3})`;
    ctx.fill();
  },

  getOrbitalSpeed: (dist, nP, grav = sunGravMult) => {
    return Math.sqrt(config.GRAV_CONST * SUN.mass * grav / Math.max(nP, 1) / Math.max(dist, 1));
  },

  getOrbitalPeriod: (dist, nP, grav = sunGravMult) => {
    const v = OverlaysModule.getOrbitalSpeed(dist, nP, grav);
    return v > 0 ? (2 * Math.PI * dist / v) : 99999;
  },

  getSpawnVelocity: (x, y, nP, grav = sunGravMult) => {
    const dist = hypot(x - SUN.x, y - SUN.y) || 1;
    const v = OverlaysModule.getOrbitalSpeed(dist, nP, grav);
    return { vx: -(y - SUN.y) / dist * v, vy: (x - SUN.x) / dist * v, dist };
  },

  computeChargeRadius: (sliderVal, charge) => {
    const raw = sliderVal * (1 + charge * 4);
    const t = Math.min(raw / 50, 1);
    const multiplier = 0.25 + 2.25 * Math.pow(t, 1.4);
    return Math.max(10, Math.min(110, Math.round(40 * multiplier)));
  },

  drawOrbitPreview: (ctx, holding, holdT, tx, ty, sliderVal) => {
    if (!holding) return;
    const charge = Math.min((performance.now() - holdT) / 2000, 1);
    const alpha = clamp(charge * 1.6, 0, 0.9);
    const w = CameraModule.screenToWorld(tx, ty);
    const dx = w.x - SUN.x, dy = w.y - SUN.y;
    const dist = hypot(dx, dy) || 1;

    const radius = OverlaysModule.computeChargeRadius(parseFloat(sliderVal) || 0, charge);
    const nP = estimateParticleCount(radius);
    const { vx, vy } = OverlaysModule.getSpawnVelocity(w.x, w.y, nP, sunGravMult);
    TrajectoryPreview.beginIfChanged(w.x, w.y, vx, vy, sunGravMult, radius, nP);
    TrajectoryPreview.update();
    const pts = TrajectoryPreview.getPathPoints();
    if (pts.length < 4) return;

    const total = pts.length;
    const lw = 1.8 / CameraModule.cam.zoom;
    const BURN_ZONE_R = SUN.burnRadius;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const SEG = Math.max(2, Math.floor(total / 100));

    for (let i = 0; i < total - SEG; i += SEG) {
      const f0 = i / total, f1 = (i + SEG) / total, fc = (f0 + f1) / 2;
      const r = Math.floor(lerp(160, 255, Math.min(fc * 1.8, 1)));
      const g = Math.floor(lerp(220, 120, fc));
      const b = Math.floor(lerp(255, 20, Math.min(fc * 1.5, 1)));
      const a = alpha * (1 - fc * 0.5) * (f0 < 0.12 ? f0 / 0.12 : 1);
      const w2 = lw * (1.4 - fc * 0.9);

      ctx.beginPath();
      ctx.moveTo(pts[i].x, pts[i].y);
      for (let j = i + 1; j <= i + SEG && j < total; j++) ctx.lineTo(pts[j].x, pts[j].y);
      ctx.strokeStyle = `rgba(${r},${g},${b},${a})`;
      ctx.lineWidth = Math.max(0.3 / CameraModule.cam.zoom, w2);
      ctx.stroke();
    }

    const animFrac = (performance.now() * 0.00035) % 1;
    const DOT_COUNT = 1;
    for (let d = 0; d < DOT_COUNT; d++) {
      const f = ((d / DOT_COUNT) + animFrac) % 1;
      const idx = Math.floor(f * (total - 1));
      const pt = pts[idx];
      const r2 = Math.floor(lerp(160, 255, Math.min(f * 1.8, 1)));
      const g2 = Math.floor(lerp(220, 120, f));
      const b2 = Math.floor(lerp(255, 20, Math.min(f * 1.5, 1)));
      const dotR = Math.max(0.8 / CameraModule.cam.zoom, (3 - f * 1.5) / CameraModule.cam.zoom);
      const da = alpha * (1 - f * 0.4) * 0.95;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, dotR, 0, PI2);
      ctx.fillStyle = `rgba(${r2},${g2},${b2},${da})`;
      ctx.fill();
    }
    ctx.restore();

    // → ui_overlays.md#draworbitpreview
    ctx.save();
    ctx.globalAlpha = alpha * 0.28;
    ctx.setLineDash([3 / CameraModule.cam.zoom, 4 / CameraModule.cam.zoom]);
    ctx.beginPath();
    ctx.moveTo(SUN.x, SUN.y);
    ctx.lineTo(w.x, w.y);
    ctx.strokeStyle = "rgba(255,200,80,1)";
    ctx.lineWidth = 0.6 / CameraModule.cam.zoom;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    const tx_ = -dy / dist, ty_ = dx / dist;
    const alen = Math.min(dist * 0.13, 240 / CameraModule.cam.zoom);
    const ax = w.x + tx_ * alen, ay = w.y + ty_ * alen;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = "rgba(160,225,255,1)";
    ctx.fillStyle = "rgba(160,225,255,1)";
    ctx.lineWidth = lw * 0.85;
    ctx.beginPath();
    ctx.moveTo(w.x, w.y);
    ctx.lineTo(ax, ay);
    ctx.stroke();
    const ha = Math.atan2(ty_, tx_);
    const hl = alen * 0.3;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(ax - Math.cos(ha - 0.38) * hl, ay - Math.sin(ha - 0.38) * hl);
    ctx.lineTo(ax - Math.cos(ha + 0.38) * hl, ay - Math.sin(ha + 0.38) * hl);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(w.x, w.y, 3.5 / CameraModule.cam.zoom, 0, PI2);
    ctx.fillStyle = "rgba(160,225,255,1)";
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.arc(SUN.x, SUN.y, BURN_ZONE_R, 0, PI2);
    ctx.strokeStyle = `rgba(255,60,30,${alpha * 0.4})`;
    ctx.lineWidth = 1.5 / CameraModule.cam.zoom;
    ctx.setLineDash([8 / CameraModule.cam.zoom, 5 / CameraModule.cam.zoom]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = `rgba(255,40,20,${alpha * 0.05})`;
    ctx.fill();
    ctx.restore();

    const isBurnZone = dist < BURN_ZONE_R;
    const period_frames = Math.round(OverlaysModule.getOrbitalPeriod(dist, nP, sunGravMult) / physSpeed);
    const midSX = ((SUN.x - CameraModule.cam.x) * CameraModule.cam.zoom + CameraModule.width / 2 +
                   (w.x - CameraModule.cam.x) * CameraModule.cam.zoom + CameraModule.width / 2) / 2;
    const midSY = ((SUN.y - CameraModule.cam.y) * CameraModule.cam.zoom + CameraModule.height / 2 +
                   (w.y - CameraModule.cam.y) * CameraModule.cam.zoom + CameraModule.height / 2) / 2;

    const dpr = DEBUG_STATE.dpr || 1;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.font = `${8 * dpr}px "Space Mono",monospace`;
    const labelSX = (midSX + 8) * dpr, labelSY = (midSY - 4) * dpr;
    if (isBurnZone) {
      ctx.fillStyle = `rgba(255,80,50,${alpha})`;
      ctx.fillText(`🔥 BURN ZONE — Will disintegrate`, labelSX, labelSY);
    } else {
      ctx.fillStyle = `rgba(180,215,255,${alpha * 0.65})`;
      ctx.fillText(`r${Math.round(dist)} ~${period_frames}f`, labelSX, labelSY);
    }
    ctx.restore();
  }
};
