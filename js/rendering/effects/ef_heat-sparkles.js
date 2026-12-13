// → ef_heat-sparkles.md#file
// @role: white-noise sparkles on the sun-facing arc only, one draw call per planet, from heat 0.3 up

import { hypot, PI2 } from '../../core/co_math.js';
import { SUN } from '../../core/co_state.js';

export const HeatSparkles = {
  sparkleCanvas: null,
  sparkleSize: 256,   // → ef_heat-sparkles.md#heatsparkles

  init: () => {
    if (HeatSparkles.sparkleCanvas) return;

    HeatSparkles.sparkleCanvas = document.createElement('canvas');
    HeatSparkles.sparkleCanvas.width = HeatSparkles.sparkleSize;
    HeatSparkles.sparkleCanvas.height = HeatSparkles.sparkleSize;

    const ctx = HeatSparkles.sparkleCanvas.getContext('2d');
    ctx.fillStyle = 'rgba(0,0,0,0)';
    ctx.fillRect(0, 0, HeatSparkles.sparkleSize, HeatSparkles.sparkleSize);

    // → ef_heat-sparkles.md#init
    const imageData = ctx.getImageData(0, 0, HeatSparkles.sparkleSize, HeatSparkles.sparkleSize);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      const rand = Math.random();
      if (rand > 0.95) {
        data[i]     = 255;
        data[i + 1] = 255;
        data[i + 2] = 255;
        data[i + 3] = Math.floor(rand * 255);
      }
    }
    ctx.putImageData(imageData, 0, 0);
  },

  draw: (ctx, body, heat) => {
    if (heat < 0.3) return;   // → ef_heat-sparkles.md#draw
    if (!HeatSparkles.sparkleCanvas) HeatSparkles.init();

    const sunDx = SUN.x - body.cx;
    const sunDy = SUN.y - body.cy;
    const sunDist = hypot(sunDx, sunDy);
    const sunAngle = Math.atan2(sunDy, sunDx);

    const arcStart = sunAngle - Math.PI / 2;
    const arcEnd = sunAngle + Math.PI / 2;

    const radius = body.radius * 1.1;   // → ef_heat-sparkles.md#radius
    const sparkleSize = Math.max(8, body.radius * 0.15);
    const sparkleCount = Math.ceil(heat * 20);   // → ef_heat-sparkles.md#sparklecount
    const opacity = 0.3 + heat * 0.7;   // → ef_heat-sparkles.md#opacity

    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.globalCompositeOperation = 'screen';

    const timeSeed = Math.floor(performance.now() / 50) % 1000;

    for (let i = 0; i < sparkleCount; i++) {
      const seed = (timeSeed + i * 137) % 1000;
      const seedRand1 = Math.sin(seed * 12.9898) * 43758.5453;
      const seedRand2 = Math.sin((seed + 1) * 78.233) * 43758.5453;

      const randAngle = (seedRand1 - Math.floor(seedRand1)) * Math.PI - Math.PI / 2;
      const angle = sunAngle + randAngle;

      const isInArc = angle > arcStart && angle < arcEnd;
      if (!isInArc) continue;

      const sx = body.cx + Math.cos(angle) * radius;
      const sy = body.cy + Math.sin(angle) * radius;

      const variance = (seedRand2 - Math.floor(seedRand2)) * 0.2 - 0.1;
      const sx2 = body.cx + Math.cos(angle) * (radius + variance * body.radius);
      const sy2 = body.cy + Math.sin(angle) * (radius + variance * body.radius);

      ctx.fillStyle = `rgba(255,255,255,${0.6 + Math.random() * 0.4})`;
      ctx.beginPath();
      ctx.arc(sx2, sy2, sparkleSize * 0.5, 0, PI2);
      ctx.fill();
    }

    ctx.restore();
  }
};
