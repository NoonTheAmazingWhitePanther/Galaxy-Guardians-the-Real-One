// → fp_header.md#file
// @role: THE PIANO HEADER — three sticky rows: identity, the virtual refresh slider with its AUTO latch, and the stepped Hz knob

import { RenderPulse } from '../../core/co_render-pulse.js';
import { HEAD_TOP, titleH, SIDE, SCREEN_MIN, SCREEN_MAX } from './fp_const.js';
import { PS } from './fp_state.js';
import { INK, roundRect, chip } from './fp_paint.js';
import { headerGeom } from './fp_rects.js';
import { isAuto, realHz, screenRate, hzToT, realT, isOverReal, isUncapped } from './fp_screen.js';

export function drawHeader(ctx, S, font, panelW) {
  const width = PS.win.w;
  const g  = headerGeom(width);
  const hz = screenRate();
  const auto = isAuto();
  const unc  = isUncapped();

  ctx.beginPath();
  const TH = titleH(width);
  if (ctx.roundRect) ctx.roundRect(0, 0, panelW, S(TH), S(10));
  else ctx.rect(0, 0, panelW, S(TH));
  ctx.clip();

  ctx.fillStyle = 'rgba(7,14,22,0.98)';
  ctx.fillRect(0, S(HEAD_TOP), panelW, S(TH - HEAD_TOP));

  ctx.fillStyle = INK.head; ctx.font = font(11.5, 750);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('FPS PIANO', S(SIDE), S(9));
  ctx.fillStyle = INK.faint; ctx.font = font(6.5, 500);
  ctx.fillText(`${PS.simFps} temporal slots  •  integer 1000ms timing`, S(SIDE), S(17.5));

  ctx.textAlign = 'right';
  ctx.fillStyle = INK.live; ctx.font = font(8, 750);
  // → fp_header.md#rate-readout
  // BOTH NUMBERS WHEN THEY DIFFER. With the panel clamp gone the knob can hold
  // 120 while the glass delivers 90, and `120 Hz VIRTUAL` alone would be a true
  // statement about the knob and a false impression of the frame. `120>90` says
  // what was asked and what can arrive.
  // UNCAPPED REPORTS THE GLASS, NOT THE SENTINEL. Printing 1000000 would be
  // true about the knob and useless about the frame; the panel is what arrives.
  ctx.fillText(unc ? `${realHz()} Hz \u221e UNCAPPED`
    : auto ? `${realHz()} Hz REAL`
    : (isOverReal(hz) ? `${hz}>${realHz()} VIRTUAL` : `${hz} Hz VIRTUAL`),
    S(width - SIDE), S(9));
  ctx.fillStyle = INK.warn; ctx.font = font(6.5, 650);
  const missed = Math.max(1, RenderPulse.beatsMissed | 0);
  ctx.fillText(`Δ${missed}  ${Math.round(RenderPulse.hz / missed)}fps`, S(width - SIDE), S(17.5));

  chip(ctx, S, font, g.auto.x, g.auto.y, g.auto.w, g.auto.h, 'AUTO', auto);
  chip(ctx, S, font, g.inf.x, g.inf.y, g.inf.w, g.inf.h, '\u221e', unc);

  const t = hzToT(hz);
  const midY = g.track.y + g.track.h / 2;
  ctx.fillStyle = 'rgba(30,46,62,0.98)';
  ctx.strokeStyle = 'rgba(150,205,235,0.42)';
  ctx.lineWidth = Math.max(1, S(1));
  roundRect(ctx, S(g.track.x), S(midY - 3), S(g.track.w), S(6), S(3));

  ctx.fillStyle = 'rgba(45,160,225,0.90)';
  ctx.strokeStyle = 'rgba(0,0,0,0)';
  roundRect(ctx, S(g.track.x), S(midY - 3), S(Math.max(4, g.track.w * t)), S(6), S(3));

  const rt = realT();
  if (rt < 1) {
    const dx = g.track.x + g.track.w * rt;
    const dw = g.track.w * (1 - rt);
    ctx.fillStyle = 'rgba(48,58,70,0.92)';
    ctx.strokeStyle = 'rgba(0,0,0,0)';
    roundRect(ctx, S(dx), S(midY - 3), S(dw), S(6), S(3));
    if (dw > 34) {
      ctx.fillStyle = 'rgba(190,205,225,0.50)';
      ctx.font = font(5, 650);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('COMING SOON', S(dx + dw / 2), S(midY + 9));
    }
  }

  const hx = g.track.x + g.track.w * t;
  ctx.fillStyle   = 'rgba(150,225,255,1)';
  ctx.strokeStyle = 'rgba(8,14,22,0.95)';
  ctx.lineWidth   = Math.max(1, S(1.5));
  roundRect(ctx, S(hx - 5), S(g.track.y), S(10), S(g.track.h), S(3));

  ctx.fillStyle = INK.faint; ctx.font = font(5.5, 500);
  ctx.textAlign = 'left';  ctx.textBaseline = 'top';
  ctx.fillText(String(SCREEN_MIN), S(g.track.x), S(g.track.y + g.track.h + 1));
  ctx.textAlign = 'right';
  ctx.fillText(String(SCREEN_MAX), S(g.track.x + g.track.w), S(g.track.y + g.track.h + 1));

  ctx.fillStyle = 'rgba(18,26,36,0.98)';
  ctx.strokeStyle = 'rgba(150,205,235,0.55)';
  ctx.lineWidth = Math.max(1, S(1));
  roundRect(ctx, S(g.value.x), S(g.value.y), S(g.value.w), S(g.value.h), S(4));
  ctx.fillStyle = 'rgba(150,225,255,1)';
  ctx.font = font(8, 750); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`${hz}Hz`, S(g.value.x + g.value.w / 2), S(g.value.y + g.value.h / 2));

  // → fp_header.md#bands
  // GREEN IS THE ONE SURVIVING EXCEPTION to the single-accent rule, and it is
  // semantic rather than decorative: it marks the range claimed to save power.
  // Everything else on this header is the one blue.
  for (const b of g.knobs.labels) {
    ctx.fillStyle = b.saver ? 'rgba(120,220,175,0.80)' : INK.head;
    ctx.font = font(6, 700);
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText(b.title, S(b.x), S(b.y));
  }
  for (const k of g.knobs.chips) {
    const active = !auto && hz === k.v;
    // → fp_header.md#overpanel
    // DIMMED MEANS ABOVE THE PANEL, NOT DEAD. These keys were 0.30 alpha and
    // unpressable. They are pressable now, so the dimming has to stop reading as
    // disabled — it marks a key the glass is not expected to satisfy, which is
    // information, not a barrier. Active state still wins over the dimming.
    const over = isOverReal(k.v);
    if (over && !active) ctx.globalAlpha = 0.55;
    chip(ctx, S, font, k.x, k.y, k.w, k.h, String(k.v), active,
         k.saver ? [70, 190, 130] : undefined);
    ctx.globalAlpha = 1;
  }
}
