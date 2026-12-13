// → su_ring-frames.md#file
// @role: per-frame ring painters for the sun's flare / god-ray / ray atlases
import { PI2 } from '../../core/co_math.js';
export const RING_FRAMES = {
  // → su_ring-frames.md#ring-frames
  _draw_flares(ctx, radius, base, col, n, ph) {
    for (let i = 0; i < n; i++) {
      const angle = (PI2 / 6) * i + Math.sin(ph + i) * 0.12;
      const flicker = Math.sin(ph * 1.857 + i * 2.1) * 0.5 + 0.5;
      const len = radius * (0.35 + flicker * 0.5);
      const tipX = Math.cos(angle) * (radius + len), tipY = Math.sin(angle) * (radius + len);
      const lx = Math.cos(angle - Math.PI / 2) * radius * 0.1;
      const ly = Math.sin(angle - Math.PI / 2) * radius * 0.1;
      const rx = Math.cos(angle + Math.PI / 2) * radius * 0.1;
      const ry = Math.sin(angle + Math.PI / 2) * radius * 0.1;
      const fg = ctx.createLinearGradient(0, 0, tipX, tipY);
      fg.addColorStop(0, `${base},${0.4 * flicker})`);
      fg.addColorStop(0.6, `${base},${0.15 * flicker})`);
      fg.addColorStop(1, `rgba(${Math.max(0, col.r - 40)},${Math.max(0, col.g - 60)},0,0)`);
      ctx.beginPath(); ctx.moveTo(lx, ly);
      ctx.quadraticCurveTo(tipX + Math.cos(angle) * radius * 0.08, tipY + Math.sin(angle) * radius * 0.08, rx, ry);
      ctx.quadraticCurveTo(Math.cos(angle) * radius * 0.6, Math.sin(angle) * radius * 0.6, lx, ly);
      ctx.fillStyle = fg; ctx.fill();
    }
  },

  _draw_godRays(ctx, radius, base, col, n, ph) {
    ctx.globalAlpha = 0.025;
    for (let i = 0; i < n; i++) {
      const sa = ph + (PI2 / 3) * i;
      const ex = Math.cos(sa) * radius * 18, ey = Math.sin(sa) * radius * 18;
      const lx2 = Math.cos(sa - Math.PI / 2) * radius * 0.7, ly2 = Math.sin(sa - Math.PI / 2) * radius * 0.7;
      const rx2 = Math.cos(sa + Math.PI / 2) * radius * 0.7, ry2 = Math.sin(sa + Math.PI / 2) * radius * 0.7;
      const sg = ctx.createLinearGradient(0, 0, ex, ey);
      sg.addColorStop(0, `${base},1)`);
      sg.addColorStop(1, `rgba(${Math.max(0, col.r - 30)},0,0,0)`);
      ctx.beginPath(); ctx.moveTo(lx2, ly2); ctx.lineTo(ex, ey); ctx.lineTo(rx2, ry2); ctx.closePath();
      ctx.fillStyle = sg; ctx.fill();
    }
    ctx.globalAlpha = 1;
  },

  _draw_rays(ctx, radius, base, col, n, ph) {
    if (n <= 0) return;
    for (let i = 0; i < n; i++) {
      const angle = (PI2 / n) * i + ph + Math.sin(ph * 5 + i * 1.2) * 0.25;
      const pulse = 1 + Math.sin(ph * 12.5 + i * 0.9) * 0.5;
      const len = radius * (1.5 + pulse * 2.0);
      const width = (0.06 + Math.sin(ph * 7.5 + i * 2.1) * 0.03) * radius;
      const sx = Math.cos(angle) * radius * 0.95, sy = Math.sin(angle) * radius * 0.95;
      const ex = Math.cos(angle) * (radius + len), ey = Math.sin(angle) * (radius + len);
      const px_ = -Math.sin(angle), py = Math.cos(angle);
      const grad = ctx.createLinearGradient(sx, sy, ex, ey);
      grad.addColorStop(0, `${base},0.55)`);
      grad.addColorStop(0.25, `${base},0.2)`);
      grad.addColorStop(0.6, `${base},0.05)`);
      grad.addColorStop(1, `rgba(${col.r},0,0,0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(sx + px_ * width * 0.6, sy + py * width * 0.6);
      ctx.lineTo(ex + px_ * width * 0.05, ey + py * width * 0.05);
      ctx.lineTo(ex - px_ * width * 0.05, ey - py * width * 0.05);
      ctx.lineTo(sx - px_ * width * 0.6, sy - py * width * 0.6);
      ctx.closePath(); ctx.fill();
    }
  },
};

export default RING_FRAMES;
