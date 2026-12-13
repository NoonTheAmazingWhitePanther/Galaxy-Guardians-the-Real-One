// → fp_port.md#file
// @role: THE SECTION PORT — one Piano section, drawn into a canvas the GUI
// layout editor owns. The same contract WorkWheel.claim and PanelPort.claim
// already use, because a third shape for "a debug surface living in a cell"
// would be a third thing to learn and a third thing to get wrong

import { DEBUG_STATE } from '../de_state.js';
import { HEAD_TOP } from './fp_const.js';
import { drawBoard } from './fp_board.js';
import { metricsForWidth } from './fp_layout.js';
import { drawHeader } from './fp_header.js';
import { INK, fonter, roundRect, scaler } from './fp_paint.js';
import { PS } from './fp_state.js';
import { drawReader } from './fp_tabs.js';

// → fp_port.md#sections
// THE PLACEABLE SECTIONS, DECLARED. Not every rectangle in the Piano is here,
// and the ones missing are missing for a reason rather than an oversight: the
// rate ladder, the AUTO latch and the alpha strip are SETTABLE, and a settable
// control in a cell needs its own hit-testing against a rectangle the Piano
// does not own. Those come when the port can take a pointer. These five read.
//
// A section that cannot be read at its declared minimum is not placed small,
// it says so — a board squeezed to 40px would draw ten columns of nothing and
// look like a bug in the board rather than a cell that is too small.
export const SECTIONS = [
  { id: 'board',   name: 'PIANO KEYS', glyph: '\u2b1b', tab: 'fps',
    minW: 150, minH: 90,
    desc: 'The key board alone \u2014 one box per screen frame, sub-cells per sim step.' },
  { id: 'header',  name: 'PIANO HEAD', glyph: '\u2263', tab: 'fps',
    minW: 150, minH: 40,
    desc: 'The FPS readout row \u2014 target, real, panel, the beat.' },
  { id: 'physics', name: 'SIM CLOCK',  glyph: '\u269b\ufe0f', tab: 'physics',
    minW: 120, minH: 70,
    desc: 'The PHYSICS reader \u2014 steps, live, cache. Read-only.' },
  { id: 'input',   name: 'PTR CLOCK',  glyph: '\ud83d\udc46', tab: 'input',
    minW: 120, minH: 70,
    desc: 'The INPUT reader \u2014 delivered, passed, down. Read-only.' },
  { id: 'texture', name: 'BUF CLOCK',  glyph: '\ud83c\udfa8', tab: 'texture',
    minW: 120, minH: 70,
    desc: 'The TEXTURE reader \u2014 tween, alpha, ring. Read-only.' },
];

export const sectionById = (id) => SECTIONS.find(s => s.id === id) || null;

// → fp_port.md#hosts
// MANY HOSTS, NOT ONE. WorkWheel keeps a single `_host` because there is one
// wheel and seeing two is the finding. Sections are the opposite: the whole
// point is placing four of them at once, so this keeps a map and every host
// carries its own canvas, context and size.
const _hosts = new Map();

