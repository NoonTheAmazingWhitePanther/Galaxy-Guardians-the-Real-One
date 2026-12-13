// → se_metrics.md#file
// @role: the eight sizes and the two hold rates, plus HELD_KEY. ONE copy of the numbers layout, hitTest and draw must all agree on
const GAP        = 6;     // → se_metrics.md#gap
const TICKER_H   = 20;
const EYE_SIZE   = 22;     // → se_metrics.md#eye-size
const ZOOM_MIN   = 3;      // → se_metrics.md#zoom-min
const EDGE       = 22;     // → se_metrics.md#edge
const INSET      = 26;     // → se_metrics.md#inset
const CORNER_BTN = 22;     // → se_metrics.md#corner-btn

const PAN_FRACTION_PER_SEC  = 0.5;   // → se_metrics.md#pan-fraction-per-sec
const ZOOM_UNITS_PER_SEC    = 0.6;   // → se_metrics.md#zoom-units-per-sec

const HELD_KEY = {
  'pan-up': 'up', 'pan-down': 'down', 'pan-left': 'left', 'pan-right': 'right',
  'zoom-in': 'zoomIn', 'zoom-out': 'zoomOut'
};

export {
  GAP, TICKER_H, EYE_SIZE, ZOOM_MIN, EDGE, INSET, CORNER_BTN,
  PAN_FRACTION_PER_SEC, ZOOM_UNITS_PER_SEC, HELD_KEY,
};
