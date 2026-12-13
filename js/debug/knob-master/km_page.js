// → km_page.md#file
// @role: THE KNOB MASTER PAGE — collapsible channel strips of baked rotaries, one strip per section. Owns layout and paint, owns no knob state

import { DEBUG_STATE }   from '../de_state.js';
import { SliderAtlas }   from '../de_slider-atlas.js';
import { KnobCatalog }   from './km_catalog.js';
import { KnobSelect }    from './km_select.js';
import { KnobProbe }     from './km_probe.js';
import { KnobPins }      from './km_pin.js';
import { KM_DESC }       from './km_desc.js';
import { KM_STRIP }      from './km_strip.js';
import { KnobMasters }   from './km_master.js';

/* → km_page.md#why
 * A page, not a panel. It owns ONLY knobs and the words about them: no graph,
 * no readout, no simulation.
 *
 * ═══ WHY THIS WAS REBUILT ═════════════════════════════════════════════════
 *
 * The first version was a LIST. Its row drew a pin dot, a name, a number and a
 * badge, and not one of those four things was a control — the value moved only
 * by a blind drag on the row, with nothing on screen showing where in its range
 * it sat. 185 knobs at 30px plus 37 headers at 22px is 6,388px of content, which
 * on the POCO is nine to ten full screens of scroll to reach the last knob.
 *
 * AND THE ROTARY ALREADY EXISTED. de_slider-atlas.js has baked a 120-frame
 * rotary at real device density since it was written — ROT.D 40, sweep 1.5π, a
 * studio knob. The master page drew text beside it for its whole life. Nothing
 * new is baked here; this file only started using what boot already paid for.
 *
 * ═══ THE STRIP ════════════════════════════════════════════════════════════
 *
 *   ▸ SECTION NAME                             12 · 3 set
 *
 * Collapsed by default, ALL of them, and that is the whole scroll fix: 26
 * strips at STRIP_H is roughly one and a half screens instead of ten. A page
 * that opens showing everything is a page that shows nothing.
 *
 * Expanded, the strip holds a grid of cells:
 *
 *   (rotary)      the baked frame at this knob's position in its own range.
 *                 A knob you can SEE the position of, which the list could not.
 *   name          dimmed at default, orphan colour when nothing surfaces it.
 *   value         live, read every paint. Never cached — km_catalog.md#read.
 *   pin           top-left of the cell, filled when pinned.
 *   badge         only when the probe is on, and then MILLISECONDS.
 *
 * ═══ WHAT IS NOT HERE ═════════════════════════════════════════════════════
 *
 * NO SECTION MASTER. The header is a header. A master that scales its section
 * needs a ruling this file does not have: what "scale a section" means against
 * stepped rungs and derived specs, and whether its writes are set() — which
 * floods isManual, un-dims the whole page and un-sparses K1 — or setMachine(),
 * which the man lock would then count as automation trying to tune. A master
 * drawn live on a guessed semantic is worse than no master, so there is none.
 */

/* → km_page.md#css-px
 * EVERY NUMBER BELOW IS CSS PIXELS AND IS MULTIPLIED BY dpr AT LAYOUT.
 *
 * dr_draw._drawKnobSurface sets the IDENTITY transform and passes
 * ctx.canvas.width, so this page lays out and paints in DEVICE pixels. The
 * list it replaced treated its constants as if they were CSS: ROW_H 30 and
 * `13px` font, in device pixels, are a 15px row of 6.5px text on a dpr-2
 * phone. That is a large part of why the page read as an unreadable wall
 * rather than as a list — it was drawn at 1/dpr of its intended size, and
 * nothing said so because the desktop it was written on was dpr 1.
 *
 * THE SCALE IS APPLIED IN layout() AND NOWHERE ELSE. Scaling in draw() with
 * ctx.scale would need dn_knobs.js to divide by the same number to hit-test,
 * and dr_draw.md#knobidentity refuses exactly that — two producers of one
 * geometry. layout() writes _rows in device pixels; hit() reads _rows. One
 * producer, and the transform stays identity. */
const PAD      = 12;
const STRIP_H  = 40;      // → km_page.md#strip-h
const CELL_MIN = 84;      // → km_page.md#cell-min
const NAME_H   = 30;
const PIN_R    = 5;
const BADGE_W  = 40;
const MASTER_D = 30;      // → km_page.md#master-d
const MASTER_W = 38;
const MASTER_TRAVEL = 400;   // → km_page.md#master-travel

const baseDpr = () => Math.max(1, DEBUG_STATE.dpr ||
  (typeof window !== 'undefined' && window.devicePixelRatio) || 1);

let _dpr = 1;
const S  = (n) => n * _dpr;
const FONT = (px, bold) => `${bold ? 'bold ' : ''}${(px * _dpr).toFixed(1)}px system-ui, sans-serif`;
const MONO = (px) => `${(px * _dpr).toFixed(1)}px system-ui, monospace`;

