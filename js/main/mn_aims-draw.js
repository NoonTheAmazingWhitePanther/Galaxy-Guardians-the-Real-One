// → mn_aims-draw.md#file
// @role: the aiming overlay — cursor, bulb and status text. The FIRST cut out of main.js and not an arbitrary one: the only block touching no module-level frame state at all
import { InputModule, InAims } from '../input/in_input.js';
import { Aims } from '../input/maps/static/ma_aims.js';
import { state } from '../core/co_state.js';
import { DEBUG_STATE } from '../debug/de_state.js';

export function _drawAimCursor(ctx) {
  const ax = Aims.aim.x;
  const ay = Aims.aim.y;
  const r  = Aims.aim.radius;
  const dpr = DEBUG_STATE.dpr || 1;
  const captured = InputModule.aimsCaptured;

  const c = captured
    ? { ring: 'rgba(90, 170, 255, 0.95)',  fill: 'rgba(90, 170, 255, 0.10)',  cross: 'rgba(90, 170, 255, 1.0)',  dot: 'rgba(255, 255, 255, 0.95)' }
    : { ring: 'rgba(255, 80, 80, 0.55)',   fill: 'rgba(255, 80, 80, 0.04)',   cross: 'rgba(255, 80, 80, 0.65)',  dot: 'rgba(255, 190, 190, 0.7)'  };

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);

  const sx = ax * dpr, sy = ay * dpr;
  const sr = r * dpr;

  ctx.beginPath();
  ctx.arc(sx, sy, sr, 0, Math.PI * 2);
  ctx.strokeStyle = c.ring;
  ctx.lineWidth = 1.5 * dpr;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(sx, sy, sr, 0, Math.PI * 2);
  ctx.fillStyle = c.fill;
  ctx.fill();

  const cs = 6 * dpr;
  ctx.strokeStyle = c.cross;
  ctx.lineWidth = 1.5 * dpr;
  ctx.beginPath();
  ctx.moveTo(sx - cs, sy); ctx.lineTo(sx + cs, sy);
  ctx.moveTo(sx, sy - cs); ctx.lineTo(sx, sy + cs);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(sx, sy, 2.5 * dpr, 0, Math.PI * 2);
  ctx.fillStyle = c.dot;
  ctx.fill();
  ctx.restore();
}

// → mn_aims-draw.md#drawaimsbulb
export function _drawAimsBulb(ctx) {
  const b = InputModule.bulbState;
  if (b.state === 'hidden') return;

  const dpr = DEBUG_STATE.dpr || 1;
  const sx = b.x * dpr, sy = b.y * dpr, sr = b.radius * dpr;

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);

  if (b.state === 'held') {
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 200, 80, 0.22)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 200, 80, 1.0)';
    ctx.lineWidth = 3 * dpr;
    ctx.stroke();

  } else if (b.state === 'cancelling') {
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 70, 60, 0.18)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 90, 70, 0.9)';
    ctx.lineWidth = 3 * dpr;
    ctx.setLineDash([5 * dpr, 4 * dpr]);
    ctx.stroke();
    ctx.setLineDash([]);

  } else if (b.state === 'confirmed') {
    const p = 1 - b.flashRemain;    // → mn_aims-draw.md#p
    const r = sr * (1 + 0.6 * p);
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 220, 140, ${(0.9 * (1 - p)).toFixed(3)})`;
    ctx.lineWidth = 3 * dpr;
    ctx.stroke();

  } else if (b.state === 'cancelled') {
    const p = 1 - b.flashRemain;
    const r = sr * (1 - 0.5 * p);
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 90, 70, ${(0.9 * (1 - p)).toFixed(3)})`;
    ctx.lineWidth = 3 * dpr;
    ctx.stroke();

  } else {
    const pulse = 0.75 + 0.25 * Math.sin(performance.now() / 260);
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 200, 80, ${(0.08 * pulse).toFixed(3)})`;
    ctx.fill();
    ctx.strokeStyle = `rgba(255, 200, 80, ${(0.55 * pulse).toFixed(3)})`;
    ctx.lineWidth = 2 * dpr;
    ctx.stroke();
  }

  if (b.state !== 'confirmed' && b.state !== 'cancelled') {
    ctx.beginPath();
    ctx.arc(sx, sy, 3 * dpr, 0, Math.PI * 2);
    ctx.fillStyle = b.state === 'cancelling' ? 'rgba(255, 160, 150, 0.9)' : 'rgba(255, 220, 140, 0.9)';
    ctx.fill();
  }

  ctx.restore();
}

// → mn_aims-draw.md#aimsstatustext
function _aimsStatusText() {
  const b = InputModule.bulbState;
  if (b.state !== 'hidden') return `BULB · ${b.state.toUpperCase()}`;

  const phase = InputModule.aimsPhase.toUpperCase();
  if (phase === 'CHARGING') return 'CHARGING…';
  return `${phase} · ${InAims.mode.toUpperCase()}`;
}

export function _drawAimsStatus(ctx) {
  const dpr = DEBUG_STATE.dpr || 1;
  const s = DEBUG_STATE.style;
  const text = _aimsStatusText();

  const sx = Aims.aim.x * dpr;
  const sy = (Aims.aim.y + Aims.aim.radius + 16) * dpr;

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.font = `${10 * dpr}px ${s.font}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const padX = 6 * dpr, padY = 3 * dpr;
  const w = ctx.measureText(text).width + padX * 2;
  const h = 14 * dpr;

  ctx.beginPath();
  ctx.roundRect(sx - w / 2, sy - h / 2, w, h, 4 * dpr);
  ctx.fillStyle = s.bg;
  ctx.fill();
  ctx.strokeStyle = s.border;
  ctx.lineWidth = 1 * dpr;
  ctx.stroke();

  ctx.fillStyle = s.textDim;
  ctx.fillText(text, sx, sy + 0.5 * dpr);
  ctx.restore();
}
