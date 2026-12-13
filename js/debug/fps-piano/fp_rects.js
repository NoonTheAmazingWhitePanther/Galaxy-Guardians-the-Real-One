// → fp_rects.md#file
// @role: THE PIANO HITBOXES — the single geometry source shared by the painter and the pointer, so a control can never be drawn in one place and tapped in another

import {
  SUB_DIVS, ORDER_CHIPS, subGrid, RATE_BANDS, SAVER_MAX, HZ_ROW_H, HEAD_TOP, chromeH,
  KNOB_LABEL_H, KNOB_CHIP_H, KNOB_ROW_GAP, knobGrid,
  DOC_PAD, SIDE, AUTO_W, INF_W, VALUE_W, SLIDER_H, CHIP_GAP,
  SIM_STRIP_Y, SIM_STRIP_H, SIM_ROW_GAP, FILL_ROW_H,
  simGrid, simCount, fillRowY, boardHeadH,
} from './fp_const.js';
import { RenderPulse } from '../../core/co_render-pulse.js';
import { PS } from './fp_state.js';
import { tabGeom } from './fp_tabs.js';
import { controlLayout } from './fp_layout.js';

export function headerGeom(width) {
  // → fp_rects.md#inf
  // THE INFINITY KEY SITS BESIDE AUTO, NOT IN THE LADDER. Both are modes; the
  // ladder is rates. A mode inside the rate strip would be reachable by a slider
  // drag, and a drag that lands on a mode is not a rate control.
  const infX   = SIDE + AUTO_W + 4;
  const trackX = infX + INF_W + 8;
  const valueX = Math.max(trackX + 40, width - SIDE - VALUE_W);
  const track  = { x: trackX, y: HEAD_TOP + 7, w: Math.max(30, valueX - 8 - trackX), h: SLIDER_H };
  const auto   = { x: SIDE, y: HEAD_TOP + 7, w: AUTO_W, h: SLIDER_H };
  const inf    = { x: infX, y: HEAD_TOP + 7, w: INF_W,  h: SLIDER_H };
  const value  = { x: valueX, y: HEAD_TOP + 7, w: VALUE_W, h: SLIDER_H };

  return { auto, inf, track, value, knobs: knobCells(width) };
}

// → fp_rects.md#knobcells
// THE ONE KNOB GEOMETRY. Labels and chips come out of the same walk, so a band
// heading can never sit over a row that belongs to the other band.
export function knobCells(width) {
  const labels = [], chips = [];
  let y = HEAD_TOP + HZ_ROW_H + 4;
  for (const b of RATE_BANDS) {
    const g = knobGrid(width, b.rates.length);
    labels.push({ title: b.title, x: SIDE, y, saver: b.rates[0] <= SAVER_MAX });
    y += KNOB_LABEL_H;
    b.rates.forEach((v, i) => {
      const c = i % g.cols, r = Math.floor(i / g.cols);
      chips.push({ v, saver: v <= SAVER_MAX,
                   x: SIDE + c * (g.w + CHIP_GAP),
                   y: y + r * (KNOB_CHIP_H + KNOB_ROW_GAP),
                   w: g.w, h: KNOB_CHIP_H });
    });
    y += g.rows * (KNOB_CHIP_H + KNOB_ROW_GAP);
  }
  return { labels, chips };
}

// → fp_rects.md#simgeom
// ONE STRIP, EVERY CHIP ON IT. The division chips and the order chips share
// the row, so the divisor is the TOTAL count — sizing the row for SUB_DIVS
// alone and then drawing eight chips is how a control ends up drawn in one
// place and tapped in another, which is the fault this file exists to prevent.
export function simGeom(contentW) {
  const n = simCount();
  const g = simGrid(contentW, n);
  return { x: 9, w: Math.max(16, g.w), gap: CHIP_GAP, h: SIM_STRIP_H,
           y: SIM_STRIP_Y, rowGap: SIM_ROW_GAP,
           cols: g.cols, rows: g.rows, count: n };
}

// → fp_rects.md#simcell
// ONE INDEX IN, ONE RECT OUT. The painter and the pointer both ask this and
// neither does the row arithmetic itself, which is the same law subCells was
// written to keep.
export function simCell(g, i) {
  const c = i % g.cols, r = Math.floor(i / g.cols);
  return { x: g.x + c * (g.w + g.gap), y: g.y + r * (g.h + g.rowGap),
           w: g.w, h: g.h };
}

// → fp_rects.md#fillgeom
// THE FILL TRACK. Label on the left, track filling the rest — the same shape
// the Hz slider and the checkup control already use, so a finger that has
// learned one has learned this. ONE source for the drawn track and the tapped
// track, which is the whole reason this file exists.
export function fillGeom(contentW) {
  const labelW = 56;
  const x = 9 + labelW;
  return { labelX: 9, labelW, x, y: fillRowY(contentW, simCount()) + 5,
           w: Math.max(24, contentW - 18 - labelW), h: FILL_ROW_H - 10 };
}

// → fp_rects.md#subcells
// THE ONE SUB-SLOT GEOMETRY. It was written twice — here and in fp_board — and
// two copies of a hit-test is exactly what this file exists to prevent.
export function subCells(cell, count) {
  const g = subGrid(count);
  const sg = 2;
  return { ...g, sg,
           sw: (cell - sg * (g.cols - 1)) / g.cols,
           sh: (cell - sg * (g.rows - 1)) / g.rows };
}

