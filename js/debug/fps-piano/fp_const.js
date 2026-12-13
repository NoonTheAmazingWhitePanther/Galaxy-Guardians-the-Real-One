// → fp_const.md#file
// @role: THE PIANO CONSTANTS — every fixed number the Piano draws by, gathered into one table so a layout change is a one-line edit

export const TRAIL = 12;
export const KEY_CAP = 240;
export const KEY_LABEL = Array.from({ length: KEY_CAP }, (_, i) => String(i));

// → fp_const.md#subdivs
// THE SUBDIVISION, not an absolute rate. A key is one screen frame; a sub-slot
// is one REGION of that frame. Dividing by 3 means three regions cycled inside
// one beat, so at 15Hz the scene is fully repainted 15 times a second while
// something on screen changes 45 times. An absolute list could not promise
// that: 60 against 8 keys is 7.5 sub-slots and no box divides evenly.
//
// THE LADDER IS LONG NOW, and length is the point. Six rungs stopping at 8 was
// not a statement about what the mechanism can do — RenderPulse takes any
// integer and re_partial holds MAX_REGIONS at 256 — it was the width of one
// row of chips. That is a layout limit wearing a model's clothes, so the strip
// wraps (simGrid) and the ladder says what is actually reachable.
//
// NOT A CONTINUOUS RANGE, on purpose. These are the counts a beat divides into
// without a remainder anyone has to look at, and every one of them has a
// factor pair subGrid can draw as a rectangle. 5, 15 and their kin are here
// because a stripe row is a legitimate cut, not a fallback.
//
// THE HIGH RUNGS ARE UNMEASURED. x24 at 60Hz is 1,440 sub-slots a second and
// the POCO has voted on none of it. They are reachable, not recommended.
//
// 256 IS A CHOSEN CEILING, NOT AN ENGINE ONE. Nothing in RenderPulse or in
// rebuildTemporal stops at any number — the pattern is a Uint8Array(slots x
// div) and 60 x 256 is 15KB, which is nothing. What is NOT nothing is the
// board: it draws and hit-tests one rect per sub-slot per key, so x256 at 60
// keys asks for 15,360 fillRects a frame. That wall is arithmetic, it is
// stated here rather than discovered, and it has no guard yet.
export const SUB_DIVS = [
  1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 16, 20, 24, 32,
  40, 48, 64, 80, 96, 128, 160, 192, 256,
];

// → fp_const.md#orders
// TWO CHIPS AND NOT THREE. ON DEMAND was asked for and is not built, and a
// chip that lights for a mode the renderer cannot enter is worse than no chip:
// the finger reports it works. It goes on the board the day it is wired.
export const ORDER_CHIPS = [
  { act: 'ord0', label: '+1' },
  { act: 'ord1', label: 'RND' },
];

// → fp_const.md#subgrid
// EXACT FILL IS THE LAW HERE. cols x rows must equal the count, or a box
// carries an empty cell that reads as a region nobody draws. Every SUB_DIVS
// entry has a factor pair; anything else falls back to stripes, which always
// fills.
export function subGrid(count) {
  const n = Math.max(1, count | 0);
  if (n === 1) return { cols: 1, rows: 1 };
  let best = { cols: n, rows: 1 }, bd = Infinity;
  for (let c = 1; c <= n; c++) {
    if (n % c !== 0) continue;
    const r = n / c, d = Math.abs(c - r * 2);
    if (d < bd) { bd = d; best = { cols: c, rows: r }; }
  }
  return best;
}
// → fp_const.md#screenrates
// THE LOW RATES ARE HARDWARE, NOT A STUNT. E-paper monitors sold today run
// about 1-15Hz, ~10Hz typical; only the newest grayscale panels reach 60. A
// rate the engine cannot select is a device it cannot serve.
export const SCREEN_RATES = [
  5, 8, 10, 12, 15, 18, 20, 22, 25, 27, 28, 30, 34, 38, 42, 45, 48,
  60, 90, 120, 144, 240,
];
export const SCREEN_MIN = 5;

