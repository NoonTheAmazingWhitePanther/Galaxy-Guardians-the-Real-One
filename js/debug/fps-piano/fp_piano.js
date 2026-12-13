// → fp_piano.md#file
// @role: THE PIANO OBJECT — the public surface and the one render pass that draws the window live, with no baked layer and no second canvas

import { RenderPulse } from '../../core/co_render-pulse.js';
import { PulseCheckup } from '../../core/render-pulse/rp_checkup.js';
import { PulseAdapt } from '../../core/render-pulse/rp_adapt.js';
import { AutoM1 } from '../../core/render-pulse/rp_auto-m1.js';
import { Red } from '../../core/render-pulse/rp_red.js';
import { DEBUG_STATE } from '../de_state.js';
import { chromeH } from './fp_const.js';
import { drawTabs, drawReader, TABS } from './fp_tabs.js';
import { PS, invalidate, ensureWindow, resetWindow, viewportChanged } from './fp_state.js';
import { INK, scaler, fonter, roundRect } from './fp_paint.js';
import { screenRate, isAuto } from './fp_screen.js';
import { AlphaPlay } from '../../rendering/re_alpha-play.js';
import { Partial } from '../../rendering/re_partial.js';
import { syncFromPulse, clampSim, defaultSim, rebuildTemporal } from './fp_temporal.js';
import { layout } from './fp_layout.js';
import { makeRects } from './fp_rects.js';
import { drawHeader } from './fp_header.js';
import { drawBoard } from './fp_board.js';
import { drawDocument } from './fp_doc.js';
import { handleDown, handleMove, handleUp } from './fp_input.js';

function prepare() {
  ensureWindow();
  const sh = screenRate();
  // A virtual-refresh change is a reading change, not a pattern change. It must
  // never resync from the pulse, or moving the slider would erase the board.
  if (PS.screenHz !== sh) { PS.screenHz = sh; PS.lastScreenHz = sh; invalidate(); }
  if (PS.lastMaskRev !== RenderPulse.maskRev || PS.pattern.length !== PS.simFps) syncFromPulse();
  return layout();
}

function signature(W, H, dpr) {
  return [W, H, dpr, PS.win.x, PS.win.y, PS.win.w, PS.win.h, PS.docScrollY,
          PS.screenHz, PS.simFps, PS.patternRev, PulseCheckup.hz, PS.mode,
          isAuto() ? 1 : 0, PulseAdapt.isOn, AutoM1.isOn, Red.isOn, Red.even, Red.spacing,
          AlphaPlay.raw, Partial.regions,
          // THE TAB IS PART OF THE SIGNATURE. Without it a switch reuses the
          // previous tab's rects and the strip becomes the only live target on
          // a board that is no longer there.
          PS.tab].join('|');
}

export const FpsPiano = {
  get isOpen()    { return PS.open; },

  // → fp_piano.md#tab-door
  // THE TAB, READ AND WRITTEN FROM OUTSIDE. fp_input already switches tabs by
  // hitting the strip; this is the same switch reachable from a pad, so a tab
  // can be selected without the Piano window being on screen to hit.
  //
  // SETTING A TAB DOES NOT OPEN THE PIANO and opening does not change the tab.
  // Two separate acts, because a button that silently did both would make
  // "which tab am I on" unanswerable from the pad's own lit state.
  get tab() { return PS.tab; },
  get tabs() { return TABS.map(t => ({ id: t.id, title: t.title })); },
  setTab(id) {
    if (!TABS.some(t => t.id === id)) return false;
    if (PS.tab === id) return true;
    PS.tab = id;
    PS.docScrollY = 0;    // a new tab is a new document, not a scrolled one
    invalidate();
    return true;
  },

  get virtualFps(){ return PS.simFps; },
  get screenHz()  { return PS.screenHz; },
  get checkupHz() { return PulseCheckup.hz; },

  open() {
    PS.open = true;
    resetWindow();
    PS.docScrollY = 0;
    if (!PS.simFps) rebuildTemporal(screenRate(), clampSim(defaultSim(screenRate())), false);
    invalidate();
    prepare();
  },

  close() {
    PS.open = false;
    PS.rects = [];
    PS.controls = null;
    PS.rectSig = null;
    PS.painting = false;
    PS.scrollDrag = null;
    PS.sliderDrag = null;
    PS.alphaDrag = null;
    PS.pendingAction = null;
  },

  toggle() {
    if (PS.open) this.close(); else this.open();
    return PS.open;
  },

  render(ctx) {
    if (!PS.open || !ctx || !ctx.canvas) return;
    const l = prepare();
    const dpr = DEBUG_STATE.dpr || (typeof window !== 'undefined' && window.devicePixelRatio) || 1;
    const S = scaler(dpr);
    const font = fonter(dpr);

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    const W = ctx.canvas.width, H = ctx.canvas.height;
    const wx = S(PS.win.x), wy = S(PS.win.y);
    const panelW = S(PS.win.w), panelH = S(PS.win.h);

    const sig = signature(W, H, dpr);
    if (sig !== PS.rectSig) { PS.rectSig = sig; makeRects(l); }

    ctx.fillStyle = INK.panel; ctx.strokeStyle = INK.frame; ctx.lineWidth = S(1.5);
    roundRect(ctx, wx, wy, panelW, panelH, S(10));

    // ONE BOARD DRAWS. The header, the sixty slots and the document belong to the
    // FPS tab; the reader tabs draw four rows of text over rings that were being
    // filled whether this window was open or not. ru_01 holds for this window
    // more than any other — it is an instrument drawing itself inside the frame
    // it measures, and four boards drawing at once would have quadrupled that
    // footprint for no reading.
    ctx.save();
    ctx.translate(wx, wy);
    if (PS.tab === 'fps') drawHeader(ctx, S, font, panelW);
    else {
      ctx.fillStyle = INK.head; ctx.font = font(11.5, 750);
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(PS.tab.toUpperCase() + ' PIANO', S(10), S(9));
      ctx.fillStyle = INK.faint; ctx.font = font(6.5, 500);
      ctx.fillText('read-only \u2014 this clock is not settable', S(10), S(17.5));
    }
    drawTabs(ctx, S, font, PS.win.w);
    ctx.restore();

    const CH = chromeH(PS.win.w, PS.tab);
    const bodyTop = wy + S(CH);
    const bodyH   = panelH - S(CH);
    ctx.fillStyle = INK.body;
    ctx.fillRect(wx, bodyTop, panelW, bodyH);

    if (PS.tab === 'fps') {
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      drawBoard(ctx, S, font, l, now);
      drawDocument(ctx, S, font, l, wx, wy, panelW, bodyH);
    } else {
      drawReader(ctx, S, font, wx, wy, panelW, bodyH);
    }

    ctx.strokeStyle = INK.edge; ctx.lineWidth = S(1.5);
    if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(wx, wy, panelW, panelH, S(10)); ctx.stroke(); }
    else ctx.strokeRect(wx, wy, panelW, panelH);

    ctx.restore();
  },

  handleDown,
  handleMove,
  handleUp,
};

if (typeof window !== 'undefined') {
  window._FpsPiano = FpsPiano;
  window.addEventListener('resize', () => {
    viewportChanged();
    if (!PS.open) return;
    resetWindow();
    PS.docScrollY = 0;
    invalidate();
  }, { passive: true });
}

export default FpsPiano;
