// → gm_tick.md#file
// @role: the beat — tick, render, frame, and the view sub-tick. A part of GuiMaterializer, assembled by the barrel
import { GuiEditor } from '../ma_html-gui-editor.js';
import { GuiModeMap } from '../ma_html-gui-mode.js';
import { KnobList } from '../ma_knob-list.js';
import { PanelPort } from '../ma_panel-port.js';

// → gm_tick.md#fade-clocks
// THE TWO CLOCKS OF A PAGE SWITCH, NAMED. FADE_MS is what the stylesheet does;
// REMOVE_MS is when the outgoing elements leave the DOM. The gap is margin, and
// it exists because the fade-in does not start until two animation frames after
// append — so a frame that runs long delays the fade-in while the removal, on a
// setTimeout, does not move. Elements can be pulled while the new ones are
// still transparent, and that is the pop.
export const FADE_MS   = 220;
export const REMOVE_MS = 240;

export const tick = {
  _tick() {
    if (!this._root) return;
    try {
      // → gm_tick.md#tick
      if (this._veil || document.body.classList.contains('gg-booting')) {
        const m = GuiModeMap.mode;
        if (m && m !== 'STARTUP' && m !== 'LOADING') {
          document.body.classList.remove('gg-booting');
          const v = this._veil;
          this._veil = null;
          if (v) {
            v.style.pointerEvents = 'none';
            v.style.opacity = '0';
            setTimeout(() => v.remove(), 2100);
          }
        }
      }
      const pageId = this.live ? this._resolvePage() : null;
      if (pageId !== this._pageId) {
        this._pageId = pageId;
        this._render();
      } else if (pageId) {
        this._syncStates();
      }
      this._strikes = 0;
    } catch (err) {
      console.error('[Materializer] tick error (strike ' + (this._strikes + 1) + '/3):', err?.stack || err);
      if (++this._strikes >= 3) this.failsafe(err);
      else this._pageId = null;
    }
  },

  // → gm_tick.md#render
  // THIS IS THE MOST EXPENSIVE THING IN THE APP THAT NOTHING MEASURES. It runs
  // synchronously inside a pointerup: it tears down every widget, rebuilds
  // every widget, and for canvas widgets allocates a backing store each — all
  // landing wherever the touch landed, which is mid-frame. Every other cost
  // this size is inside MsProbe; this one has never appeared in a reading, so
  // "switching pages is jittery" has never had a number next to it.
  //
  // FADE_MS AND REMOVE_MS ARE TWO CLOCKS AND THEY MUST NOT DISAGREE. The CSS
  // transition is 220ms; the removal was a bare 240. Named here and asserted
  // against the stylesheet by check-window-css so a change to one is a visible
  // change to the other.
  _render() {
    const t0 = (typeof performance !== 'undefined') ? performance.now() : 0;
    const root = this._root;
    const olds = Array.from(root.children);
    for (const el of olds) el.classList.add('gg-hidden');
    // Marked so anything painting into these canvases can skip them. For the
    // 240ms both layouts are live, a page with five canvas widgets has ten,
    // and the five on their way out are being painted every frame for nothing.
    for (const el of olds) el.dataset.leaving = '1';
    setTimeout(() => { for (const el of olds) el.remove(); }, REMOVE_MS);

    if (!this._pageId) {
      this._applyBaseVisibility();
      if (typeof window !== 'undefined') window._GG_MEASURE_DEMAND = false;
      return;
    }
    GuiEditor._measure();
    const layout = GuiEditor.layoutFor(this._pageId);    // → gm_tick.md#layout
    this._applyBaseVisibility();
    if (!layout || !Object.keys(layout).length) return;

    const fresh = [];
    for (const [key, w] of Object.entries(layout)) {
      const [c, r] = key.split(',').map(Number);
      let el = null;
      try {
        el = w.id.startsWith('knob:') ? this._knobWidget(c, r, w)
           : w.id.startsWith('key:') ? this._keyWidget(c, r, w)
           : w.id === 'wheel' ? this._wheelWidget(c, r, w)
           : (w.id === 'port' || w.id.startsWith('port:')) ? this._portWidget(c, r, w)
           : w.id.startsWith('piano:') ? this._pianoWidget(c, r, w)
           : w.id.startsWith('flow:')  ? this._flowWidget(c, r, w)
           : (w.id.startsWith('stat:') || w.id === 'updates') ? this._viewWidget(c, r, w)
           : this._buttonWidget(c, r, w);
      } catch (err) {
        console.error(`[Materializer] widget '${w.id}' @ ${key} failed — skipped:`, err?.stack || err);
        continue;
      }
      if (!el) continue;
      el.classList.add('gg-tween', 'gg-hidden');
      root.appendChild(el);
      this._frameAudit(el, c, r, w);
      fresh.push(el);
    }
    // ONE rAF PAIR FOR THE WHOLE PAGE, not one per widget. Ten widgets queued
    // twenty callbacks to do a job that is the same job ten times over; the
    // browser has to run each of them and each dirties style on its own.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      for (const el of fresh) el.classList.remove('gg-hidden');
    }));
    // → gm_tick.md#lastrenderms
    // PUBLISHED, NOT PRINTED. A console line here would be a report inside the
    // thing being reported on — the same fault that cost 35% of JS in the
    // measure windows. It is a number on the object; `gui` reads it, and the
    // hour run can sample it like anything else.
    this.lastRenderMs = ((typeof performance !== 'undefined') ? performance.now() : 0) - t0;
    this.renderCount = (this.renderCount || 0) + 1;
    this.worstRenderMs = Math.max(this.worstRenderMs || 0, this.lastRenderMs);

    if (!Object.values(layout).some(w => w.id === 'wheel')) {
      try { window._WorkWheel?.release?.(); } catch (_) {}
    }
    if (!Object.values(layout).some(w => w.id === 'port' || w.id.startsWith('port:'))) {
      try { PanelPort.release(); } catch (_) {}
    }
    if (typeof window !== 'undefined') {
      window._GG_MEASURE_DEMAND = Object.values(layout).some(w => w.id.startsWith('stat:'));
    }
  },

  _frame(c, r, W, H = W) {
    const { x, y } = GuiEditor._cellPx(c, r);
    const cell = GuiEditor._cell, gap = GuiEditor._gap;
    const wPx = W * cell + (W - 1) * gap;
    const hPx = H * cell + (H - 1) * gap;
    return { x, y, wPx, hPx, cell };
  },

  // THE FRAME AUDIT — a widget that looks right inside the editor and wrong on
  // the page is a disagreement between arithmetic and layout, and neither side
  // can be read off the source: both builders compute the same numbers. So ask
  // the box what size it actually became. One rect read per widget per build —
  // a build happens on a page change, not per frame — and silence unless the
  // DOM disagrees with the frame by more than a rounding pixel.
  //
  // TEMPORARY. Delete this member and its one call site once the cause is
  // named; it is an instrument, not a feature.
  _frameAudit(el, c, r, w) {
    try {
      const { W, H } = GuiEditor._wh(w);
      const { wPx, hPx } = this._frame(c, r, W, H);
      requestAnimationFrame(() => {
        const b = el.getBoundingClientRect();
        const dw = b.width - wPx, dh = b.height - hPx;
        if (Math.abs(dw) < 1.5 && Math.abs(dh) < 1.5) return;
        console.warn(`[Materializer] FRAME AUDIT '${w.id}' @${c},${r} ` +
          `span ${W}x${H} \u00b7 asked ${wPx.toFixed(1)}x${hPx.toFixed(1)} ` +
          `\u00b7 got ${b.width.toFixed(1)}x${b.height.toFixed(1)} ` +
          `\u00b7 off by ${dw.toFixed(1)}x${dh.toFixed(1)} ` +
          `\u00b7 cell ${GuiEditor._cell} gap ${GuiEditor._gap} ` +
          `\u00b7 inline w='${el.style.width}' h='${el.style.height}' ` +
          `box='${getComputedStyle(el).boxSizing}'`);
      });
    } catch (_) {}
  },

  _viewTick() {
    const root = this._root;
    if (!root || !root.children.length) return;
    const now = performance.now();
    const fires = new Map();    // → gm_tick.md#fires
    for (const wrap of root.children) {
      const id = wrap.dataset.mid || '';
      const isView = id.startsWith('stat:') || id === 'updates';
      const isKnob = id.startsWith('knob:');
      if (!isView && !isKnob) continue;
      const rate = +wrap.dataset.viewt || 100;
      let fire = fires.get(rate);
      if (fire === undefined) {
        fire = now >= (this._batchDue[rate] ?? 0);
        if (fire) this._batchDue[rate] = now - (now % rate) + rate;    // → gm_tick.md#viewtick
        fires.set(rate, fire);
      }
      if (!fire) continue;
      try {
        if (id === 'updates') {
          const W = +wrap.dataset.vieww || 1, H = +wrap.dataset.viewh || 1;
          GuiEditor.fillView(wrap, { id }, W, H, GuiEditor._cell);
        } else if (isView) {
          const span = wrap.querySelector('.gg-stat-val');
          if (span) span.textContent = KnobList.readStat(id.slice(5));
        } else if (KnobList.loaded) {
          const kid = id.slice(5);
          const span = wrap.querySelector('.gg-knob-val');
          if (span) {
            const manual = KnobList.isManual(kid);
            span.textContent = KnobList.valueLabel(kid) + (manual ? '' : '\u00b7A');
            span.style.color = manual ? '#ffd77f' : '#7fd8ff';
          }
        }
      } catch (err) {
        if (!this._viewWarned) this._viewWarned = new Set();
        if (!this._viewWarned.has(id)) {
          this._viewWarned.add(id);
          console.error(`[Materializer] refresh of '${id}' failed \u2014 skipped:`, err?.stack || err);
        }
      }
    }
  },
};