/* → km_page.md#open
 * ONE ADDRESS, ru_11, AND IT KEYS PERSISTED USER DATA. Which strips a person
 * left open is a thing they changed, so W.PREFS applies: it must survive a
 * refresh. Named once here and never renamed — a rename orphans the set with
 * no error and every gate green. */
const LS_OPEN = 'gg-knobmaster-open';

let _scroll = 0;
let _rows   = [];         // { kind, y, h, ... } rebuilt every layout
let _desc   = null;
let _open   = null;       // Set of panel names, lazily loaded

function openSet() {
  if (_open) return _open;
  try {
    const raw = JSON.parse(localStorage.getItem(LS_OPEN) || '[]');
    _open = new Set(Array.isArray(raw) ? raw : []);
  } catch (_) { _open = new Set(); }
  return _open;
}

function saveOpen() {
  try { localStorage.setItem(LS_OPEN, JSON.stringify([...openSet()])); } catch (_) {}
}

/* → km_page.md#frac
 * WHERE THIS KNOB SITS IN ITS OWN RANGE, 0..1, and the rotary frame is the
 * only consumer. A stepped knob is placed by its INDEX among the rungs, not by
 * its value against min..max: rungs are frequently non-linear (1, 2, 4, 8, 16)
 * and treating rung 2 of 5 as 2/16 of the sweep puts the pointer at a quarter
 * turn when the knob is at half its choices. */
function frac(row) {
  const s = row.spec || {};
  const v = Number(KnobCatalog.value(row.key));
  if (!Number.isFinite(v)) return 0;

  if (Array.isArray(s.steps) && s.steps.length > 1) {
    const i = s.steps.indexOf(v);
    if (i >= 0) return i / (s.steps.length - 1);
  }
  const min = Number.isFinite(s.min) ? s.min : 0;
  const max = Number.isFinite(s.max) ? s.max : 1;
  if (!(max > min)) return 0;
  return Math.max(0, Math.min(1, (v - min) / (max - min)));
}

/* Section rows and tallies, computed at layout and not at paint. */
function sectionsOf() {
  const out = [];
  let cur = null;
  for (const r of KnobCatalog.list()) {
    if (!cur || cur.panel !== r.panel) {
      cur = { panel: r.panel, rows: [], set: 0, orphan: false };
      out.push(cur);
    }
    cur.rows.push(r);
    if (!KnobCatalog.isDefault(r.key)) cur.set++;
    if (r.orphan) cur.orphan = true;
  }
  return out;
}

