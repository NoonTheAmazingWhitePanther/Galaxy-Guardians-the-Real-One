// → light_tuning_layer.md#file
// @role: THE LIGHT TUNING LAYER — pinned knobs, normal size, stacked from bottom-left upward. The MINIMUM a tuning surface needs and nothing else

import { accent }        from '../debug/de_ink.js';
import { KnobPins }      from '../debug/knob-master/km_pin.js';
import { KnobCatalog }   from '../debug/knob-master/km_catalog.js';
import { KnobProbe }     from '../debug/knob-master/km_probe.js';
import { ManualOverrides } from '../core/co_governor.js';

/* → light_tuning_layer.md#why
 * LIGHT IS A CONSTRAINT, NOT A NAME. This layer is on screen while the engine
 * is running and being watched, which makes it the one surface in the debug
 * tree where ru_01 — the instrument must not change the experiment — is not
 * an abstraction. Everything here is bounded by that:
 *
 *   · no fetch, no load, no async. It reads two in-memory registries.
 *   · no layout pass. Tile geometry is arithmetic from an index (see #stack).
 *   · nothing drawn when nothing is pinned. AN EMPTY LAYER COSTS ONE `if`.
 *   · no scroll, no drag-to-reorder, no long-press description. That is what
 *     the master page is for, and duplicating it here would double the
 *     surface that has to stay cheap.
 *
 * If a feature cannot be paid for in a frame that is also simulating, it does
 * not belong in this file. That test is the file's whole specification.
 *
 * ═══ WHY TILES DO NOT REMEMBER WHERE THEY CAME FROM ═══════════════════════
 *
 * A pinned knob was tapped on a page where it sat at some x and y, and two
 * knobs pinned from different panels have no relation between those numbers.
 * Honouring them would scatter tiles across the screen in an order that
 * encodes nothing except which panel happened to own each knob.
 *
 * So origin is discarded on purpose. Tiles are NORMAL SIZE, ONE AFTER
 * ANOTHER, FROM BOTTOM-LEFT, GOING UP, in pin order. First pinned is bottom
 * and stays bottom — a tile that moves between glances is a tile you have to
 * find again every glance.
 */

const TILE_W = 148;
const TILE_H = 34;
const GAP    = 4;
const MARGIN = 10;

let _visible = true;
let _drag = null;                 // { key, startX, startV }

/* → light_tuning_layer.md#stack
 * Bottom-left, upward. Column wraps when the stack would leave the screen, so
 * a long pin list grows sideways rather than off the top. The wrap is
 * arithmetic on the index — there is no layout pass and no stored geometry to
 * fall out of sync with the hit test. */
function tileAt(i, h) {
  const perCol = Math.max(1, Math.floor((h - MARGIN * 2) / (TILE_H + GAP)));
  const col = Math.floor(i / perCol);
  const row = i % perCol;
  return {
    x: MARGIN + col * (TILE_W + GAP),
    y: h - MARGIN - TILE_H - row * (TILE_H + GAP),
    w: TILE_W,
    h: TILE_H,
  };
}

function clampToSpec(spec, v) {
  let out = v;
  if (Number.isFinite(spec?.min)) out = Math.max(spec.min, out);
  if (Number.isFinite(spec?.max)) out = Math.min(spec.max, out);
  const step = Number.isFinite(spec?.step) ? spec.step : 1;
  if (step > 0) out = Math.round(out / step) * step;
  return Number(out.toFixed(4));
}

export const LightTuningLayer = {
  get visible() { return _visible; },
  toggle() { _visible = !_visible; return _visible; },
  setVisible(v) { _visible = !!v; },

  /** Nothing pinned, nothing drawn, nothing paid. */
  get active() { return _visible && KnobPins.count > 0; },

  draw(ctx, w, h) {
    if (!this.active) return;
    const pins = KnobPins.list();
    ctx.save();
    ctx.font = '11px system-ui, sans-serif';
    ctx.textBaseline = 'middle';

    for (let i = 0; i < pins.length; i++) {
      const key = pins[i];
      const row = KnobCatalog.get(key);
      const t = tileAt(i, h);
      if (t.x + t.w > w) break;                  // ran out of screen, stop drawing

      const dragging = _drag && _drag.key === key;
      ctx.fillStyle = dragging ? accent(0.28) : 'rgba(10,12,18,0.88)';
      ctx.fillRect(t.x, t.y, t.w, t.h);
      ctx.strokeStyle = accent(dragging ? 0.9 : 0.4);
      ctx.strokeRect(t.x, t.y, t.w, t.h);

      // fill bar — position within the spec range, so a glance reads travel
      const e = ManualOverrides[key];
      const spec = row?.spec || {};
      if (e && Number.isFinite(spec.min) && Number.isFinite(spec.max) && spec.max > spec.min) {
        const f = Math.max(0, Math.min(1, (e.value - spec.min) / (spec.max - spec.min)));
        ctx.fillStyle = accent(0.22);
        ctx.fillRect(t.x, t.y + t.h - 3, t.w * f, 3);
      }

      ctx.fillStyle = 'rgba(255,255,255,0.80)';
      ctx.textAlign = 'left';
      ctx.fillText((row?.name || key).slice(0, 18), t.x + 7, t.y + t.h / 2 - 1);

      const badge = KnobProbe.badge(key);
      ctx.fillStyle = badge ? accent(0.95) : 'rgba(255,255,255,0.92)';
      ctx.textAlign = 'right';
      const v = e ? e.value : '\u2014';
      ctx.fillText(badge || (typeof v === 'number' && !Number.isInteger(v) ? v.toFixed(2) : String(v)),
                   t.x + t.w - 7, t.y + t.h / 2 - 1);
    }
    ctx.restore();
  },

  hit(x, y, w, h) {
    if (!this.active) return null;
    const pins = KnobPins.list();
    for (let i = 0; i < pins.length; i++) {
      const t = tileAt(i, h);
      if (x >= t.x && x < t.x + t.w && y >= t.y && y < t.y + t.h) return pins[i];
    }
    return null;
  },

  /* → light_tuning_layer.md#drag
   * HORIZONTAL DRAG IS THE ONLY EDIT. A tile is 34px tall — a vertical drag on
   * a surface that also scrolls the world is ambiguous, and an ambiguous
   * gesture on a live engine changes a value nobody meant to change. Sideways
   * is unclaimed here, so sideways is the whole interaction. */
  dragStart(key) {
    const e = ManualOverrides[key];
    if (!e) return false;
    _drag = { key, startV: e.value };
    return true;
  },

  dragMove(dx) {
    if (!_drag) return;
    const row = KnobCatalog.get(_drag.key);
    const spec = row?.spec || {};
    const span = (Number.isFinite(spec.max) && Number.isFinite(spec.min)) ? (spec.max - spec.min) : 1;
    const next = clampToSpec(spec, _drag.startV + (dx / 160) * span);
    const e = ManualOverrides[_drag.key];
    if (e && e.value !== next) { e.value = next; e.isManual = true; }
  },

  dragEnd() { _drag = null; },

  get dragging() { return !!_drag; },
};

export default LightTuningLayer;
