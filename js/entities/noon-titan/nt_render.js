// → nt_render.md#file
// @role: render and debugInfo — the only members that draw or report, and the only ones no tick depends on

import { CameraModule } from '../../camera/ca_camera.js';
import { TITAN_R, SHOT_R, HP_MAX, IMPACT_MS, ARMOR_VREL } from './nt_consts.js';
export const RENDER = {
  // → nt_render.md#render
  render(ctx) {
    if (!this.active) return;
    const zoom = CameraModule.cam?.zoom || 1;
    const p = CameraModule.worldToScreen(this.x, this.y);
    const R = Math.max(3, TITAN_R * zoom);

    ctx.save();

    // → nt_render.md#render
    if (this._shots.length) {
      ctx.fillStyle = '#ff9a4a';
      for (const s of this._shots) {
        const q = CameraModule.worldToScreen(s.x, s.y);
        ctx.beginPath();
        ctx.arc(q.x, q.y, Math.max(1.5, SHOT_R * zoom), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const raging = this.phase === 'enraged';
    const spent  = this.phase === 'spent';

    if (!spent) {
      const g = ctx.createRadialGradient(p.x, p.y, R * 0.55, p.x, p.y, R * 1.5);
      g.addColorStop(0, raging ? 'rgba(255,90,40,0.55)' : 'rgba(255,180,90,0.35)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(p.x, p.y, R * 1.5, 0, Math.PI * 2); ctx.fill();
    }

    ctx.fillStyle = spent ? 'rgba(40,30,26,0.55)' : 'rgb(9,7,12)';
    ctx.beginPath(); ctx.arc(p.x, p.y, R, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = raging ? 'rgba(255,110,60,0.95)' : 'rgba(255,205,120,0.8)';
    ctx.lineWidth = Math.max(1, R * 0.07);
    ctx.stroke();

    if (!spent) {
      const eo = R * 0.34, ey = -R * 0.12, ew = Math.max(1, R * 0.16), eh = Math.max(1, R * 0.05);
      ctx.fillStyle = raging ? '#ff5a28' : '#ffd27a';
      ctx.fillRect(p.x - eo - ew / 2, p.y + ey - eh / 2, ew, eh);
      ctx.fillRect(p.x + eo - ew / 2, p.y + ey - eh / 2, ew, eh);
    }

    if (this.hp < HP_MAX && !spent) {
      const bw = R * 1.8, bh = Math.max(2, R * 0.09), bx = p.x - bw / 2, by = p.y - R * 1.45;
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = '#ff7a4a';
      ctx.fillRect(bx, by, bw * (this.hp / HP_MAX), bh);
    }

    if (this._impacts.length) {
      const now2 = performance.now();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      for (const im of this._impacts) {
        const q = CameraModule.worldToScreen(im.x, im.y);
        const life = Math.max(0, (im.until - now2) / IMPACT_MS);
        const rise = (1 - life) * 26;
        ctx.globalAlpha = Math.min(1, life * 1.6);
        ctx.font = '600 12px ui-monospace, monospace';
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(0,0,0,0.8)';
        const txt = im.weak
          ? `${im.vrel.toFixed(2)} v — BOUNCED`
          : `${im.energy.toFixed(0)} E  \u2192  \u2212${im.dmg.toFixed(1)} hp`;
        ctx.strokeText(txt, q.x, q.y - 10 - rise);
        ctx.fillStyle = im.weak ? '#93a4b8' : '#ffd27a';
        ctx.fillText(txt, q.x, q.y - 10 - rise);
      }
      ctx.globalAlpha = 1;
    }

    if (this._shout) {
      const fs = Math.max(11, Math.min(20, R * 0.42));
      ctx.font = `600 ${fs}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      const ty = p.y - R * 1.7;
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(0,0,0,0.85)';
      ctx.strokeText(this._shout, p.x, ty);
      ctx.fillStyle = raging ? '#ff7d4a' : '#ffd98f';
      ctx.fillText(this._shout, p.x, ty);
    }

    ctx.restore();
  },

  get debugInfo() {
    return {
      active: this.active, phase: this.phase, hp: this.hp,
      shots: this._shots.length, provocations: this._provocations,
      impacts: this._impacts.length, armorVrel: ARMOR_VREL,
      pos: `${Math.round(this.x)},${Math.round(this.y)}`
    };
  }
};
