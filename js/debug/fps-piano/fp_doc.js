// → fp_doc.md#file
// @role: THE SCROLL SURFACE — presets, configuration, statistics and legend, drawn once from the cached control layout inside one clipped translate

import { PulseCheckup } from '../../core/render-pulse/rp_checkup.js';
import { RenderPulse } from '../../core/co_render-pulse.js';
import { AlphaPlay } from '../../rendering/re_alpha-play.js';
import { titleH, SECTION_GAP, SECTION_H } from './fp_const.js';
import { PS } from './fp_state.js';
import { INK, roundRect } from './fp_paint.js';
import { controlLayout } from './fp_layout.js';
import { litOf, alphaT } from './fp_actions.js';
import { stats } from './fp_stats.js';

const INFO = [
  'One second = 60 Piano keys.',
  'A key is a frame. Sub-slots are regions.',
  'Fixed presets = keys / N.',
  'Alpha Play: the screen accumulates.',
  'Timing uses integer milliseconds.',
  'Screen Hz is virtual and drives ALL.',
  'Dark grey = not designated.',
  'Blue = drawn.  Red = deferred.',
];

const LEGEND = [
  ['rgba(55,157,214,0.95)', 'Drawn'],
  ['rgba(224,55,55,0.95)',  'Deferred'],
  ['rgba(70,75,84,1)',      'Not Used'],
];

function drawItems(ctx, S, font, l) {
  for (const it of controlLayout(l).items) {
    const bx = S(l.sx + it.docX), by = S(l.sy + it.docY);
    if (it.type === 'sectionBox') {
      ctx.fillStyle = 'rgba(7,11,18,0.36)'; ctx.strokeStyle = 'rgba(0,0,0,0)'; ctx.lineWidth = S(1);
      roundRect(ctx, bx, by, S(it.docW), S(it.docH), S(6));
      ctx.fillStyle = INK.title; ctx.font = font(7.5, 700);
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(it.title, bx + S(9), by + S(17));
    } else if (it.type === 'button') {
      const lit   = litOf(it.act);
      const isRed = it.act === 'even' || it.act.startsWith('red');
      const col   = isRed ? INK.chipRed : INK.chip;
      ctx.fillStyle   = lit ? `rgba(${col[0]},${col[1]},${col[2]},0.20)` : 'rgba(255,255,255,0.065)';
      ctx.strokeStyle = lit ? `rgba(${col[0]},${col[1]},${col[2]},0.72)` : 'rgba(255,255,255,0.22)';
      ctx.lineWidth   = S(1);
      roundRect(ctx, bx, by, S(it.w), S(it.h), S(5));
      ctx.fillStyle = lit
        ? `rgba(${Math.min(255, col[0] + 40)},${Math.min(255, col[1] + 40)},${Math.min(255, col[2] + 40)},0.95)`
        : 'rgba(210,226,246,0.88)';
      ctx.font = font(it.label.length > 8 ? 6.2 : 7.5, 600);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(it.label, bx + S(it.w / 2), by + S(it.h / 2));
    } else if (it.type === 'alpha') {
      // → fp_doc.md#alphaplay
      // THE READOUT IS THE POINT. A slider that says 24 tells you nothing; the
      // number a reader needs is how long the residue lasts, and that is a
      // convergence they cannot compute in their head.
      const n = AlphaPlay.framesToFull;
      ctx.fillStyle = 'rgba(198,214,240,0.72)'; ctx.font = font(7.5, 700);
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.fillText('BLIT ALPHA', bx, by);
      ctx.fillStyle = AlphaPlay.isOn ? INK.live : INK.text; ctx.textAlign = 'right';
      ctx.fillText(AlphaPlay.isOn ? `${AlphaPlay.raw} / 255` : '255  OPAQUE', bx + S(it.w), by);

      const t = alphaT();
      ctx.fillStyle = 'rgba(30,46,62,0.98)'; ctx.strokeStyle = 'rgba(0,0,0,0)';
      ctx.lineWidth = S(1);
      roundRect(ctx, bx, by + S(15), S(it.w), S(6), S(3));
      ctx.fillStyle = 'rgba(45,160,225,0.90)';
      roundRect(ctx, bx, by + S(15), S(Math.max(4, it.w * t)), S(6), S(3));
      ctx.fillStyle = 'rgba(150,225,255,1)'; ctx.strokeStyle = 'rgba(8,14,22,0.95)';
      ctx.lineWidth = Math.max(1, S(1.5));
      roundRect(ctx, bx + S(it.w * t - 5), by + S(9), S(10), S(18), S(3));

      ctx.fillStyle = 'rgba(198,214,240,0.60)'; ctx.font = font(6, 500);
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.fillText(AlphaPlay.isOn
        ? `${n} frames to full  ·  ${(AlphaPlay.carried * 100).toFixed(0)}% of the last screen carried`
        : 'one opaque blit — the normal path', bx, by + S(27));
    } else if (it.type === 'checkup') {
      ctx.fillStyle = 'rgba(198,214,240,0.72)'; ctx.font = font(7.5, 700);
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.fillText('CHECKUP (Hz)', bx, by);
      ctx.fillStyle = INK.text; ctx.textAlign = 'right';
      ctx.fillText(String(PulseCheckup.hz), bx + S(it.w), by);

      // → fp_doc.md#checkup
      // THE ROW WAS A HITBOX WITH NO PICTURE. setCheckupFromTap has always
      // mapped the full width to 1..slots; nothing drew the track it maps
      // across, so the only way to find the control was to tap the label.
      const tw = it.w, ty0 = 22;
      const t  = (PulseCheckup.hz - 1) / Math.max(1, RenderPulse.slots - 1);
      ctx.fillStyle = 'rgba(30,46,62,0.98)'; ctx.strokeStyle = 'rgba(0,0,0,0)';
      ctx.lineWidth = S(1);
      roundRect(ctx, bx, by + S(ty0), S(tw), S(6), S(3));
      ctx.fillStyle = 'rgba(45,160,225,0.90)';
      roundRect(ctx, bx, by + S(ty0), S(Math.max(4, tw * t)), S(6), S(3));
      ctx.fillStyle = 'rgba(150,225,255,1)'; ctx.strokeStyle = 'rgba(8,14,22,0.95)';
      ctx.lineWidth = Math.max(1, S(1.5));
      roundRect(ctx, bx + S(tw * t - 5), by + S(ty0 - 6), S(10), S(18), S(3));
    }
  }
}

