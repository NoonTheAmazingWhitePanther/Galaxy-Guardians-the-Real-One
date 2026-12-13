// → cn_knob.md#file
// @role: KnobControl — the only control that draws from the baked slider atlas

import { DEBUG_STATE } from '../de_state.js';
import { SliderAtlas } from '../de_slider-atlas.js';
import { knobR } from './cn_metrics.js';
import { accent } from '../de_ink.js';
// → cn_knob.md#knobcontrol
export const KnobControl = {
  render(ctx, control, x, y, w, h, state) {
    const s = DEBUG_STATE.style;
    const { min, max } = control;
    const value = state.value ?? min;
    const frac = (max - min) !== 0 ? (value - min) / (max - min) : 0;
    const cx = x + knobR();
    const cy = y + knobR();
    const d = knobR() * 2;

    // → cn_knob.md#render
    const atlas = SliderAtlas.rotary();
    if (atlas && atlas.canvas) {
      const i = atlas.frameIndex(frac);
      const src = atlas.frameSrc(i);
      ctx.drawImage(atlas.canvas, src.sx, src.sy, src.sw, src.sh, cx - knobR(), cy - knobR(), d, d);
      if (state.dragging || state.hover) {
        ctx.strokeStyle = state.dragging ? accent(0.9) : 'rgba(255,255,255,0.35)';
        ctx.lineWidth = state.dragging ? 2 : 1;
        ctx.beginPath(); ctx.arc(cx, cy, knobR() * 0.82, 0, Math.PI * 2); ctx.stroke();
      }
    } else {
      ctx.fillStyle = state.dragging ? accent(0.3) : state.hover ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.08)';
      ctx.beginPath(); ctx.arc(cx, cy, knobR(), 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 1; ctx.stroke();
      const angle = -Math.PI / 2 + frac * Math.PI * 1.5;
      const il = knobR() * 0.7;
      ctx.strokeStyle = 'rgba(240,245,255,0.85)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(angle) * il, cy + Math.sin(angle) * il); ctx.stroke();
    }

    ctx.fillStyle = s.textDim;
    ctx.font = `10px ${s.font}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    const displayVal = Number.isInteger(value) ? value : value.toFixed(2);
    ctx.fillText(String(displayVal), cx, cy + knobR() + 2);
  },

  hitTest(control, x, y, bounds) {
    const { x: bx, y: by } = bounds;    const cx = bx + knobR();
    const cy = by + knobR();
    const dist = Math.hypot(x - cx, y - cy);
    if (dist <= knobR() + 2) {
      return { hit: true };
    }
    return null;
  },

  getBounds(control, x, y) {
    return { x, y, w: knobR() * 2, h: knobR() * 2 + 16 };
  }
};