// → fp_const.md#bands
// TWO LINES, AND 60 ALWAYS STARTS THE SECOND. The break is declared, not left
// to whatever the wrap arithmetic happens to produce at this width — a band
// that begins wherever the row ran out is not a band, it is an accident.
//
// GREEN IS A CLAIM, so only the rates that earn it are tinted: 5..30 is the
// saver range. 34..48 sit on the first line because they are under 60, and
// they are NOT tinted, because nobody has measured them saving anything.
export const SAVER_MAX = 30;
export const STANDARD_MIN = 60;
export const RATE_BANDS = [
  { title: '🍀 BATTERY SAVER', rates: SCREEN_RATES.filter(v => v < STANDARD_MIN) },
  { title: 'STANDARD',         rates: SCREEN_RATES.filter(v => v >= STANDARD_MIN) },
];
export const SCREEN_MAX = 240;

// → fp_const.md#uncapped
// INFINITY, SPELLED AS AN INTEGER. The uncapped sentinel must survive
// co_prefs-store's JSON.stringify round trip, and JSON has no Infinity — it
// writes null, which would come back as a target of 0 on the next boot and
// poison every rate in the app permanently. One million Hz is above any panel
// that exists or is being announced (480, 720, 1300), is a plain finite integer
// across JSON and structured clone alike for a future worker or wasm boundary,
// and resolves through Math.min(panel, target) to exactly the panel every time.
export const SCREEN_UNCAPPED = 1000000;
export const INF_W = 22;

// → fp_const.md#cleandivisors
// A CLEAN 0 IS THE GOOD ANSWER. A fixed preset only earns a button when it
// divides the key count with no remainder — 1/4 at 90 keys is 22.5 keys and
// cannot be drawn, so it is not offered. Derived, never hardcoded: the list
// is a different list at every rate.
export function cleanDivisors(n) {
  const out = [];
  for (let k = 2; k <= n; k++) if (n % k === 0) out.push(k);
  return out;
}

export const TITLE_ROW_H = 22;
export const HZ_ROW_H = 34;
export const KNOB_LABEL_H = 11;
export const KNOB_CHIP_H  = 16;
export const KNOB_ROW_GAP = 3;
export const KNOB_MIN_W   = 26;

export const WIN_MIN_W = 230;
export const WIN_MIN_H = 340;
export const DOC_PAD = 10;
export const SIDE = 10;

export const CELL_GAP = 3;
export const MIN_CELL = 16;
// → fp_const.md#max-cell
// THE CEILING THE FLOOR NEVER HAD. MIN_CELL stopped a key shrinking below a
// thumb; nothing stopped one GROWING. The cell is contentW divided by the
// column count, so a low key count spent the whole width on a handful of
// boxes: at 250px of content, five keys drew at 48px each while sixty drew at
// 23px. Same board, same window, boxes twice the size — and the eye reads that
// as two different instruments rather than one instrument at two rates.
//
// 32 IS 0.67 OF THE 48 THAT CASE PRODUCED, which is where the number came
// from. It is a ceiling and not a multiplier on purpose: scaling every cell by
// 0.67 would have taken the sixty-key cell from 23px to 15px, under MIN_CELL,
// and broken the case that already worked in order to fix the one that did
// not. A ceiling touches only the boards that were over it.
export const MAX_CELL = 32;
// → fp_const.md#fillrow
// THE FILL ROW sits under the chip strip, and the chip strip is no longer one
// row. So the head is DERIVED, the way the header already derives its own
// height from knobBlockH — a fixed BOARD_HEAD_H would have put the fill track
// on top of the second row of chips at any width narrow enough to wrap.
//
// AT ONE ROW THE ARITHMETIC IS THE OLD CONSTANTS EXACTLY: 26 + 20 + 2 = 48,
// and 48 + 20 + 4 = 72. Nothing moved for a piano that still fits on a line.
export const FILL_ROW_H = 20;
export const SIM_STRIP_Y = 26;
export const SIM_STRIP_H = 20;
export const SIM_ROW_GAP = 4;
export const SUB_MIN_W = 30;

