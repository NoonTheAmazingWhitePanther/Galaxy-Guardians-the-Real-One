// → km_strip.md#file
// @role: THE PAINTERS — one strip header, one knob cell, one rotary. Spread onto KnobPage; owns no geometry and no state

import { accent }        from '../de_ink.js';
import { SliderAtlas }   from '../de_slider-atlas.js';
import { KnobCatalog }   from './km_catalog.js';
import { KnobSelect }    from './km_select.js';
import { KnobProbe }     from './km_probe.js';
import { KnobPins }      from './km_pin.js';
import { KnobMasters }   from './km_master.js';

/* → km_strip.md#why
 * ARRANGEMENT, NOT ANGLE. km_page reached 404 lines when the strip header
 * gained its master rotary, and the 400-line law says split at a seam rather
 * than fence. This is the seam: everything here answers "what pixels", nothing
 * here answers "where" — layout, hit testing, scroll and the open set all stay
 * in km_page, which is the file that must keep them in one producer.
 *
 * THE SCALERS ARRIVE AS ARGUMENTS. _dpr is written in km_page.layout() and
 * read by km_page.hit(); a second reader here could disagree with the geometry
 * mid-frame, so S, FONT, MONO and the metrics are passed in rather than
 * re-derived (km_page.md#css-px).
 */

