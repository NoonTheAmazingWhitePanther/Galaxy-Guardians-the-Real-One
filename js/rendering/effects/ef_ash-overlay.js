// → ef_ash-overlay.md#file
// @role: the fire/ash decal for burning bodies — TEXTURE-BASED, not per-particle. A unique fillStyle per particle cannot batch, and it still read flat; a decal does neither

import { PI2 } from '../../core/co_math.js';
import { SUN } from '../../core/co_state.js';

const DECAL_COUNT = 12;
const SPRITE_SIZE = 28;  // → ef_ash-overlay.md#sprite-size

// → ef_ash-overlay.md#ember-colors
const EMBER_COLORS = [
  'rgba(255,90,40,',
  'rgba(255,170,40,',
  'rgba(255,225,90,',
  'rgba(255,130,30,',
];
// → ef_ash-overlay.md#ash-colors
const ASH_COLORS = [
  'rgba(35,15,12,',
  'rgba(20,10,8,',
];

export const AshOverlay = {
  emberSprites: null,
  ashSprites: null,

  // → ef_ash-overlay.md#ashoverlay
  init: () => {
    if (AshOverlay.emberSprites) return;

    const makeBlob = (coreColorPrefix) => {
      const c = document.createElement('canvas');
      c.width = SPRITE_SIZE;
      c.height = SPRITE_SIZE;
      const bctx = c.getContext('2d');
      const r = SPRITE_SIZE / 2;
      const grad = bctx.createRadialGradient(r, r, 0, r, r, r);
      grad.addColorStop(0, coreColorPrefix + '1)');
      grad.addColorStop(0.5, coreColorPrefix + '0.55)');
      grad.addColorStop(1, coreColorPrefix + '0)');
      bctx.fillStyle = grad;
      bctx.beginPath();
      bctx.arc(r, r, r, 0, PI2);
      bctx.fill();
      return c;
    };

    AshOverlay.emberSprites = EMBER_COLORS.map(makeBlob);
    AshOverlay.ashSprites = ASH_COLORS.map(makeBlob);
  },

  ensureDecals: (body) => {
    if (body.ashDecals) return;
    const decals = [];
    for (let i = 0; i < DECAL_COUNT; i++) {
      decals.push({
        angle: (i / DECAL_COUNT) * PI2 + (i * 0.37 % 1) * 0.5,    // → ef_ash-overlay.md#ensuredecals
        distFactor: 0.35 + ((i * 37) % 100) / 100 * 0.55,
        sizeFactor: 0.5 + ((i * 53) % 100) / 100 * 0.7,
        phase: (i * 91) % 1000,
        spriteIdx: i % EMBER_COLORS.length,
      });
    }
    body.ashDecals = decals;
  },

  _decalGeometry: (body, d, sunAngle, heat, timeSeed) => {
    let diff = Math.abs(d.angle - sunAngle) % PI2;
    if (diff > Math.PI) diff = PI2 - diff;
    const facing = 1 - diff / Math.PI;               // → ef_ash-overlay.md#facing
    const baseAlpha = 0.35 + facing * 0.45;

    const s = Math.sin((timeSeed + d.phase) * 12.9898) * 43758.5453;
    const flicker = 0.7 + (s - Math.floor(s)) * 0.5;  // → ef_ash-overlay.md#flicker

    const alpha = Math.min(1, baseAlpha * flicker * Math.min(1, heat * 1.8));
    const dist = body.radius * d.distFactor;

    return {
      alpha,
      x: body.cx + Math.cos(d.angle) * dist,
      y: body.cy + Math.sin(d.angle) * dist,
      size: Math.max(4, body.radius * 0.28 * d.sizeFactor)
    };
  },

  draw: (ctx, body, heat) => {
    if (!heat || heat < 0.1) return;
    if (!AshOverlay.emberSprites) AshOverlay.init();
    AshOverlay.ensureDecals(body);

    const sunAngle = Math.atan2(SUN.y - body.cy, SUN.x - body.cx);
    // → ef_ash-overlay.md#draw
    const ashMix = Math.max(0, (heat - 0.5) / 0.5);
    const emberMix = 1 - ashMix * 0.7;  // → ef_ash-overlay.md#embermix
    const timeSeed = Math.floor(performance.now() / 90);

    ctx.save();

    if (ashMix > 0.02) {
      ctx.globalCompositeOperation = 'source-over';
      for (const d of body.ashDecals) {
        const g = AshOverlay._decalGeometry(body, d, sunAngle, heat, timeSeed);
        const a = g.alpha * ashMix;
        if (a < 0.03) continue;
        ctx.globalAlpha = a;
        const sprite = AshOverlay.ashSprites[d.spriteIdx % AshOverlay.ashSprites.length];
        ctx.drawImage(sprite, g.x - g.size / 2, g.y - g.size / 2, g.size, g.size);
      }
    }

    ctx.globalCompositeOperation = 'lighter';
    for (const d of body.ashDecals) {
      const g = AshOverlay._decalGeometry(body, d, sunAngle, heat, timeSeed);
      const a = g.alpha * emberMix;
      if (a < 0.03) continue;
      ctx.globalAlpha = a;
      const sprite = AshOverlay.emberSprites[d.spriteIdx];
      ctx.drawImage(sprite, g.x - g.size / 2, g.y - g.size / 2, g.size, g.size);
    }

    ctx.restore();
    ctx.globalAlpha = 1;
  }
};
