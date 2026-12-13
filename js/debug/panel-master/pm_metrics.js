// → pm_metrics.md#file
// @role: the slider and knob geometry, and the three drawing helpers. ONE copy of the numbers render, hitTest and getBounds must all agree on
import { accent } from '../de_ink.js';
const SLIDER_W        = 20;
const SLIDER_PAD      = 6;
const THUMB_H         = 16;
const MINIMIZE_BTN_SIZE = 16;

// → pm_metrics.md#knob-r
const KNOB_R          = 16;
const KNOB_PAD_RIGHT  = 10;    // → pm_metrics.md#knob-pad-right
const ARC_START       = Math.PI * 0.75;    // → pm_metrics.md#arc-start
const ARC_END         = Math.PI * 2.25;    // → pm_metrics.md#arc-end

function _knobAngle(value) {
  // → pm_metrics.md#knobangle
  return ARC_START + (value / 2.0) * (ARC_END - ARC_START);
}

function _fillColor(value) {
  return value > 1.0 ? 'rgba(255,100,80,0.85)'
       : value < 1.0 ? accent(0.85)
       :                'rgba(255,255,255,0.5)';
}

// → pm_metrics.md#drawmixknob
function _drawMixKnob(ctx, kx, ky, r, frac, accent) {
  const ang = ARC_START + Math.max(0, Math.min(1, frac)) * (ARC_END - ARC_START);
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = Math.max(2, r * 0.24);
  ctx.beginPath(); ctx.arc(kx, ky, r, ARC_START, ARC_END); ctx.stroke();
  ctx.strokeStyle = accent
    ? 'rgba(255,200,100,0.95)'
    : (frac > 0.5 ? 'rgba(255,120,90,0.85)' : accent(0.85));
  ctx.lineWidth = Math.max(2, r * 0.24);
  ctx.beginPath(); ctx.arc(kx, ky, r, ARC_START, ang); ctx.stroke();
  const grad = ctx.createRadialGradient(kx - 2, ky - 2, 1, kx, ky, r - 1);
  grad.addColorStop(0, 'rgba(80,90,110,0.95)');
  grad.addColorStop(1, 'rgba(20,22,32,0.95)');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(kx, ky, Math.max(2, r - 4), 0, Math.PI * 2); ctx.fill();
  const px = kx + Math.cos(ang) * (r - 5), py = ky + Math.sin(ang) * (r - 5);
  ctx.strokeStyle = 'rgba(240,245,255,0.8)';
  ctx.lineWidth = Math.max(1, r * 0.16);
  ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(px, py); ctx.stroke();
  ctx.restore();
}

export {
  SLIDER_W, SLIDER_PAD, THUMB_H, MINIMIZE_BTN_SIZE,
  KNOB_R, KNOB_PAD_RIGHT, ARC_START, ARC_END,
  _knobAngle, _fillColor, _drawMixKnob,
};