export const KM_STRIP = {
  _header(ctx, w, r, M) {
    const mid = r.y + r.h / 2;
    const on = M.isOpen(r.panel);

    ctx.fillStyle = on ? accent(0.14) : 'rgba(255,255,255,0.04)';
    ctx.fillRect(0, r.y, w, r.h - M.S(2));

    ctx.fillStyle = accent(0.85);
    ctx.font = M.FONT(12);
    ctx.textAlign = 'left';
    ctx.fillText(on ? '\u25be' : '\u25b8', M.S(M.PAD), mid);

    ctx.fillStyle = r.sec.orphan ? 'rgba(200,170,120,0.95)' : accent(0.85);
    ctx.font = M.FONT(12, true);
    ctx.fillText(r.panel.toUpperCase(), M.S(M.PAD + 16), mid);

    // → km_page.md#header-master
    // THE MASTER IS THE TITLE'S OWN KNOB, drawn at the right end of the strip
    // so the section name and the control that moves the whole section are one
    // row. A section of ONE has none — km_master.md#why, a second control for
    // one value is two producers — and the strip says so in words rather than
    // leaving the space blank, because a blank reads as a bug.
    const sec = KnobMasters.section(r.panel);
    const mw  = M.S(M.MASTER_W);
    let right = w - M.S(M.PAD);

    if (sec && !sec.solo) {
      const g = KnobMasters.gain(sec.id);
      const mx = right - mw / 2;
      this._knob(ctx, mx, mid, M.S(M.MASTER_D), KnobMasters.frac(sec.id), g !== 1, M);
      right -= mw;
      const lab = KnobMasters.label(sec.id);
      if (lab) {
        ctx.textAlign = 'right';
        ctx.font = M.MONO(10);
        ctx.fillStyle = accent(0.95);
        ctx.fillText(lab, right, mid);
        right -= ctx.measureText(lab).width + M.S(6);
      }
    } else if (sec && sec.solo) {
      ctx.textAlign = 'right';
      ctx.font = M.FONT(10);
      ctx.fillStyle = 'rgba(255,255,255,0.34)';
      ctx.fillText('own master', right, mid);
      right -= ctx.measureText('own master').width + M.S(8);
    }

    // THE TALLY IS WHY A COLLAPSED STRIP IS STILL USEFUL. Closed, it still says
    // how many knobs are inside and how many are off their default, so a person
    // finds the touched section without opening ten of them.
    ctx.textAlign = 'right';
    ctx.font = M.FONT(11);
    ctx.fillStyle = r.sec.set ? accent(0.90) : 'rgba(255,255,255,0.40)';
    ctx.fillText(`${r.sec.rows.length}${r.sec.set ? ` \u00b7 ${r.sec.set} set` : ''}`, right, mid);
    ctx.textAlign = 'left';
  },

  /* → km_page.md#knob
   * ONE ROTARY PAINTER, used by the cells and by the strip masters. The cell
   * had its own copy first; two copies of one drawing is two producers of the
   * fallback path, and the fallback is the branch nobody exercises until the
   * bake has already failed. */
  _knob(ctx, cx, cy, D, f, lit, M) {
    const R = SliderAtlas.rotary();
    if (R) {
      const src = R.frameSrc(R.frameIndex(f));
      ctx.drawImage(R.canvas, src.sx, src.sy, src.sw, src.sh, cx - D / 2, cy - D / 2, D, D);
    } else {
      ctx.strokeStyle = 'rgba(255,255,255,0.25)';
      ctx.lineWidth = M.S(2);
      ctx.beginPath(); ctx.arc(cx, cy, D * 0.41, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = accent(0.90);
      const a = -Math.PI / 2 + f * Math.PI * 1.5;
      ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * D * 0.35, cy + Math.sin(a) * D * 0.35);
      ctx.stroke();
    }
    if (lit) {
      ctx.strokeStyle = accent(0.95);
      ctx.lineWidth = M.S(1.5);
      ctx.beginPath(); ctx.arc(cx, cy, D * 0.5, 0, Math.PI * 2); ctx.stroke();
    }
  },

  _cell(ctx, r, M) {
    const { key, row, D } = r;
    const cx = r.x + r.w / 2;

    if (KnobSelect.has(key))        { ctx.fillStyle = accent(0.20); ctx.fillRect(r.x, r.y, r.w, r.h); }
    else if (KnobSelect.armed(key)) { ctx.fillStyle = accent(0.08); ctx.fillRect(r.x, r.y, r.w, r.h); }

    // → km_page.md#rotary
    // THE BAKED FRAME, NOT A LIVE ARC. Drawing 185 arcs per paint is the reflow
    // storm de_slider-atlas.js was written to end; this page just never called
    // it. If the atlas is unavailable the cell falls back to a hand-drawn ring,
    // which is a DIFFERENT-LOOKING knob on purpose — a silent fallback would
    // hide the fact that boot's bake failed.
    this._knob(ctx, cx, r.y + M.S(2) + D / 2, D, M.frac(row), KnobCatalog.isManual(key), M);

    // pin — top-left, the only control here that outlives this page
    const pinned = KnobPins.has(key);
    ctx.fillStyle = pinned ? accent(0.95) : 'rgba(255,255,255,0.16)';
    ctx.beginPath();
    ctx.arc(r.x + M.S(M.PIN_R + 3), r.y + M.S(M.PIN_R + 3), M.S(pinned ? M.PIN_R : M.PIN_R - 1), 0, Math.PI * 2);
    ctx.fill();

    // badge — ms, never the word ON
    const badge = KnobProbe.badge(key);
    if (badge) {
      ctx.fillStyle = accent(0.30);
      ctx.fillRect(r.x + r.w - M.S(M.BADGE_W + 3), r.y + M.S(3), M.S(M.BADGE_W), M.S(14));
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.font = M.MONO(10);
      ctx.textAlign = 'center';
      ctx.fillText(badge, r.x + r.w - M.S(M.BADGE_W / 2 + 3), r.y + M.S(10));
    }

    // name — dim at default, orphan colour when nothing surfaces it
    ctx.textAlign = 'center';
    ctx.font = M.FONT(10);
    ctx.fillStyle = row.orphan ? 'rgba(200,170,120,0.85)'
                  : KnobCatalog.isDefault(key) ? 'rgba(255,255,255,0.42)'
                  : 'rgba(255,255,255,0.92)';
    ctx.fillText(this._clip(ctx, row.name, r.w - M.S(6)), cx, r.y + D + M.S(10));

    // value
    const v = KnobCatalog.value(key);
    ctx.font = M.MONO(11);
    ctx.fillStyle = KnobCatalog.isManual(key) ? accent(0.95) : 'rgba(255,255,255,0.68)';
    ctx.fillText(
      typeof v === 'number' && !Number.isInteger(v) ? v.toFixed(2) : String(v),
      cx, r.y + D + M.S(23));
    ctx.textAlign = 'left';
  },

};

export default KM_STRIP;