export const KnobPage = {
  get scroll() { return _scroll; },
  setScroll(v, viewH) {
    const max = Math.max(0, this.contentHeight() - viewH);
    _scroll = Math.max(0, Math.min(max, v));
  },

  showDesc(key, x, y) { _desc = { key, x, y }; },
  hideDesc() { _desc = null; },
  get descKey() { return _desc ? _desc.key : null; },

  /* → km_page.md#toggle
   * The one writer of the open set. Collapsing a strip above the viewport
   * would slide everything under the thumb, so the scroll is re-clamped after
   * every toggle rather than left pointing past the new end. */
  toggle(panel, viewH) {
    const o = openSet();
    if (o.has(panel)) o.delete(panel); else o.add(panel);
    saveOpen();
    if (viewH) this.setScroll(_scroll, viewH);
    return o.has(panel);
  },
  isOpen(panel) { return openSet().has(panel); },
  collapseAll() { openSet().clear(); saveOpen(); _scroll = 0; },

  contentHeight() {
    if (!_rows.length) return S(PAD) * 2;
    const last = _rows[_rows.length - 1];
    return last.y + last.h + S(PAD);
  },

  /* → km_page.md#layout
   * Layout and hit testing are THE SAME PASS. Two passes that agree today
   * disagree the first time one of them learns about a new row kind, and the
   * symptom is a tap that lands on the row above — ru_08, one producer, and
   * geometry is a value like any other. Cells carry x as well as y now, so the
   * hit test gained a dimension and did NOT gain a second producer. */
  /* → km_page.md#metrics
   * THE ONE CONTEXT THE PAINTERS READ. Built in layout() from the same _dpr the
   * geometry was built with, so a painter physically cannot scale by a
   * different number than the hit test — which is what a second reader of
   * DEBUG_STATE.dpr inside km_strip would have allowed, silently, for exactly
   * one frame after a resize. */
  _metrics() {
    return {
      S, FONT, MONO, PAD, PIN_R, BADGE_W, MASTER_D, MASTER_W,
      frac,
      isOpen: (p) => openSet().has(p),
    };
  },

  layout(w) {
    _rows = [];
    _dpr = baseDpr();
    const R = SliderAtlas.rotary();
    const D = S(R ? R.D : 40);
    const cellH = D + S(NAME_H);
    const inner = Math.max(S(CELL_MIN), w - S(PAD) * 2);
    const cols  = Math.max(1, Math.floor(inner / S(CELL_MIN)));
    const cellW = inner / cols;

    let y = S(PAD);
    for (const sec of sectionsOf()) {
      _rows.push({ kind: 'header', panel: sec.panel, sec, y, h: S(STRIP_H), x: 0, w });
      y += S(STRIP_H);
      if (!openSet().has(sec.panel)) continue;

      sec.rows.forEach((row, i) => {
        _rows.push({
          kind: 'cell', key: row.key, row,
          x: S(PAD) + (i % cols) * cellW,
          y: y + Math.floor(i / cols) * cellH,
          w: cellW, h: cellH, D,
        });
      });
      y += Math.ceil(sec.rows.length / cols) * cellH + S(6);
    }
    return _rows;
  },

  /* → km_page.md#hit-header
   * A SEPARATE CALL, NOT A THIRD SHAPE OUT OF hit(). dn_knobs.js does
   * `if (hit) { … KnobInput.down(hit.key) }`, so returning a header from hit()
   * with a null key would have walked a null into the gesture recogniser. The
   * contract hit() already had is unchanged; this is a new question. */
  hitHeader(x, y) {
    const ly = y + _scroll;
    for (const r of _rows) {
      if (r.kind !== 'header') continue;
      if (ly >= r.y && ly < r.y + r.h) return r.panel;
    }
    return null;
  },

  /* → km_page.md#hit-master
   * THE MASTER IS ASKED BEFORE THE HEADER, because it sits INSIDE the header
   * band. Asked after, every grab of the dial would also have been a tap on
   * the title and the strip would collapse under the finger that was trying to
   * turn it.
   *
   * A SECTION OF ONE ANSWERS null STRUCTURALLY, not by a check. It has no
   * master (km_master.md#why) and therefore no id, so there is nothing to
   * return. A first version also tested `sec.solo` here; the mutation that
   * removed that test could not make the gate fail, because the id was already
   * null — a guard that reads as protection and protects nothing. The solo rule
   * is enforced where the id is not created, which is the only place it can be
   * enforced once. */
  hitMaster(x, y) {
    const ly = y + _scroll;
    for (const r of _rows) {
      if (r.kind !== 'header') continue;
      if (ly < r.y || ly >= r.y + r.h) continue;
      const sec = KnobMasters.section(r.panel);
      if (!sec?.id) return null;
      const right = r.w - S(PAD);
      if (x >= right - S(MASTER_W) && x <= right) return sec.id;
      return null;
    }
    return null;
  },

  /* → km_page.md#master-drag
   * VERTICAL TRAVEL, NOT ROTATION. A rotary turned by the angle of the finger
   * around its centre is unusable at 30px on a phone: the finger covers the
   * dial, so the angle it is reporting is the angle of a thumb the person
   * cannot see. Every desk app solves it the same way and so does this —
   * up is more.
   *
   * MASTER_TRAVEL is the CSS pixels for the FULL 0..4 sweep, so the gesture
   * feels the same on every density instead of getting three times twitchier
   * on a dpr-3 panel.
   *
   * 400 AND NOT 160. The first number gave the whole range half a thumb: 80px
   * took a section from unity to x4, which is a flick, not a fader. At 400 the
   * useful move — unity to x2 — is about 67px, and the extremes need a
   * deliberate travel. This is a FEEL constant and only the POCO can settle
   * it; it is written here so there is one number to change, not eight. */
  masterDrag(id, dy) {
    const f = KnobMasters.frac(id) - (dy / S(MASTER_TRAVEL));
    return KnobMasters.setFrac(id, Math.max(0, Math.min(1, f)));
  },

  /* A tap with no travel returns the master to unity. The one value on this
   * control that has to be exact is 1, and a thumb cannot land it. */
  masterReset(id) { return KnobMasters.setGain(id, 1); },

  /** Screen x/y -> knob cell. Returns null for a header or a miss. */
  hit(x, y) {
    const ly = y + _scroll;
    for (const r of _rows) {
      if (r.kind !== 'cell') continue;
      if (ly < r.y || ly >= r.y + r.h) continue;
      if (x  < r.x || x  >= r.x + r.w) continue;
      const onPin = (x - r.x) <= S(PIN_R) * 3 && (ly - r.y) <= S(PIN_R) * 3;
      return { key: r.key, onPin, row: r.row };
    }
    return null;
  },

  /* ── paint ─────────────────────────────────────────────────────────────── */
  draw(ctx, w, h) {
    ctx.save();
    ctx.fillStyle = 'rgba(8,10,14,0.94)';
    ctx.fillRect(0, 0, w, h);

    ctx.translate(0, -_scroll);
    ctx.textBaseline = 'middle';
    const M = this._metrics();

    for (const r of _rows) {
      const sy = r.y - _scroll;
      if (sy + r.h < 0 || sy > h) continue;        // offscreen costs nothing
      if (r.kind === 'header') this._header(ctx, w, r, M);
      else                     this._cell(ctx, r, M);
    }
    ctx.restore();

    if (_desc) this._descDraw(ctx, w, h, _desc, S, FONT, PAD);
  },

  ...KM_STRIP,

  ...KM_DESC,
};

export default KnobPage;
