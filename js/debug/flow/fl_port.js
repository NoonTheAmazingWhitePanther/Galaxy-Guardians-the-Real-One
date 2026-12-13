// → fl_port.md#file
// @role: THE FLOW PORT — claims a canvas from the editor grid and paints the
// frame as boxes and routes, with the live milliseconds inside each box. The
// same shape as PianoPort and deliberately so: one claim contract in this
// project, not two.
//
// THIS FILE IS AN INSTRUMENT AND IT ADMITS IT. ru_01 has caught this project
// four times — MsProbe enabling a dead gravity path, the console printing into
// the ring measuring it — and a graph that repaints per frame next to the draw
// would have been the fifth. Two defences, both non-negotiable:
//
//   1. FLOW_HZ. It repaints a few times a second, not sixty. The snapshot walks
//      every probe label; that is cheap once and ruinous per frame.
//   2. It is probed as `debug.flowGraph` in the loop, so ITS OWN COST APPEARS AS
//      A BOX IN THE GRAPH IT IS DRAWING. An instrument that cannot see itself is
//      exactly the fault this page was built to find.

import { FlowModel } from './fl_model.js';
import { DEBUG_STATE } from '../de_state.js';

// → fl_port.md#sections
// TWO PLACEABLE SECTIONS. `graph` is the boxes and routes; `verdict` is the one
// sentence. They are separate because the sentence is legible at 2x1 and the
// graph is not — and a page that can only show the graph forces the user to read
// a picture when what they wanted was the answer.
export const SECTIONS = [
  { id: 'graph',   name: 'FLOW GRAPH', glyph: '\u26d3\ufe0f', minW: 3, minH: 3 },
  { id: 'verdict', name: 'FLOW SAYS',  glyph: '\u2696\ufe0f', minW: 2, minH: 1 },
];

export const sectionById = (id) => SECTIONS.find(s => s.id === id) || null;

// → fl_port.md#hz
// FOUR TIMES A SECOND. Fast enough that a change you make is visible while your
// hand is still on the knob; slow enough that the graph is a rounding error in
// the frame it is judging. If this number ever needs to rise, the reason must be
// written down and the new figure measured on the POCO, not chosen.
export const FLOW_HZ = 4;
const _interval = () => 1000 / FLOW_HZ;

const _hosts = new Map();
let _snap = null;
let _lastAt = 0;

