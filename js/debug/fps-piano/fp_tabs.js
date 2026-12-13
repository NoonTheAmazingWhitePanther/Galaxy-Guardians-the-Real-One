// → fp_tabs.md#file
// @role: THE TAB STRIP — four Pianos on one window. Declares the tabs, their geometry and their hit rects, and draws the reader board for the three that have no controls

import { PS } from './fp_state.js';
import { SIDE, TITLE_ROW_H, TAB_ROW_H, HEAD_TOP } from './fp_const.js';
import { INK, roundRect } from './fp_paint.js';

// FOUR CLOCKS, ONE WINDOW, ONE BOARD DRAWN AT A TIME.
//
// The cost objection to tabs was wrong and it is worth writing down why, because
// the wrong version is the intuitive one: four boards do not cost four boards.
// Only the active tab is laid out, stamped, hit-tested or drawn — the same
// property `PanelPages.shows()` already relies on for the debug panel book. A
// tab that is not showing costs one comparison in a switch.
//
// The three reader tabs also cost far less than the FPS tab even when active.
// The FPS tab owns a slider, an AUTO latch, an infinity key and twenty-two rate
// chips, all of which need geometry every time the window signature changes. The
// readers own nothing settable: three labelled rows of text over a ring that was
// being filled whether this window was open or not. That is the "bake and
// deactivate where possible, draw where not" split — there is nothing to bake in
// a number that changes every frame, and nothing to draw in a tab nobody is on.
//
// ru_01 APPLIES TO THIS WINDOW MORE THAN ANY OTHER. The Piano is an instrument
// that draws itself inside the frame it measures. Adding three tabs does not
// change that as long as exactly one board draws; adding three boards that all
// draw would have tripled the instrument's footprint inside its own experiment.
export const TABS = [
  { id: 'fps',     title: 'FPS',     door: null },
  { id: 'physics', title: 'PHYSICS', door: '_PhysicsPiano' },
  { id: 'input',   title: 'INPUT',   door: '_InputPiano' },
  { id: 'texture', title: 'TEXTURE', door: '_TexturePiano' },
];

export function tabIndex() {
  const i = TABS.findIndex(t => t.id === PS.tab);
  return i < 0 ? 0 : i;
}

// → fp_tabs.md#tabgeom
// EQUAL WIDTHS ACROSS THE PANEL. Four tabs at 360 CSS px is 90 each, which is a
// thumb target with room to spare. If a fifth Piano is ever added this stays
// honest down to about six before the labels need shortening.
export function tabGeom(width) {
  const span = Math.max(40, width - SIDE * 2);
  const w = span / TABS.length;
  return TABS.map((t, i) => ({
    id: t.id, title: t.title, door: t.door,
    x: SIDE + i * w, y: TITLE_ROW_H + 1, w: w - 2, h: TAB_ROW_H - 3,
  }));
}

export function drawTabs(ctx, S, font, width) {
  const cells = tabGeom(width);
  ctx.fillStyle = 'rgba(7,14,22,0.98)';
  ctx.fillRect(0, S(TITLE_ROW_H), S(width), S(TAB_ROW_H));

  for (const c of cells) {
    const on = c.id === PS.tab;
    // A TAB WITH NO DOOR ON window IS DRAWN DIM, NOT HIDDEN. The reader Pianos
    // publish themselves at boot; if one is missing the tab must still be there
    // saying so, because a hidden tab reads as a feature that was never built
    // rather than an instrument that failed to register.
    const live = !c.door || (typeof window !== 'undefined' && !!window[c.door]);
    ctx.fillStyle   = on ? 'rgba(45,160,225,0.90)' : 'rgba(18,26,36,0.98)';
    ctx.strokeStyle = on ? 'rgba(0,0,0,0)' : 'rgba(150,205,235,0.30)';
    ctx.lineWidth   = Math.max(1, S(1));
    roundRect(ctx, S(c.x), S(c.y), S(c.w), S(c.h), S(3));

    if (!live) ctx.globalAlpha = 0.45;
    ctx.fillStyle = on ? 'rgba(8,14,22,0.98)' : INK.head;
    ctx.font = font(6.5, 750);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(live ? c.title : c.title + '\u00b7', S(c.x + c.w / 2), S(c.y + c.h / 2));
    ctx.globalAlpha = 1;
  }
}

