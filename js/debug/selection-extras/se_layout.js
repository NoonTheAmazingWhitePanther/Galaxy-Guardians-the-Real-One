// → se_layout.md#file
// @role: layout and hitTest — where every piece goes, and what a finger landing there hits. The two must agree

import { GAP, TICKER_H, EYE_SIZE, EDGE, INSET, CORNER_BTN } from './se_metrics.js';
export const LAYOUT = {
  // → se_layout.md#layout
  layout(panel, w, h) {
    w = w || panel.w || 120;
    h = h ?? panel.h ?? 0;
    const boxH = w;

    const box = this.eyeOn
      ? { x: panel.x, y: panel.y - boxH - GAP, w, h: boxH }
      : null;

    const tickerY = this.eyeOn
      ? panel.y - boxH - GAP - TICKER_H - GAP    // → se_layout.md#tickery
      : panel.y + h + GAP;
    const ticker = { x: panel.x, y: tickerY, w, h: TICKER_H };

    // → se_layout.md#layout
    const eye = box
      ? { x: box.x + box.w - CORNER_BTN - 2, y: box.y + box.h - CORNER_BTN - 2, w: CORNER_BTN, h: CORNER_BTN }
      : { x: panel.x + w - EYE_SIZE - 4, y: panel.y - EYE_SIZE - 4, w: EYE_SIZE, h: EYE_SIZE };

    let controls = null;
    if (box) {
      controls = {
        up:    { x: box.x + INSET, y: box.y, w: box.w - INSET * 2, h: EDGE },
        down:  { x: box.x + INSET, y: box.y + box.h - EDGE, w: box.w - INSET * 2, h: EDGE },
        left:  { x: box.x, y: box.y + INSET, w: EDGE, h: box.h - INSET * 2 },
        right: { x: box.x + box.w - EDGE, y: box.y + INSET, w: EDGE, h: box.h - INSET * 2 },
        zoomOut: { x: box.x + 2, y: box.y + 2, w: CORNER_BTN, h: CORNER_BTN },
        zoomIn:  { x: box.x + box.w - CORNER_BTN - 2, y: box.y + 2, w: CORNER_BTN, h: CORNER_BTN },
        fit:     { x: box.x + 2, y: box.y + box.h - CORNER_BTN - 2, w: CORNER_BTN, h: CORNER_BTN },
      };
    }

    return { box, ticker, eye, controls };
  },

  hitTest(panel, x, y, w, h) {
    const { box, ticker, eye, controls } = this.layout(panel, w, h);
    const inRect = (r) => r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

    if (inRect(eye)) return 'eye';
    if (controls) {
      if (inRect(controls.zoomIn))  return 'zoom-in';
      if (inRect(controls.zoomOut)) return 'zoom-out';
      if (inRect(controls.fit))     return 'fit';
      if (inRect(controls.up))    return 'pan-up';
      if (inRect(controls.down))  return 'pan-down';
      if (inRect(controls.left))  return 'pan-left';
      if (inRect(controls.right)) return 'pan-right';
    }
    if (inRect(box)) return 'drag';
    if (inRect(ticker)) return 'drag';
    return null;
  },
};
