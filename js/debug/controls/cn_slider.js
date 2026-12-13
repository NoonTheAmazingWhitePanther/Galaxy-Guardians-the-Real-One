// → cn_slider.md#file
// @role: SliderControl — the drag surface

import { DEBUG_STATE } from '../de_state.js';
import { SLIDER_H, SLIDER_THUMB_R, drawRoundedRect } from './cn_metrics.js';
import { accent } from '../de_ink.js';
// → cn_slider.md#slidercontrol
export const SliderControl = {
  render(ctx, control, x, y, w, h, state) {
    const s = DEBUG_STATE.style;
    const { min, max } = control;
    const value = state.value ?? min;
    const frac = (max - min) !== 0 ? (value - min) / (max - min) : 0;
    const trackY = y + h / 2;
    const thumbX = x + frac * w;

    // → cn_slider.md#render
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    drawRoundedRect(ctx, x, trackY - SLIDER_H / 2, w, SLIDER_H, 3);
    ctx.fill();

    ctx.fillStyle = state.dragging
      ? accent(0.6)
      : accent(0.4);
    drawRoundedRect(ctx, x, trackY - SLIDER_H / 2, frac * w, SLIDER_H, 3);
    ctx.fill();

    ctx.fillStyle = state.dragging
      ? accent(1)
      : state.hover
        ? 'rgba(240,245,255,0.95)'
        : 'rgba(240,245,255,0.85)';
    ctx.beginPath();
    ctx.arc(thumbX, trackY, SLIDER_THUMB_R, 0, Math.PI * 2);    ctx.fill();

    ctx.strokeStyle = state.dragging
      ? accent(0.8)
      : 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = s.textDim;
    ctx.font = `10px ${s.font}`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    const displayVal = Number.isInteger(value) ? value : value.toFixed(2);
    ctx.fillText(String(displayVal), x + w, y - 2);
  },

  hitTest(control, x, y, bounds) {
    const { x: bx, y: by, w: bw, h: bh } = bounds;
    const trackY = by + bh / 2;

    const { min, max } = control;
    const value = control._state?.value ?? min;
    const frac = (max - min) !== 0 ? (value - min) / (max - min) : 0.5;
    const thumbX = bx + frac * bw;
    const thumbDist = Math.hypot(x - thumbX, y - trackY);
    if (thumbDist <= SLIDER_THUMB_R + 2) {
      return { hit: true, frac: (x - bx) / bw };
    }

    if (x >= bx && x <= bx + bw && y >= trackY - SLIDER_H / 2 && y <= trackY + SLIDER_H / 2) {
      return { hit: true, frac: (x - bx) / bw };
    }

    return null;
  },

  getBounds(control, x, y, w) {
    return { x, y, w, h: SLIDER_H + 4 };
  }
};
