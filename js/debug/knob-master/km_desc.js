// → km_desc.md#file
// @role: THE TOOLTIP AND THE ELLIPSIS — the two pieces of km_page that draw TEXT about a knob rather than the knob. Split out under the 400-line law; the page's export surface is unchanged

import { accent }      from '../de_ink.js';
import { KnobCatalog } from './km_catalog.js';

/* → km_desc.md#why
 * ARRANGEMENT, NOT ANGLE. km_page reached 412 lines when every paint metric
 * gained a dpr scale, and the 400-line law says split rather than fence when
 * there is a seam. This is the seam: everything here answers "what words go on
 * screen and how wide are they", and nothing here knows about strips, cells,
 * gain or hit testing.
 *
 * It is spread onto KnobPage with ...KM_DESC, so km_page.md#desc still
 * describes a method on the same object and no caller moved.
 *
 * THE SCALE ARRIVES AS AN ARGUMENT. km_page owns _dpr — it is written in
 * layout() and read by hit(), one producer (km_page.md#css-px). Importing it
 * here or re-reading DEBUG_STATE would be a second reader that can disagree
 * with the geometry mid-frame, so the caller passes S and FONT in.
 */

export const KM_DESC = {
  /* A name too long for its cell is cut with an ellipsis rather than allowed to
   * bleed into the neighbour, because two overlapping labels read as one wrong
   * label. Bisected, not looped one character at a time — this runs per cell
   * per paint. */
  _clip(ctx, text, maxW) {
    const s = String(text || '');
    if (ctx.measureText(s).width <= maxW) return s;
    let lo = 0, hi = s.length;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (ctx.measureText(s.slice(0, mid) + '\u2026').width <= maxW) lo = mid; else hi = mid - 1;
    }
    return s.slice(0, lo) + '\u2026';
  },

  /* → km_page.md#desc
   * The description follows the thumb but never leaves the screen, and it is
   * drawn ABOVE the touch point when there is room below the finger — a tooltip
   * under a held thumb is a tooltip nobody can read. */
  /* Called as this._desc(ctx, w, h, d, S, FONT) — d is the held { key, x, y },
   * S and FONT are km_page's dpr scalers, passed rather than re-derived. */
  _descDraw(ctx, w, h, d, S, FONT, PAD) {
    const row = KnobCatalog.get(d.key);
    if (!row) return;
    const text = row.desc || 'No description. The inline comment in gv_knobs.js is the documentation — add one there and re-run gen-knob-info.mjs.';
    const maxW = Math.min(w - S(PAD) * 2, S(420));

    ctx.save();
    ctx.textAlign = 'left';
    ctx.font = FONT(12);
    const lines = [];
    let line = '';
    for (const word of text.split(' ')) {
      const t = line ? `${line} ${word}` : word;
      if (ctx.measureText(t).width > maxW - S(20) && line) { lines.push(line); line = word; }
      else line = t;
    }
    if (line) lines.push(line);

    const bh = lines.length * S(16) + S(34);
    const bx = Math.max(S(PAD), Math.min(w - maxW - S(PAD), d.x - maxW / 2));
    const by = Math.max(S(PAD), Math.min(h - bh - S(PAD), d.y - bh - S(16)));

    ctx.fillStyle = 'rgba(12,14,20,0.97)';
    ctx.fillRect(bx, by, maxW, bh);
    ctx.strokeStyle = accent(0.55);
    ctx.strokeRect(bx, by, maxW, bh);

    ctx.fillStyle = accent(0.95);
    ctx.font = FONT(12, true);
    ctx.textBaseline = 'top';
    ctx.fillText(row.key, bx + S(10), by + S(8));
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.font = FONT(12);
    lines.forEach((l, i) => ctx.fillText(l, bx + S(10), by + S(26) + i * S(16)));
    ctx.restore();
  },
};

export default KM_DESC;
