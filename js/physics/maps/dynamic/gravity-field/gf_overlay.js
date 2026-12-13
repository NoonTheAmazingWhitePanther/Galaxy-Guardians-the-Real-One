// → gf_overlay.md#file
// @role: drawOverlay — the only member that draws, and the only one no frame depends on

import { ManualOverrides } from '../../../../core/co_governor.js';
export const OVERLAY = {
  // → gf_overlay.md#overlay
  drawOverlay(ctx) {
    if (ManualOverrides.get('gravGridOverlay', 0) < 0.5) return;
    if (!this.enabled) return;
    const g = this.grid;
    const d = g.data;

    ctx.save();

    // → gf_overlay.md#drawoverlay
    ctx.strokeStyle = 'rgba(120,180,255,0.10)';
    ctx.lineWidth = Math.max(1, g.cellW * 0.01);
    ctx.beginPath();
    for (let c = 0; c <= g.cols; c++) {
      const x = g.x0 + c * g.cellW;
      ctx.moveTo(x, g.y0); ctx.lineTo(x, g.y0 + g.h);
    }
    for (let r = 0; r <= g.rows; r++) {
      const y = g.y0 + r * g.cellH;
      ctx.moveTo(g.x0, y); ctx.lineTo(g.x0 + g.w, y);
    }
    ctx.stroke();

    const fr = this._front;
    if (fr.ready) {
      ctx.strokeStyle = 'rgba(120,255,180,0.35)';
      ctx.lineWidth = Math.max(2, g.cellW * 0.02);
      ctx.strokeRect(fr.x0, fr.y0, fr.w, fr.h);
    }

    let maxM = 0;
    for (let ci = 0; ci < g.cols * g.rows; ci++) maxM = Math.max(maxM, d[ci * 3]);
    const cg = this._cr().grid;
    const cd = cg.data;
    const collOk = this._collOn && cg.cols === g.cols && cg.rows === g.rows;
    if (maxM > 0 || collOk) {
      const fontPx = Math.max(10, g.cellH * 0.18);
      ctx.font = `${fontPx}px monospace`;
      ctx.textAlign = 'center';
      for (let cy = 0; cy < g.rows; cy++) {
        for (let cx = 0; cx < g.cols; cx++) {
          const ci = cy * g.cols + cx;
          const di = ci * 3;
          const m = d[di];
          const hard = collOk ? cd[ci * 2] : 0;
          const soft = collOk ? cd[ci * 2 + 1] : 0;
          const hasColl = (hard + soft) > 0.5;
          if (m <= 0 && !hasColl) continue;
          const x = g.x0 + cx * g.cellW, y = g.y0 + cy * g.cellH;

          if (m > 0 && maxM > 0) {
            const t = m / maxM;
            ctx.fillStyle = `rgba(255,${Math.round(190 - 120 * t)},60,${0.08 + 0.22 * t})`;
            ctx.fillRect(x, y, g.cellW, g.cellH);
            const comX = d[di + 1] / m, comY = d[di + 2] / m;
            ctx.fillStyle = 'rgba(255,255,255,0.85)';
            ctx.beginPath();
            ctx.arc(comX, comY, Math.max(2, g.cellW * 0.02), 0, Math.PI * 2);
            ctx.fill();
          }

          if (hasColl) {
            const ct = Math.min(1, (hard + soft) / 12);
            ctx.strokeStyle = `rgba(255,70,70,${0.25 + 0.6 * ct})`;
            ctx.lineWidth = Math.max(1.5, g.cellW * 0.03);
            ctx.strokeRect(x + 1, y + 1, g.cellW - 2, g.cellH - 2);
          }

          let label = m > 0 ? (m >= 1000 ? `${(m / 1000).toFixed(1)}k` : `${Math.round(m)}`) : '';
          if (hard > 0.5) label += ` ⚡${Math.round(hard)}`;
          if (soft > 0.5) label += ` ∙${Math.round(soft)}`;
          if (label) {
            ctx.fillStyle = hasColl ? 'rgba(255,180,160,0.95)' : 'rgba(255,230,160,0.9)';
            ctx.fillText(label.trim(), x + g.cellW / 2, y + fontPx * 1.1);
          }
        }
      }
    }

    if (this.dominant) {
      ctx.strokeStyle = 'rgba(255,220,80,0.9)';
      ctx.lineWidth = Math.max(2, g.cellW * 0.02);
      ctx.beginPath();
      ctx.arc(this.dominant.cx, this.dominant.cy, g.cellW * 0.35, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  },
};