// → fp_tabs.md#rows
// THE READER TABS ASK THEIR PIANO FOR A PLAIN OBJECT AND RENDER IT. No Piano is
// imported here. Each publishes a door on `window` at module load — the same
// convention `ai_world` already uses to reach VsyncProbe — so this window does
// not pull the debug graph into its own import chain, and a missing Piano is a
// dash on a row rather than a boot failure in the Piano window.
// → fp_tabs.md#rowsfor-export
// EXPORTED SO A HOSTED SECTION CAN ASK FOR A TAB THAT IS NOT THE LIVE ONE. It
// already took an id and never read PS.tab; only its callers did. A port that
// had to switch PS.tab to read a row would have been the instrument moving the
// experiment — every other surface reading "which tab" would have seen the
// port's answer for one frame.
export function rowsFor(id) {
  const W = typeof window !== 'undefined' ? window : {};

  if (id === 'physics') {
    const P = W._PhysicsPiano, r = P && P.rates();
    if (!r) return [['sim', '—', 'under the 4-frame floor']];
    return [
      ['step',  r.stepHz.toFixed(1) + ' Hz', r.perFrame.toFixed(2) + ' steps/frame'],
      ['live',  r.liveHz.toFixed(1) + ' Hz', r.cache > 0 ? r.cache + ' of ' + r.steps + ' replayed' : 'all computed'],
      ['coast', r.coastPct.toFixed(0) + ' %',  'frames that stepped zero times'],
      ['held',  P.held(), 'steps per frame'],
    ];
  }

  if (id === 'input') {
    const I = W._InputPiano, r = I && I.rates();
    if (!r) return [['pointer', '—', 'drag something']];
    return [
      ['deliv',  r.deliveredHz.toFixed(1) + ' Hz', r.events + ' events in window'],
      ['passed', r.processedHz.toFixed(1) + ' Hz', r.dropPct > 0.5 ? 'InputGov dropped ' + r.dropPct.toFixed(0) + '%' : 'nothing dropped'],
      ['gap',    r.medianGap.toFixed(2) + ' ms',   'min ' + r.minGap.toFixed(1) + '  max ' + r.maxGap.toFixed(1)],
      ['downs',  String(r.downs), 'pointer downs since reset'],
    ];
  }

  if (id === 'texture') {
    const T = W._TexturePiano, s = T && T.state();
    if (!s) return [['tween', '—', 'under the 4-draw floor']];
    return [
      ['slid',  s.tweenPct.toFixed(0) + ' %', s.tweenPct < 1 ? 'TWEEN NEVER RAN' : 'state tween running'],
      ['alpha', s.meanAlpha.toFixed(3),        'min ' + s.minAlpha.toFixed(2) + '  max ' + s.maxAlpha.toFixed(2)],
      ['ring',  s.bufs + ' buf',               s.heads <= 1 && s.bufs > 1 ? 'HEAD NEVER MOVED' : s.heads + ' heads · ' + s.mode],
      ['held',  T.held(), 'alpha, quarter buckets'],
    ];
  }

  return [];
}

// → fp_tabs.md#drawreader
export function drawReader(ctx, S, font, wx, wy, panelW, bodyH, tabId = PS.tab) {
  const rows = rowsFor(tabId);
  const top  = wy + S(HEAD_TOP);

  ctx.save();
  ctx.beginPath();
  ctx.rect(wx, top, panelW, bodyH);
  ctx.clip();

  let y = top + S(10);
  for (const [k, v, note] of rows) {
    ctx.fillStyle = INK.faint; ctx.font = font(6.5, 650);
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(String(k).toUpperCase(), wx + S(SIDE), y);

    ctx.fillStyle = INK.live; ctx.font = font(11, 750);
    ctx.fillText(String(v), wx + S(SIDE + 42), y);

    ctx.fillStyle = INK.faint; ctx.font = font(6, 500);
    ctx.fillText(String(note), wx + S(SIDE), y + S(9));

    y += S(26);
  }

  // THE WINDOW IS THE RING, NOT THE SESSION, AND THE READER SAYS SO. A figure
  // with no window attached is the kind of number that ends up in a summary
  // describing a period nobody can name.
  ctx.fillStyle = INK.faint; ctx.font = font(5.5, 500);
  ctx.fillText('last 120 samples \u00b7 `pianos reset` clears', wx + S(SIDE), top + bodyH - S(8));

  ctx.restore();
}
