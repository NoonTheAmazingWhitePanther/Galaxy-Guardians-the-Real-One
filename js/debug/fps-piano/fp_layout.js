// → fp_layout.md#file
// @role: THE PIANO REFLOW — turns the current window width into a board shape, button grids and section columns; the only file that decides where anything sits

import {
  DOC_PAD, CELL_GAP, MIN_CELL, MAX_CELL, boardHeadH, simCount, SECTION_GAP, SECTION_PAD,
  SECTION_MIN_W, SECTION_H, ALPHA_H, BUTTON_H, BUTTON_GAP, titleH,
  cleanDivisors,
} from './fp_const.js';
import { PS, ensureWindow, resetWindow } from './fp_state.js';
import { RenderPulse } from '../../core/co_render-pulse.js';
import { PulseAdapt } from '../../core/render-pulse/rp_adapt.js';
import { AutoM1 } from '../../core/render-pulse/rp_auto-m1.js';
import { Red } from '../../core/render-pulse/rp_red.js';

// → fp_layout.md#boardcols
// TEN COLUMNS, AND A SHORT LAST ROW IS FINE. The old rule hunted for the
// largest exact divisor from 11 down, which meant 15 keys found 5 and 45 found
// 9 while every rate around them drew 10. Stepping the piano from 15Hz to 20Hz
// RE-COLUMNED the board — the keys moved under the thumb, and a control that
// relocates when a neighbouring value is chosen reads as a different control.
//
// EXACT FILL IS NOT A LAW AT THIS LEVEL. It is one for subGrid, where an empty
// cell inside a key would read as a region nobody draws. A short last ROW is
// just the end of the keys; there is nothing there to misread. So 12 keeps its
// twelve (it divides and it already aligns), and everything else takes ten and
// runs ragged.
export function boardCols(n) {
  // ONE COLUMN COUNT, FULL STOP. 12 and 24 were left on twelve because they
  // divide exactly, and that reintroduced the same fault at a different rate:
  // stepping 10Hz to 12Hz still re-columned the board, still moved every key
  // under the thumb, and still drew a 19px cell where its neighbours drew 23.
  // Exact division was never the property being protected — a stable key
  // position was. The function survives as a function only because the board
  // asks it by name; it now has one answer.
  return 10;
}

// → fp_layout.md#boardshape
// THE OFFSET LIVES HERE BECAUSE THE BOARD IS DRAWN TWICE. fp_board paints the
// keys and fp_rects hit-tests them, from the same arithmetic held in two
// files. Centring by adding a term at each site would have been two copies of
// one number, and the day they disagree the finger lands one cell off what the
// eye sees — silently, because nothing throws. So the shape carries its own
// origin and both sites read it.
export function boardShape(contentW) {
  const keys = RenderPulse.slots;
  const cols = boardCols(keys), rows = Math.ceil(keys / cols);
  const gap  = contentW < 330 ? 2 : CELL_GAP;
  const fit  = Math.floor((contentW - (cols - 1) * gap) / cols);
  const cell = Math.max(MIN_CELL, Math.min(MAX_CELL, fit));
  const used = cols * cell + (cols - 1) * gap;
  // Under the ceiling the board no longer fills the width, so it is centred in
  // what is left. Never negative: MIN_CELL can still push it wider than the
  // content, and shifting left in that case would hide the first column.
  const ox = Math.max(0, Math.floor((contentW - used) / 2));
  return { cols, rows, cell, gap, used, ox };
}

export function sectionColumns(contentW) {
  if (contentW >= SECTION_MIN_W * 3 + 2 * SECTION_GAP) return 3;
  if (contentW >= SECTION_MIN_W * 2 + SECTION_GAP) return 2;
  return 1;
}

export function buttonGrid(contentW, count, minW = 62) {
  const cols = Math.max(1, Math.min(count, Math.floor((contentW + BUTTON_GAP) / (minW + BUTTON_GAP))));
  const w    = Math.max(48, (contentW - (cols - 1) * BUTTON_GAP) / cols);
  const rows = Math.ceil(count / cols);
  return { cols, w, rows };
}

// → fp_layout.md#docmetrics
// TAKES A WIDTH NOW, INSTEAD OF READING THE WINDOW. Every number below is a
// function of the content width and nothing else; PS.win.w was simply where
// that width happened to live. A hosted section has a width and no window, so
// reading PS.win would have made it lay itself out against a rectangle it is
// not being drawn into — and the two would disagree silently, because nothing
// in this file compares them.
//
// Default preserved so the windowed path is byte-identical.
function docMetrics(winW = PS.win.w) {
  const contentW = Math.max(180, winW - DOC_PAD * 2);
  const board  = boardShape(contentW);
  const boardH = boardHeadH(contentW, simCount()) + DOC_PAD + board.rows * (board.cell + board.gap) - board.gap + DOC_PAD + 8;

  const fixedGrid = buttonGrid(contentW, 1 + cleanDivisors(RenderPulse.slots).length, 54);
  const fixedH    = 38 + fixedGrid.rows * (BUTTON_H + BUTTON_GAP) + SECTION_PAD;

  const lowerCols = sectionColumns(contentW);
  const lowerW    = (contentW - (lowerCols - 1) * SECTION_GAP) / lowerCols;
  const lowerRows = Math.ceil(3 / lowerCols);
  const lowerH    = lowerRows * SECTION_H + (lowerRows - 1) * SECTION_GAP;

  const lowerStart = boardH + SECTION_GAP;
  const totalH = lowerStart + fixedH + SECTION_GAP + ALPHA_H + SECTION_GAP + lowerH + DOC_PAD;
  return { contentW, board, boardH, fixedGrid, fixedH,
           lowerCols, lowerW, lowerH, lowerStart, totalH };
}

