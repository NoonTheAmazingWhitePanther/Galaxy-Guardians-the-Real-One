// → fp_board.md#file
// @role: THE KEYBOARD — one key per beat of the effective rate, the sticky board and its simulation-rate strip, drawn live every frame and clipped to its own section border

import { RenderPulse } from '../../core/co_render-pulse.js';
import { ScreenGov } from '../../core/co_governor.js';
import { Bake } from '../../ui/ui_bake.js';
import { KEY_LABEL, SUB_DIVS, ORDER_CHIPS, DOC_PAD, FILL_ROW_H,
         simCount, fillRowY, boardHeadH } from './fp_const.js';
import { PS } from './fp_state.js';
import { INK, roundRect, fadeAlpha, chip } from './fp_paint.js';
import { simGeom, simCell, subCells, fillGeom } from './fp_rects.js';
import { slotState } from './fp_stats.js';
import { screenRate } from './fp_screen.js';
import { subDiv } from './fp_temporal.js';
import { Partial } from '../../rendering/re_partial.js';

// → fp_board.md#sweep
// THE INNER SWEEP, on the capped rate. It used to run on a free 1000ms wall
// clock, so it advanced on beats the engine never drew. Now it owns
// bakeFrames positions per second — every position lands on a beat, and a
// capped rate makes it coarser rather than juddery.
//
// The colours are a fixed table and not a string built per sub-slot per
// frame. There is one rgba() template per lit sub-slot in the old path: 240
// keys x their slots, every frame, all of them parsed and thrown away.
const SWEEP_STEPS = 32;
const _swatch = { drawn: [], deferred: [] };
for (const k of ['drawn', 'deferred']) {
  const c = INK[k];
  for (let i = 0; i < SWEEP_STEPS; i++) {
    _swatch[k].push(`rgba(${c[0]},${c[1]},${c[2]},${((i / (SWEEP_STEPS - 1)) * 0.88).toFixed(3)})`);
  }
}
const _swatchOf = (k, a) =>
  _swatch[k][Math.max(0, Math.min(SWEEP_STEPS - 1, Math.round(a * (SWEEP_STEPS - 1))))];

