// → cn_metrics.md#file
// @role: every size constant in one place, plus drawRoundedRect — the one shared drawing helper

import { DEBUG_STATE } from '../de_state.js';
// → cn_metrics.md#btn-w
const BTN_W = 22;
const BTN_H = 18;
const BTN_GAP = 3;
const SLIDER_H = 12;
const SLIDER_THUMB_R = 6;
// → cn_metrics.md#knobr
const knobR = () => (DEBUG_STATE.style.knobR || 14);
const DROPDOWN_H = 20;
const DROPDOWN_ITEM_H = 18;
const CHECKBOX_SIZE = 16;
const COLOR_SWATCH_W = 40;const COLOR_SWATCH_H = 18;
const COLOR_PALETTE_COLS = 6;
const COLOR_PALETTE_ITEM_SIZE = 16;

// → cn_metrics.md#drawroundedrect
function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export {
  BTN_W, BTN_H, BTN_GAP,
  SLIDER_H, SLIDER_THUMB_R, knobR,
  DROPDOWN_H, DROPDOWN_ITEM_H,
  CHECKBOX_SIZE,
  COLOR_SWATCH_W, COLOR_SWATCH_H, COLOR_PALETTE_COLS, COLOR_PALETTE_ITEM_SIZE,
  drawRoundedRect,
};
