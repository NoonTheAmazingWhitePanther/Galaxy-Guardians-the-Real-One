// → ge_knobtick.md#file
// @role: the knob batch ticker. A part of GuiEditor, assembled by the barrel
import { KnobList } from '../ma_knob-list.js';
import { VIEW_MS_MIN } from './ge_util.js';
// → ge_knobtick.md#knobtick
import { GuiEditor } from '../ma_html-gui-editor.js';

export const knobtick = {
  _knobTimer: null,

  _batchDue: {},

  _startKnobTick() {
    if (this._knobTimer) return;
    this._batchDue = {};
    this._knobTimer = setInterval(() => {
      if (!this._root) return;
      const now = performance.now();
      const layout = this._pageLayout();
      const fires = new Map();    // → ge_knobtick.md#fires
      for (const [key, w] of Object.entries(layout)) {
        const isView = w.id.startsWith('stat:') || w.id === 'updates';
        const isKnob = w.id.startsWith('knob:');
        if (!isView && !isKnob) continue;
        const rate = this.rateOf(w);
        let fire = fires.get(rate);
        if (fire === undefined) {
          fire = now >= (this._batchDue[rate] ?? 0);
          if (fire) this._batchDue[rate] = now - (now % rate) + rate;    // → ge_knobtick.md#startknobtick
          fires.set(rate, fire);
        }
        if (!fire) continue;
        const el = this._cellsHost?.querySelector(`[data-key="${key}"]`);
        if (!el) continue;
        try {
          if (isKnob) {
            const kid = w.id.slice(5);
            const span = el.querySelector('.gg-knob-val');
            if (span) {
              const manual = KnobList.isManual(kid);
              span.textContent = KnobList.valueLabel(kid) + (manual ? '' : '\u00b7A');
              span.style.color = manual ? '#ffd77f' : '#7fd8ff';
            }
          } else if (w.id === 'updates') {
            const { W, H } = this._wh(w);
            GuiEditor.fillView(el, w, W, H, this._cell);
          } else {
            const span = el.querySelector('.gg-stat-val');
            if (span) span.textContent = KnobList.readStat(w.id.slice(5));
          }
        } catch (err) {
          if (!this._tickWarned) { this._tickWarned = true; console.error(`[GuiEditor] refresh of '${w.id}' failed:`, err?.stack || err); }
        }
      }
    }, VIEW_MS_MIN);
  },

  _stopKnobTick() {
    if (this._knobTimer) { clearInterval(this._knobTimer); this._knobTimer = null; }
  },

  _knobTap(kid, zone) {
    const g = KnobList.governor(kid);
    if (!g) return;
    if (zone === '+') g.multiply();
    else if (zone === '-') g.divide();
    else KnobList.toggleAuto(kid);    // → ge_knobtick.md#knobtap
  },
};