export function drawBoard(ctx, S, font, l, now) {
  const ox = S(l.sx), top = S(l.sy);
  const boxH = S(l.boardH - DOC_PAD);
  const board = l.board;

  ctx.save();
  ctx.beginPath();
  ctx.rect(ox, top, S(l.contentW), boxH);
  ctx.clip();

  ctx.fillStyle = INK.well; ctx.strokeStyle = 'rgba(0,0,0,0)'; ctx.lineWidth = S(1);
  roundRect(ctx, ox, top, S(l.contentW), boxH, S(7));

  ctx.fillStyle = INK.head; ctx.font = font(8.5, 700);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(`PIANO  •  ${RenderPulse.slots} SCREEN FRAMES`, ox + S(9), top + S(15));
  ctx.fillStyle = INK.faint; ctx.font = font(6.5, 500);
  ctx.textAlign = 'right';
  ctx.fillText(`${screenRate()} Hz  •  x${subDiv()}  •  ${Partial.regions} region${Partial.regions === 1 ? '' : 's'}`, ox + S(l.contentW - 9), top + S(15));

  const g = simGeom(l.contentW);
  const div = subDiv();
  SUB_DIVS.forEach((v, i) => {
    const r = simCell(g, i);
    chip(ctx, S, font, l.sx + r.x, l.sy + r.y, r.w, r.h, `×${v}`, div === v);
  });
  // → fp_board.md#orderchips
  // SAME STRIP, SAME GEOMETRY SOURCE. These sit after the division chips at
  // the offset fp_rects gives them, so the drawn chip and the tapped chip are
  // the same rect by construction rather than by two files agreeing.
  ORDER_CHIPS.forEach((c, k) => {
    const r = simCell(g, SUB_DIVS.length + k);
    chip(ctx, S, font, l.sx + r.x, l.sy + r.y, r.w, r.h,
      c.label, Partial.order === k);
  });

  // → fp_board.md#fillrow
  // LABEL, TRACK, FILL, HANDLE — the same four pieces the checkup control uses,
  // read from fillGeom so the painted track and the tapped track cannot drift.
  // The value is printed because a slider with no number is a guess.
  const fg = fillGeom(l.contentW);
  const FRY = fillRowY(l.contentW, simCount());
  const fMax = Partial.fillMax, fVal = Partial.fill;
  const ft = fMax > 1 ? (fVal - 1) / (fMax - 1) : 0;
  ctx.textAlign = 'left';
  ctx.fillStyle = INK.faint; ctx.font = font(6.5, 600);
  ctx.fillText('FILL', ox + S(fg.labelX), top + S(FRY + FILL_ROW_H / 2 + 2));
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  roundRect(ctx, ox + S(fg.x), top + S(fg.y), S(fg.w), S(fg.h), S(fg.h / 2));
  ctx.fill();
  if (ft > 0) {
    ctx.fillStyle = 'rgba(74,186,240,0.55)';
    roundRect(ctx, ox + S(fg.x), top + S(fg.y), S(fg.w * ft), S(fg.h), S(fg.h / 2));
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(120,205,255,0.95)';
  ctx.beginPath();
  ctx.arc(ox + S(fg.x + fg.w * ft), top + S(fg.y + fg.h / 2), S(fg.h * 0.62), 0, Math.PI * 2);
  ctx.fill();
  ctx.textAlign = 'right';
  ctx.fillStyle = INK.faint; ctx.font = font(6, 500);
  ctx.fillText(`${fVal}/${fMax}  •  ${Partial.beatsPerPicture}b`,
    ox + S(l.contentW - 9), top + S(FRY - 1));
  ctx.textAlign = 'left';

  const gridY = boardHeadH(l.contentW, simCount()) + DOC_PAD;
  const KEYS = RenderPulse.slots;
  const sweepFrames = Math.max(2, ScreenGov.bakeFrames);
  const sweepFrame  = Math.floor(((now % 1000) / 1000) * sweepFrames) % sweepFrames;
  for (let i = 0; i < KEYS; i++) {
    const c = i % board.cols, r = Math.floor(i / board.cols);
    const bx = ox + S(board.ox + c * (board.cell + board.gap));
    const by = top + S(gridY + r * (board.cell + board.gap));
    const a = PS.slotOffsets[i], z = PS.slotOffsets[i + 1];
    const count = Math.max(0, z - a);
    const { cols: innerCols, sg, sw, sh } = subCells(board.cell, count);
    const state = slotState(i);

    if (state !== 'unused') {
      ctx.save();
      ctx.shadowColor = state === 'deferred' ? 'rgba(255,72,72,0.30)' : 'rgba(70,190,255,0.24)';
      ctx.shadowBlur  = S(5);
      ctx.fillStyle   = state === 'deferred' ? 'rgba(80,24,28,0.38)' : 'rgba(22,74,108,0.28)';
      ctx.fillRect(bx, by, S(board.cell), S(board.cell));
      ctx.restore();
    }

    ctx.fillStyle = 'rgba(18,23,31,0.98)';
    ctx.fillRect(bx, by, S(board.cell), S(board.cell));
    ctx.strokeStyle = state === 'deferred' ? 'rgba(255,86,86,0.75)'
                    : state === 'drawn'    ? 'rgba(74,186,240,0.58)'
                                           : 'rgba(0,0,0,0.42)';
    ctx.lineWidth = S(state === 'unused' ? 1 : 1.2);
    ctx.strokeRect(bx, by, S(board.cell), S(board.cell));

    if (state !== 'unused') {
      const f      = (sweepFrame + Math.round((i * sweepFrames) / KEYS)) % sweepFrames;
      const phase  = f / sweepFrames;
      const active = Math.min(Math.max(0, count - 1), Math.floor(phase * Math.max(1, count)));
      const prog   = phase * Math.max(1, count) - active;
      const kind   = state === 'deferred' ? 'deferred' : 'drawn';
      for (let s = 0; s < count; s++) {
        if (!PS.pattern[a + s]) continue;
        const alpha = s === active ? fadeAlpha(prog) : s < active ? 0.16 : 0;
        if (alpha <= 0.001) continue;
        const sc = s % innerCols, sr = Math.floor(s / innerCols);
        ctx.fillStyle = _swatchOf(kind, alpha);
        ctx.fillRect(bx + S(sc * (sw + sg)), by + S(sr * (sh + sg)), S(sw), S(sh));
      }
    }
  }

  // → fp_board.md#labels
  // THE NUMBERS DO NOT CHANGE. Drawn live this was one font parse per key per
  // frame — 60 at 60Hz, 240 at 240Hz. Baked once, it is a single drawImage.
  const gw = board.cols * (board.cell + board.gap) - board.gap;
  const gh = board.rows * (board.cell + board.gap) - board.gap;
  const dpr = S(1);
  const sig = `${KEYS}|${board.cols}|${board.rows}|${board.cell}|${board.gap}|${dpr}`;
  const labels = Bake.layer('piano.keys', sig, S(gw), S(gh), (bx2) => {
    bx2.fillStyle = INK.text;
    bx2.font = font(7, 600);
    bx2.textAlign = 'center'; bx2.textBaseline = 'middle';
    for (let i = 0; i < KEYS; i++) {
      const c = i % board.cols, r = Math.floor(i / board.cols);
      bx2.fillText(KEY_LABEL[i],
        S(c * (board.cell + board.gap) + board.cell / 2),
        S(r * (board.cell + board.gap) + board.cell / 2));
    }
  });
  ctx.drawImage(labels, ox + S(board.ox), top + S(gridY));

  ctx.restore();
}