// → fp_const.md#simgrid
// THE CHIP STRIP WRAPS. Same shape as knobGrid and for the same reason: a
// ladder of fifteen divisions plus two order chips cannot sit on one line at
// 230px without 10px chips, and a chip you cannot hit is not a control.
export function simGrid(contentW, count) {
  const span = Math.max(40, contentW - 18);
  const cols = Math.max(1, Math.min(count,
    Math.floor((span + CHIP_GAP) / (SUB_MIN_W + CHIP_GAP))));
  return { cols, rows: Math.ceil(count / cols),
           w: (span - CHIP_GAP * (cols - 1)) / cols };
}

export function simBlockH(contentW, count) {
  const g = simGrid(contentW, count);
  return g.rows * (SIM_STRIP_H + SIM_ROW_GAP) - SIM_ROW_GAP;
}

export function fillRowY(contentW, count) {
  return SIM_STRIP_Y + simBlockH(contentW, count) + 2;
}

export function boardHeadH(contentW, count) {
  return fillRowY(contentW, count) + FILL_ROW_H + 4;
}

export function simCount() {
  return SUB_DIVS.length + ORDER_CHIPS.length;
}

export const SECTION_GAP = 10;
export const SECTION_PAD = 9;
export const SECTION_MIN_W = 150;
export const SECTION_H = 230;
export const ALPHA_H = 96;

export const BUTTON_H = 28;
export const BUTTON_GAP = 6;
export const CHIP_GAP = 3;
export const AUTO_W = 46;
export const VALUE_W = 48;
export const SLIDER_H = 20;

// → fp_const.md#knobgrid
// THE HEADER IS NO LONGER A FIXED HEIGHT. Twenty-two rates cannot sit on one
// line at 360 CSS px without 15px chips, which is under any honest thumb
// target. So the strip wraps and the header grows with it — and every reader
// of the header height has to ask for it rather than import a number.
export function knobGrid(width, count) {
  const span = Math.max(40, width - SIDE * 2);
  const cols = Math.max(1, Math.min(count,
    Math.floor((span + CHIP_GAP) / (KNOB_MIN_W + CHIP_GAP))));
  return { cols, rows: Math.ceil(count / cols),
           w: (span - CHIP_GAP * (cols - 1)) / cols };
}

export function knobBlockH(width) {
  let h = 4;
  for (const b of RATE_BANDS) {
    const g = knobGrid(width, b.rates.length);
    h += KNOB_LABEL_H + g.rows * (KNOB_CHIP_H + KNOB_ROW_GAP);
  }
  return h + 2;
}

// → fp_const.md#tabrow
// THE TAB STRIP SITS BETWEEN THE TITLE ROW AND THE Hz ROW, and every reader of
// "below the title" now asks for HEAD_TOP instead of TITLE_ROW_H. Three places
// meant that and each had the constant inlined; a strip inserted without this
// would have drawn the Hz slider on top of the tabs in one file and under them
// in another. One producer for the offset — the same reason titleH exists.
export const TAB_ROW_H = 20;
export const HEAD_TOP  = TITLE_ROW_H + TAB_ROW_H;

export function titleH(width) {
  return HEAD_TOP + HZ_ROW_H + knobBlockH(width);
}

// → fp_const.md#chromeh
// ONLY THE FPS TAB CARRIES THE Hz SLIDER AND THE RATE LADDER. The reader tabs
// have nothing to set — they display three counters each — so they pay the
// title row and the strip and nothing else. This is the "deactivate where
// possible" half: a tab that is not showing costs no layout, and a tab that has
// no controls costs no control geometry.
export function chromeH(width, tab) {
  return tab === 'fps' ? titleH(width) : HEAD_TOP;
}

export const TAP_SLOP = 8;
export const CHIP_SLOP = 5;
export const PAINT_STEP = 3;