function headerRects() {
  const out = [];
  const g = headerGeom(PS.win.w);
  const ox = PS.win.x, oy = PS.win.y;
  out.push({ act: 'hzAuto',   x: ox + g.auto.x,  y: oy + g.auto.y,  w: g.auto.w,  h: g.auto.h });
  out.push({ act: 'hzInf',    x: ox + g.inf.x,   y: oy + g.inf.y,   w: g.inf.w,   h: g.inf.h });
  out.push({ act: 'hzSlider', x: ox + g.track.x, y: oy + g.track.y - 4, w: g.track.w, h: g.track.h + 8 });
  for (const k of g.knobs.chips) {
    out.push({ act: `hz${k.v}`, x: ox + k.x, y: oy + k.y, w: k.w, h: k.h });
  }
  return out;
}

function simRects(l) {
  const g = simGeom(l.contentW);
  const acts = [...SUB_DIVS.map(v => `sub${v}`), ...ORDER_CHIPS.map(c => c.act)];
  return acts.map((act, i) => {
    const r = simCell(g, i);
    return { act, x: l.sx + r.x, y: l.sy + r.y, w: r.w, h: r.h };
  });
}

// → fp_rects.md#fillrects
// A GENEROUS TAP TARGET. The drawn track is thin; the hitbox is the whole row,
// because a 10px-high slider on a phone is a control you have to aim at.
function fillRects(l) {
  const g = fillGeom(l.contentW);
  return [{ act: 'fillSlider', x: l.sx + g.x, y: l.sy + fillRowY(l.contentW, simCount()),
            w: g.w, h: FILL_ROW_H,
            trackX: l.sx + g.x, trackW: g.w }];
}

function boardRects(l) {
  const out = [];
  const { cols, cell, gap, ox } = l.board;
  const gridY = boardHeadH(l.contentW, simCount()) + DOC_PAD;
  for (let i = 0; i < RenderPulse.slots; i++) {
    const c = i % cols, r = Math.floor(i / cols);
    // ox comes from boardShape, not from a second centring sum here — the
    // paint reads the same field, so the finger and the eye cannot drift.
    const bx = l.sx + ox + c * (cell + gap);
    const by = l.sy + gridY + r * (cell + gap);
    const a = l.offsets[i], z = l.offsets[i + 1], count = Math.max(0, z - a);
    const { cols: innerCols, sg, sw, sh } = subCells(cell, count);
    for (let s = 0; s < count; s++) {
      const sc = s % innerCols, sr = Math.floor(s / innerCols);
      out.push({ act: 'slot', i: a + s, frame: i,
                 x: bx + sc * (sw + sg), y: by + sr * (sh + sg), w: sw, h: sh });
    }
  }
  return out;
}

export function makeRects(l) {
  const CH = chromeH(PS.win.w, PS.tab);

  // → fp_rects.md#tabrects
  // THE TAB STRIP IS THE ONLY GEOMETRY EVERY TAB CARRIES. It is pushed first so
  // that a strip cell always wins the hit test against anything a board might
  // later place under it — hitRect walks backwards, so `title` sitting below in
  // this list would otherwise swallow a tap on the strip and start a drag.
  const tabs = tabGeom(PS.win.w).map(c => ({
    act: 'tab', id: c.id,
    x: PS.win.x + c.x, y: PS.win.y + c.y, w: c.w, h: c.h,
  }));

  PS.rects = [
    { act: 'title', x: PS.win.x, y: PS.win.y, w: PS.win.w, h: CH },
    { act: 'documentViewport', x: PS.win.x + 1, y: PS.win.y + CH,
      w: Math.max(0, PS.win.w - 2), h: Math.max(0, PS.win.h - CH - 1) },
  ];

  // ONLY THE ACTIVE TAB IS LAID OUT. This is the whole cost answer: a reader tab
  // builds two rects and a strip, not a slider, an infinity key, twenty-two rate
  // chips, sixty slots and a control column. Four tabs cost one board.
  if (PS.tab === 'fps') {
    const withOffsets = { ...l, offsets: PS.slotOffsets };
    PS.rects.push(
      ...headerRects(),
      ...simRects(withOffsets),
      ...fillRects(withOffsets),
      ...boardRects(withOffsets),
    );
    for (const item of controlLayout(l).items) {
      if (item.type === 'button' || item.type === 'checkup' || item.type === 'alpha') {
        PS.rects.push({ ...item, act: item.act || item.type });
      }
    }
  }

  PS.rects.push(...tabs);
}

const PASSIVE = new Set(['title', 'slot', 'documentViewport', 'checkup', 'alpha', 'hzSlider', 'hzAuto', 'fillSlider']);

export function hitRect(px, py, act = null) {
  for (let i = PS.rects.length - 1; i >= 0; i--) {
    const r = PS.rects[i];
    if (act && r.act !== act) continue;
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return r;
  }
  return null;
}

export function hitButton(px, py) {
  for (let i = PS.rects.length - 1; i >= 0; i--) {
    const r = PS.rects[i];
    if (!r.act || PASSIVE.has(r.act)) continue;
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return r;
  }
  return null;
}

export function pointer(e) {
  return { x: Number(e.clientX) || 0, y: Number(e.clientY) || 0 };
}