export const PianoPort = {

  // → fp_port.md#claim
  // IDENTICAL CANVAS AND SIZE IS A NO-OP. The materializer rebuilds its widget
  // wrappers on every re-render, and re-taking a host that has not changed
  // would resize the backing store every time — which clears it, so the
  // section would flicker once per editor repaint for no reason.
  claim(canvas, cssW, cssH, sectionId) {
    if (!canvas || !sectionById(sectionId)) return false;
    const prev = _hosts.get(canvas);
    if (prev && prev.cssW === cssW && prev.cssH === cssH && prev.id === sectionId) return true;
    let ctx = null;
    try { ctx = canvas.getContext('2d'); } catch (_) { return false; }
    if (!ctx) return false;
    const dpr = DEBUG_STATE.dpr || 1;
    const bw = Math.max(1, Math.round(cssW * dpr));
    const bh = Math.max(1, Math.round(cssH * dpr));
    if (canvas.width !== bw)  canvas.width  = bw;
    if (canvas.height !== bh) canvas.height = bh;
    _hosts.set(canvas, { canvas, ctx, cssW, cssH, id: sectionId });
    return true;
  },

  release(canvas) {
    if (canvas) return _hosts.delete(canvas);
    _hosts.clear();
    return true;
  },

  get hosted() { return _hosts.size; },

  // → fp_port.md#render
  // DRIVEN FROM THE LOOP, NEXT TO PanelPort.render(). A section that painted
  // itself on a timer of its own would be a second clock in a window whose
  // entire subject is clocks, and the two would disagree the first time a
  // frame ran long.
  //
  // A DETACHED CANVAS IS DROPPED, NOT DRAWN. The editor removes wrappers
  // without telling anyone; without this the map grows for the life of the
  // session and every dead canvas is still painted every frame.
  render() {
    if (!_hosts.size) return;
    const now = (typeof performance !== 'undefined') ? performance.now() : Date.now();
    for (const [canvas, h] of _hosts) {
      if (!canvas.isConnected) { _hosts.delete(canvas); continue; }
      // → fp_port.md#leaving
      // A SECTION ON ITS WAY OUT IS NOT PAINTED. The materializer keeps the
      // outgoing page in the DOM for REMOVE_MS while it fades, so for a quarter
      // of a second after a page switch both layouts are live and a page with
      // five sections has ten canvases. Painting the five that are fading is
      // work whose entire output is multiplied by an opacity heading for zero.
      //
      // The claim-time no-op guard does not help here: gm_tick builds a NEW
      // canvas element every render, so the guard never matches and every
      // switch allocates a fresh backing store per section either way. That is
      // a materializer question, not one this file can answer.
      if (canvas.parentElement?.dataset?.leaving === '1') continue;
      try { this._one(h, now); }
      catch (err) {
        _hosts.delete(canvas);
        console.error('[PianoPort] section failed and was released:', h.id, err?.stack || err);
      }
    }
  },

  _one(h, now) {
    const sec = sectionById(h.id);
    if (!sec) return;
    const { ctx, cssW, cssH } = h;
    const dpr = DEBUG_STATE.dpr || 1;
    const S = scaler(dpr);
    const font = fonter(dpr);

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    // The well, so a section reads as a piece of the Piano rather than as a
    // floating fragment. Same ink, same radius, no second palette.
    ctx.fillStyle = INK.body;
    roundRect(ctx, 0, 0, S(cssW), S(cssH), S(8));

    if (cssW < sec.minW || cssH < sec.minH) { this._tooSmall(ctx, S, font, sec, cssW, cssH); ctx.restore(); return; }

    if (sec.id === 'board')       this._board(ctx, S, font, cssW, cssH, now);
    else if (sec.id === 'header') this._header(ctx, S, font, cssW, cssH);
    else                          this._reader(ctx, S, font, cssW, cssH, sec.tab);

    ctx.strokeStyle = INK.edge; ctx.lineWidth = S(1);
    if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(S(0.5), S(0.5), S(cssW - 1), S(cssH - 1), S(8)); ctx.stroke(); }
    ctx.restore();
  },

  // → fp_port.md#toosmall
  // SAY IT, DO NOT SHRINK. A board drawn below its minimum is ten columns of
  // sub-pixel boxes and reads as a broken board, not as a small one. The cell
  // is the thing that is wrong and the cell is what the text names.
  _tooSmall(ctx, S, font, sec, cssW, cssH) {
    ctx.fillStyle = INK.faint;
    ctx.font = font(6.5, 650);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${sec.name} needs ${sec.minW}\u00d7${sec.minH}`, S(cssW / 2), S(cssH / 2));
  },

  // → fp_port.md#board
  // THE BOARD, LAID OUT FOR THE CELL AND NOT FOR THE WINDOW. metricsForWidth
  // touches no PS field, so a board in a cell and the board in the Piano can
  // be different sizes at the same time and neither moves the other. They read
  // the same PS.slotOffsets, because there is one set of frames.
  _board(ctx, S, font, cssW, cssH, now) {
    const l = metricsForWidth(cssW, cssH);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, S(cssW), S(cssH));
    ctx.clip();
    drawBoard(ctx, S, font, l, now);
    ctx.restore();
  },

  _header(ctx, S, font, cssW, cssH) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, S(cssW), S(cssH));
    ctx.clip();
    drawHeader(ctx, S, font, S(cssW));
    ctx.restore();
  },

  // → fp_port.md#reader
  // THE READER FOR A NAMED TAB, NOT FOR THE LIVE ONE. drawReader now takes the
  // tab id, so three reader sections can be on screen together showing three
  // different clocks — which is the arrangement the whole page exists for and
  // is impossible in the Piano window, where one tab draws at a time.
  _reader(ctx, S, font, cssW, cssH, tabId) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, S(cssW), S(cssH));
    ctx.clip();
    // drawReader measures its rows from HEAD_TOP down; the port has no title
    // row above it, so it is shifted up by exactly that much rather than
    // having the constant changed underneath the windowed path.
    drawReader(ctx, S, font, 0, -S(HEAD_TOP) + S(4), S(cssW), S(cssH), tabId);
    ctx.restore();
  },

  get debugInfo() {
    const rows = [];
    for (const [, h] of _hosts) rows.push(`${h.id} ${Math.round(h.cssW)}\u00d7${Math.round(h.cssH)}`);
    return { hosted: _hosts.size, sections: rows, live: PS.tab, available: SECTIONS.map(s => s.id) };
  },
};

if (typeof window !== 'undefined') window._PianoPort = PianoPort;

export default PianoPort;