export const FlowPort = {
  SECTIONS, sectionById, FLOW_HZ,

  // → fl_port.md#claim
  // IDENTICAL CANVAS AND SIZE IS A NO-OP, for the same reason PianoPort's is:
  // the materializer rebuilds its wrappers on every re-render and re-taking an
  // unchanged host resizes the backing store, which clears it.
  //
  // W.14 SAYS THIS GUARD IS CURRENTLY DEAD. gm_tick builds a new canvas element
  // every render, so `prev` is never found and this graph will flicker once per
  // editor repaint. The guard is written correctly and left in place; the fault
  // is in gm_tick and belongs there. It is on the check list as flow-costs-itself
  // and w14-gm-tick-canvas, and it must not be worked around here — a workaround
  // in this file would hide the fault from the next module that hits it.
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
  get snapshot() { return _snap; },

  // → fl_port.md#render
  // DRIVEN FROM THE LOOP, next to PanelPort.render() and PianoPort.render(). A
  // section painting itself on a timer of its own would be a second clock inside
  // a page whose entire subject is the first one.
  //
  // NO HOSTS, NO SNAPSHOT. The early return is the point: with the Flow page
  // closed this module costs one Map size check per frame and takes no reading
  // at all. An instrument that keeps measuring while nobody is looking is an
  // instrument that is always changing the experiment.
  render(budgetMs, now) {
    if (!_hosts.size) { _snap = null; return false; }
    const t = Number.isFinite(now) ? now : (typeof performance !== 'undefined' ? performance.now() : Date.now());
    if (!_snap || t - _lastAt >= _interval()) {
      _snap = FlowModel.snapshot(budgetMs);
      _lastAt = t;
    }
    for (const h of [..._hosts.values()]) {
      // A DETACHED CANVAS IS DROPPED, NOT DRAWN — the editor removes wrappers
      // without telling anyone, and painting into an orphan is work with no
      // pixels, which is the worst thing a page about wasted work could do.
      if (!h.canvas.isConnected) { _hosts.delete(h.canvas); continue; }
      try {
        if (h.id === 'verdict') this._paintVerdict(h);
        else this._paintGraph(h);
      } catch (err) {
        console.error('[FlowPort] paint failed:', err?.stack || err);
        _hosts.delete(h.canvas);
      }
    }
    return true;
  },

  _prep(h) {
    const dpr = DEBUG_STATE.dpr || 1;
    const g = h.ctx;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, h.cssW, h.cssH);
    g.fillStyle = 'rgba(6,9,16,0.86)';
    g.fillRect(0, 0, h.cssW, h.cssH);
    return g;
  },

  // → fl_port.md#paintverdict
  _paintVerdict(h) {
    const g = this._prep(h);
    const s = _snap;
    const line = FlowModel.explain(s);
    const fits = s?.fits;
    g.fillStyle = !s ? '#c0c8d8' : fits ? '#a8ff9f' : '#ff9f9f';
    g.font = '700 11px ui-monospace,monospace';
    g.textBaseline = 'top';
    // Wrapped by hand at the canvas width. The sentence is the deliverable of
    // this whole page and it must never be clipped into a different sentence.
    const words = line.split(' ');
    let row = '', y = 6;
    for (const w of words) {
      const test = row ? row + ' ' + w : w;
      if (g.measureText(test).width > h.cssW - 12 && row) {
        g.fillText(row, 6, y); y += 13; row = w;
      } else row = test;
      if (y > h.cssH - 14) break;
    }
    if (row && y <= h.cssH - 12) g.fillText(row, 6, y);
  },

  // → fl_port.md#paintgraph
  // BOXES DOWN, ROUTES BETWEEN. Vertical, because the frame is a sequence and a
  // phone is tall — a horizontal graph on a POCO is four boxes and a scroll bar.
  //
  // THREE STATES, THREE DRAWINGS, AND THIS IS THE HONESTY OF THE PAGE:
  //   PRESENT  solid box, filled proportionally to its share of the budget
  //   ABSENT   hollow box, dashed route THROUGH it — the gate was closed, the
  //            frame did not go here. NOT a box reading 0.00.
  //   SILENT   hollow box, marked `?` — ungated, no sample, and that is a fault
  //            worth seeing rather than a zero worth ignoring.
  _paintGraph(h) {
    const g = this._prep(h);
    const s = _snap;
    if (!s) return;

    const pad = 5;
    const head = 14;
    const rows = s.boxes.length;
    const avail = h.cssH - head - pad * 2;
    const rowH = Math.max(4, avail / rows);
    const boxH = Math.max(3, rowH - 1.5);
    const x0 = pad + 46;
    const wMax = h.cssW - x0 - pad - 34;

    g.font = '9px ui-monospace,monospace';
    g.textBaseline = 'middle';

    // Header: the arithmetic, before any box, so the picture is read in context.
    g.fillStyle = s.fits ? '#a8ff9f' : '#ff9f9f';
    g.font = '700 10px ui-monospace,monospace';
    g.fillText(`${s.sum.toFixed(2)} / ${s.budget.toFixed(2)} ms${s.fits ? '' : `  +${s.over.toFixed(2)}`}`, pad, head / 2 + 2);
    if (s.thin) {
      g.fillStyle = '#ffd77f';
      g.fillText(`THIN ${s.thin}`, h.cssW - pad - 52, head / 2 + 2);
    }
    g.font = '9px ui-monospace,monospace';

    const laneTint = Object.fromEntries(FlowModel.LANES.map(l => [l.id, l.tint]));
    const worst = s.stall?.label || null;

    for (let i = 0; i < rows; i++) {
      const b = s.boxes[i];
      const y = head + pad + i * rowH;
      const cy = y + boxH / 2;
      const tint = laneTint[b.lane] || '#c0c8d8';

      // THE ROUTE. Drawn first so boxes sit on top of it. Solid where the frame
      // went, dashed where a gate sent it past.
      if (i < rows - 1) {
        g.strokeStyle = 'rgba(160,200,255,0.35)';
        g.lineWidth = 1;
        g.setLineDash(s.boxes[i + 1].absent ? [2, 2] : []);
        g.beginPath();
        g.moveTo(x0 - 8, cy);
        g.lineTo(x0 - 8, cy + rowH);
        g.stroke();
        g.setLineDash([]);
      }

      // The short name — the last dotted segment. The lane is already the colour.
      g.fillStyle = b.present ? 'rgba(255,255,255,0.82)' : 'rgba(255,255,255,0.34)';
      const short = b.label.split('.').slice(1).join('.') || b.label;
      g.fillText(short.slice(0, 11), pad, cy);

      const share = s.budget > 0 ? Math.min(1, b.work / s.budget) : 0;
      const w = Math.max(2, share * wMax);

      if (b.present) {
        g.fillStyle = tint;
        g.globalAlpha = b.thin ? 0.35 : 0.85;
        g.fillRect(x0, y, w, boxH);
        g.globalAlpha = 1;
        if (b.label === worst) {
          g.strokeStyle = '#ff5f5f';
          g.lineWidth = 1.5;
          g.strokeRect(x0 - 1, y - 1, w + 2, boxH + 2);
        }
        // Children are drawn INSIDE the parent, never beside it. Their ms are
        // already counted in the parent's and adding them to the picture as
        // separate bars would double the frame on screen.
        if (b.children.length) {
          g.strokeStyle = 'rgba(0,0,0,0.5)';
          g.lineWidth = 1;
          for (let k = 1; k <= Math.min(3, b.children.length); k++) {
            const cx = x0 + (w * k) / (Math.min(3, b.children.length) + 1);
            g.beginPath(); g.moveTo(cx, y); g.lineTo(cx, y + boxH); g.stroke();
          }
        }
        g.fillStyle = 'rgba(255,255,255,0.7)';
        g.fillText(b.work.toFixed(2), x0 + wMax + 3, cy);
      } else {
        // HOLLOW. Absent and silent look different from each other and neither
        // looks like a cheap box.
        g.strokeStyle = b.absent ? 'rgba(160,200,255,0.28)' : 'rgba(255,159,159,0.5)';
        g.setLineDash([2, 2]);
        g.strokeRect(x0, y, Math.max(8, wMax * 0.08), boxH);
        g.setLineDash([]);
        g.fillStyle = b.absent ? 'rgba(160,200,255,0.45)' : '#ff9f9f';
        g.fillText(b.absent ? 'gate' : '?', x0 + wMax + 3, cy);
      }
    }
  },

  get debugInfo() {
    return {
      hosted: _hosts.size,
      hz: FLOW_HZ,
      sections: SECTIONS.map(s => s.id),
      verdict: _snap ? FlowModel.explain(_snap) : '\u2014',
    };
  },
};

if (typeof window !== 'undefined') window._FlowPort = FlowPort;

export default FlowPort;
