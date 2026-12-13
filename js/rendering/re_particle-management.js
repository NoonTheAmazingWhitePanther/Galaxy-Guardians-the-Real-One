// → re_particle-management.md#file
// @role: THE PARTICLE CONTRACT — loop once, decide fate, batch by style, never mutate. Physics owns state; render is read-only

import { PI2, clamp } from '../core/co_math.js';

// → re_particle-management.md#batcharcs
export const batchArcs = (ctx, items) => {
  if (!items.length) return;
  ctx.beginPath();
  for (const { x, y, r } of items) {
    ctx.moveTo(x + r, y);
    ctx.arc(x, y, r, 0, PI2);
  }
  ctx.fill();
};

// → re_particle-management.md#renderparticles
// meltPoint replaces the old assumption that p.heat sits on a 0..1 scale —
// p.heat is Celsius now (he_thermal-system.js), so every threshold below
// reads mf (fraction of the way to melting), never raw p.heat directly.
export const renderParticles = (ctx, alive, pal, burnFactor, baseR, lerp, meltPoint) => {
  const coreR = baseR * 1.3;

  const normal = [];
  const burnt = [];
  const hot = [];       // → re_particle-management.md#hot
  const hotGlow = [];   // → re_particle-management.md#hotglow

  for (const p of alive) {
    const r = p.isCore ? coreR : baseR;
    const mf = clamp((meltPoint ? p.heat / meltPoint : 0), 0, 2);   // → re_particle-management.md#meltfraction

    if (mf > 0.05) {
      const mfc = Math.min(1, mf);
      const g = burnFactor > 0.5
        ? Math.floor(lerp(220, 255, mfc))
        : Math.floor(lerp(60, 220, mfc));
      const a = burnFactor > 0.5 ? mfc : mfc * 0.9;
      hot.push({ x: p.x, y: p.y, r, style: `rgba(255,${g},30,${a})` });

      if (burnFactor > 0.2 && mf > 0.5) {
        hotGlow.push({ x: p.x, y: p.y, r: r * 1.3 });
      }
    } else if (p.isBurnt) {
      burnt.push({ x: p.x, y: p.y, r });
    } else {
      normal.push({ x: p.x, y: p.y, r });
    }
  }

  if (normal.length) {
    ctx.fillStyle = `rgba(${pal.gc},0.75)`;
    batchArcs(ctx, normal);
  }

  if (burnt.length) {
    ctx.fillStyle = "rgba(40,20,15,0.85)";
    batchArcs(ctx, burnt);
  }

  for (const { x, y, r, style } of hot) {
    ctx.fillStyle = style;
    ctx.beginPath(); ctx.arc(x, y, r, 0, PI2); ctx.fill();
  }

  if (hotGlow.length && burnFactor > 0.2) {
    ctx.save();
    ctx.globalAlpha = burnFactor * 0.5;
    ctx.shadowBlur = baseR * (3 + burnFactor * 4);
    ctx.shadowColor = `rgba(255,100,30,${burnFactor * 0.7})`;
    ctx.fillStyle = `rgba(255,140,50,${burnFactor * 0.6})`;
    batchArcs(ctx, hotGlow);
    ctx.restore();
  }
};