function drawPanels(ctx, S, font, l) {
  const controls = controlLayout(l);
  const colW = l.lowerW;
  const pos = [];
  for (let i = 0; i < 3; i++) {
    const row = Math.floor(i / l.lowerCols), col = i % l.lowerCols;
    pos.push({ x: col * (colW + SECTION_GAP), y: controls.controlY + row * (SECTION_H + SECTION_GAP) });
  }
  const statPos = pos[1] || pos[0];
  const infoPos = pos[2] || pos[0];
  const s = stats();

  const rows = [
    ['Screen Hz', String(s.screenHz)],
    ['Render Hz', `${s.renderHz} · ${s.interval}ms${s.even ? '' : ' UNEVEN'}`],
    ['Regions', `${s.regions} · ${s.regionGrid}`], ['Sub-division', `x${s.subDiv}`],
    ['Sub-slots', String(s.simFps)],
    ['Checkup Hz', String(s.checkup)], ['Blit alpha', s.alpha8 === 255 ? 'opaque' : `${s.alpha8} · ${s.alphaFrames}f`],
    ['Drawn', String(s.drawn)], ['Deferred', String(s.deferred)], ['Not Used', String(s.unused)],
    ['Presented', String(s.presented)], ['Expected', String(s.expected)],
    ['Draw', `${s.drawnPct}%`], ['Deferred', `${s.deferredPct}%`],
    ['Headroom', `${Number(s.headroom || 0).toFixed(1)}%`],
    ['Overruns', `${s.overruns} · ${s.slotOvers} slot`], ['Worst', `${Number(s.worst || 0).toFixed(1)}ms`],
  ];
  let sy = statPos.y + 42;
  for (const [k, v] of rows) {
    ctx.fillStyle = 'rgba(198,214,240,0.64)'; ctx.font = font(6.5, 500);
    ctx.textAlign = 'left';  ctx.textBaseline = 'alphabetic';
    ctx.fillText(k, S(l.sx + statPos.x + 9), S(l.sy + sy));
    ctx.fillStyle = (k === 'Draw' || k === 'Presented' || k === 'Expected') ? INK.live : 'rgba(235,244,255,0.82)';
    ctx.font = font(6.5, 650); ctx.textAlign = 'right';
    ctx.fillText(v, S(l.sx + statPos.x + colW - 9), S(l.sy + sy));
    sy += 14;
  }

  let iy = infoPos.y + 42;
  ctx.textAlign = 'left';
  for (const line of INFO) {
    ctx.fillStyle = 'rgba(198,214,240,0.68)'; ctx.font = font(6.5, 500);
    ctx.fillText(line, S(l.sx + infoPos.x + 9), S(l.sy + iy));
    iy += 15;
  }
  ctx.fillStyle = INK.legend; ctx.font = font(7, 700);
  ctx.fillText('LEGEND', S(l.sx + infoPos.x + 9), S(l.sy + iy + 3));
  LEGEND.forEach((it, i) => {
    ctx.fillStyle = it[0];
    ctx.fillRect(S(l.sx + infoPos.x + 9), S(l.sy + iy + 12 + i * 18), S(9), S(9));
    ctx.fillStyle = 'rgba(198,214,240,0.68)'; ctx.font = font(6.5, 500);
    ctx.fillText(it[1], S(l.sx + infoPos.x + 23), S(l.sy + iy + 20 + i * 18));
  });
}

export function drawDocument(ctx, S, font, l, wx, wy, panelW, bodyH) {
  const lowerTop = S(PS.win.y + titleH(PS.win.w) + l.lowerStart);
  const lowerH   = Math.max(0, bodyH - S(l.lowerStart));
  ctx.save();
  ctx.beginPath();
  ctx.rect(wx, lowerTop, panelW, lowerH);
  ctx.clip();
  ctx.translate(0, -S(PS.docScrollY));
  drawItems(ctx, S, font, l);
  drawPanels(ctx, S, font, l);
  ctx.restore();
}
