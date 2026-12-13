// → pm_layout.md#file
// @role: MIX_COLS, the mixer layout, and the fluid sizing — where things go, before anything is drawn

import { DEBUG_STATE } from '../de_state.js';
export const LAYOUT = {
  // → pm_layout.md#layout
  MIX_COLS: 3,
  _mixerLayout(panel, x, y, w, h) {
    const st = DEBUG_STATE.style;
    const chans = panel._mixChannels();
    const cs  = panel.contentScale || 1;    // → pm_layout.md#cs
    const chR = (st.minChR || 9) * cs, mR = (st.minMasterR || 14) * cs, gap = 6 * cs, pad = 8;
    const COLS = this.MIX_COLS;
    const pitch = chR * 2 + gap;
    const channels = [];
    let master;
    if (panel._minVertical) {
      // → pm_layout.md#mixerlayout
      const x0 = x + pad + chR;
      const y0 = y + 20 + chR;
      for (let i = 0; i < chans.length; i++) {
        const col = (i / COLS) | 0, row = i % COLS;
        channels.push({ cx: x0 + col * pitch, cy: y0 + row * pitch, r: chR, ch: chans[i] });
      }
      master = { cx: x + w / 2, cy: y + h - pad - mR, r: mR };
    } else {
      const x0 = x + pad + chR;
      const y0 = y + 20 + chR;
      for (let i = 0; i < chans.length; i++) {
        const row = (i / COLS) | 0, col = i % COLS;
        channels.push({ cx: x0 + col * pitch, cy: y0 + row * pitch, r: chR, ch: chans[i] });
      }
      master = { cx: x + w - pad - mR, cy: y + h / 2, r: mR };
    }
    return { channels, master, chR, mR };
  },

  _fluid(panel, L) {
    const anim = panel._mixAnim || (panel._mixAnim = new Map());
    const E = 0.28;
    const out = [];
    const seen = new Set();
    for (const c of L.channels) {
      const key = c.ch.key ?? c.ch.label ?? c.ch.variable ?? out.length;
      seen.add(key);
      let a = anim.get(key);
      if (!a) { a = { x: c.cx, y: c.cy }; anim.set(key, a); }
      a.x += (c.cx - a.x) * E;
      a.y += (c.cy - a.y) * E;
      if (Math.abs(c.cx - a.x) < 0.4) a.x = c.cx;
      if (Math.abs(c.cy - a.y) < 0.4) a.y = c.cy;
      out.push({ ...c, cx: a.x, cy: a.y });
    }
    for (const k of anim.keys()) if (!seen.has(k)) anim.delete(k);
    return out;
  },
};