// → fp_layout.md#metricsforwidth
// THE SAME METRICS, FOR A RECTANGLE THAT IS NOT THE WINDOW. `sx`/`sy` are the
// document origin, which for a hosted section is its own top-left plus the
// same padding the window uses — so a board drawn in a cell sits the same
// distance from its edge as it does in the Piano.
//
// IT DOES NOT TOUCH PS. No ensureWindow, no resetWindow, no docScrollY clamp.
// A section rendering in a cell must not move the window, must not resize it
// and must not scroll it: ru_01, for a surface whose entire job is to report
// on the frame it is drawn in.
export function metricsForWidth(cssW, cssH) {
  const winW = Math.max(180 + DOC_PAD * 2, cssW);
  const m = docMetrics(winW);
  return { ...m, sx: DOC_PAD, sy: DOC_PAD, hostW: cssW, hostH: cssH,
           viewportH: Math.max(1, cssH - DOC_PAD * 2), scrollViewport: Math.max(1, cssH - DOC_PAD * 2), maxY: 0 };
}

export function layout() {
  ensureWindow();
  resetWindow();
  const m = docMetrics();
  const viewportH     = Math.max(80, PS.win.h - titleH(PS.win.w));
  const scrollViewport = Math.max(1, viewportH - m.lowerStart);
  const lowerTotal     = Math.max(0, m.totalH - m.lowerStart);
  const maxY = Math.max(0, lowerTotal - scrollViewport);
  PS.docScrollY = Math.max(0, Math.min(maxY, PS.docScrollY));
  return { ...m, viewportH, scrollViewport, maxY,
           sx: PS.win.x + DOC_PAD, sy: PS.win.y + titleH(PS.win.w) + DOC_PAD };
}

const ty = (y, l) => l.sy + y - PS.docScrollY;

const section = (x, y, w, h, title, l) =>
  ({ type: 'sectionBox', x: l.sx + x, y: ty(y, l), w, h, title, docX: x, docY: y, docW: w, docH: h });

const button = (x, y, w, h, label, act, l) =>
  ({ type: 'button', docX: x, docY: y, x: l.sx + x, y: ty(y, l), w, h, label, act });

export function controlLayout(l) {
  if (PS.controls && PS.controls.rev === PS.patternRev && PS.controls.scroll === PS.docScrollY) {
    return PS.controls.value;
  }
  const out = [];
  const w = l.contentW;
  let y = l.boardH + SECTION_GAP;

  out.push(section(0, y, w, l.fixedH, `PRESETS  •  FIXED  (${RenderPulse.slots} / N)`, l));
  const fixed = [['ALL', 'all'], ...cleanDivisors(RenderPulse.slots).map(n => [`1/${n}`, `fixed${n}`])];
  const fy = y + 34;
  fixed.forEach((it, i) => {
    const row = Math.floor(i / l.fixedGrid.cols), col = i % l.fixedGrid.cols;
    out.push(button(col * (l.fixedGrid.w + BUTTON_GAP), fy + row * (BUTTON_H + BUTTON_GAP),
                    l.fixedGrid.w, BUTTON_H, it[0], it[1], l));
  });
  y += l.fixedH + SECTION_GAP;

  // → fp_layout.md#alphaplay
  // A PRESSURE SECTION: the track is the control and the chips are shortcuts
  // into it, so the slider and every preset write the same one knob.
  out.push(section(0, y, w, ALPHA_H, 'ALPHA PLAY  •  BLIT PRESSURE', l));
  out.push({ type: 'alpha', docX: 9, docY: y + 34, x: l.sx + 9, y: ty(y + 34, l),
             w: w - 18, h: 26 });
  const APRESET = [['1', 'a1'], ['8', 'a8'], ['24', 'a24'], ['64', 'a64'],
                   ['128', 'a128'], ['255', 'a255']];
  const apw = (w - 18 - BUTTON_GAP * (APRESET.length - 1)) / APRESET.length;
  APRESET.forEach((it, i) => {
    out.push(button(9 + i * (apw + BUTTON_GAP), y + ALPHA_H - BUTTON_H - 9,
                    apw, BUTTON_H, it[0], it[1], l));
  });
  y += ALPHA_H + SECTION_GAP;

  const cols = l.lowerCols, colW = l.lowerW;
  for (let i = 0; i < 3; i++) {
    const row = Math.floor(i / cols), col = i % cols;
    const title = i === 0 ? 'CONFIGURATION' : i === 1 ? 'STATISTICS' : 'INFO';
    out.push(section(col * (colW + SECTION_GAP), y + row * (SECTION_H + SECTION_GAP), colW, SECTION_H, title, l));
  }

  const rowW = colW - 18;
  out.push({ type: 'checkup', docX: 9, docY: y + 38, x: l.sx + 9, y: ty(y + 38, l), w: rowW, h: 44 });
  const acts = [[PulseAdapt.label, 'adapt'], [AutoM1.label, 'm1'], [Red.label, 'red1'],
                ['EVEN', 'even'], ['2', 'red2'], ['3', 'red3'], ['4', 'red4']];
  const aw = (rowW - BUTTON_GAP) / 2;
  acts.forEach((it, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    out.push(button(9 + col * (aw + BUTTON_GAP), y + 92 + row * (BUTTON_H + BUTTON_GAP),
                    aw, BUTTON_H, it[0], it[1], l));
  });

  const value = { items: out, controlY: y, contentEnd: y + l.lowerH };
  PS.controls = { rev: PS.patternRev, scroll: PS.docScrollY, value };
  return value;
}
