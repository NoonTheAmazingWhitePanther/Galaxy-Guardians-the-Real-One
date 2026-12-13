// → su_tentacle-loop.md#file
// @role: THE RECORDED TENTACLE LOOP — random tentacles baked as a repeating sequence, which is what makes them AnimOps work. The first attempt baked the shape but left the stochastic spawn running, which is the half that had to be fixed

import { PI2 } from '../../core/co_math.js';

// → su_tentacle-loop.md#tent-loop-ticks
export const TENT_LOOP_TICKS = 96;

// → su_tentacle-loop.md#life0
const LIFE0 = 1.5;
const DECAY_MIN = LIFE0 / TENT_LOOP_TICKS;    // → su_tentacle-loop.md#decay-min
const DECAY_MAX = 0.020;                      // → su_tentacle-loop.md#decay-max

// → su_tentacle-loop.md#rng
function _rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// → su_tentacle-loop.md#buildtentaclepopulation
export function buildTentaclePopulation(want, seed = 0x5E17) {
  const rnd = _rng(seed);
  const n = Math.max(0, Math.round(want));
  if (!n) return [];
  const meanLife = LIFE0 / ((DECAY_MIN + DECAY_MAX) / 2);
  const total = Math.max(n, Math.ceil(n * TENT_LOOP_TICKS / meanLife));
  const pop = [];
  for (let i = 0; i < total; i++) {
    const decay = DECAY_MIN + rnd() * (DECAY_MAX - DECAY_MIN);
    pop.push({
      angle:     rnd() * PI2,
      length:    50 + rnd() * 80,
      width:     6 + rnd() * 8,
      swaySpeed: 0.018 + rnd() * 0.015,
      phase0:    rnd() * PI2,
      decay,
      life0:     LIFE0,
      birth:     (i * TENT_LOOP_TICKS / total + rnd() * 2) % TENT_LOOP_TICKS,
      maxAge:    LIFE0 / decay,
    });
  }
  return pop;
}

// → su_tentacle-loop.md#tentaclespan
export function tentacleSpan(radius) {
  return (radius + 130 * 1.5) * 1.08;
}

// → su_tentacle-loop.md#drawtentacleframe
export function drawTentacleFrame(ctx, pop, tick, radius, col, want) {
  const base = `rgba(${col.r},${col.g},${col.b}`;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  let drawn = 0;
  for (const t of pop) {
    const age = ((tick - t.birth) % TENT_LOOP_TICKS + TENT_LOOP_TICKS) % TENT_LOOP_TICKS;
    if (age >= t.maxAge) continue;
    if (want > 0 && drawn >= want) break;
    drawn++;

    const life = t.life0 - t.decay * age;
    if (life <= 0) continue;
    const phase = t.phase0 + t.swaySpeed * age;
    const a = t.angle;
    const len = t.length * life;
    const w = t.width * life;
    const sway = Math.sin(phase) * len * 0.35;

    const bx = Math.cos(a) * radius;
    const by = Math.sin(a) * radius;
    const tx = Math.cos(a) * (radius + len) + Math.cos(a + Math.PI / 2) * sway;
    const ty = Math.sin(a) * (radius + len) + Math.sin(a + Math.PI / 2) * sway;
    const cx_ = Math.cos(a) * (radius + len * 0.55) + Math.cos(a + Math.PI / 2) * sway * 1.3;
    const cy_ = Math.sin(a) * (radius + len * 0.55) + Math.sin(a + Math.PI / 2) * sway * 1.3;

    ctx.lineWidth = w;
    ctx.globalAlpha = Math.max(0, Math.min(1, life * 0.65));
    const grad = ctx.createLinearGradient(bx, by, tx, ty);
    grad.addColorStop(0, 'rgba(255,255,245,0.95)');
    grad.addColorStop(0.25, `${base},0.9)`);
    grad.addColorStop(0.65, `rgba(${Math.max(0, col.r - 20)},${Math.max(0, col.g - 40)},0,0.5)`);
    grad.addColorStop(1, `rgba(${Math.max(0, col.r - 60)},0,0,0)`);
    ctx.strokeStyle = grad;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.quadraticCurveTo(cx_, cy_, tx, ty);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  return drawn;
}
