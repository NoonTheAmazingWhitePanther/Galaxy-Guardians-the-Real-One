// → gm_paint.md#file
// @role: keeping widget states and paint in step. A part of GuiMaterializer, assembled by the barrel
import { WorkWheel } from '../../../debug/de_work-wheel.js';
import { InDroplist, syncDebugDial } from '../../../input/in_droplist.js';
import { KnobList } from '../ma_knob-list.js';

export const paint = {
  _syncStates() {
    if (!this._root) return;
    try { this._syncStatesInner(); } catch (err) {
      if (!this._syncWarned) { this._syncWarned = true; console.error('[Materializer] state sync failed:', err?.stack || err); }
    }
  },
  // → gm_paint.md#paint

  _batchDue: {},

  _syncStatesInner() {
    // → gm_paint.md#syncstatesinner
    syncDebugDial();
    try { WorkWheel._syncCard?.(); } catch (_) {}
    for (const wrap of this._root.children) {
      const id = wrap.dataset.mid || '';
      if (id.startsWith('stat:') || id === 'updates') continue;
      if (id.startsWith('knob:')) {
        const kid = id.slice(5);
        const span = wrap.querySelector('.gg-knob-val');
        if (span && KnobList.loaded) {
          const manual = KnobList.isManual(kid);
          span.textContent = KnobList.valueLabel(kid) + (manual ? '' : '\u00b7A');
          span.style.color = manual ? '#ffd77f' : '#7fd8ff';
        }
        continue;
      }
      const entry = InDroplist.get(id);
      if (entry) this._paintButton(wrap, entry);
    }
  },

  _paintButton(wrap, entry) {
    const pads = wrap.children;
    // → gm_paint.md#paintbutton
    if (entry.kind === 'modes' && pads.length === 1) {
      const dialed = InDroplist.dialedMode?.(entry.id);    // → gm_paint.md#dialed
      if (dialed) pads[0].textContent = dialed.glyph;
    }
    if (typeof entry.face === 'function' && pads.length) {
      try { const f = entry.face(); if (f) pads[0].textContent = f; } catch (_) {}
    }
    for (const pad of pads) {
      const modeId = pad.dataset.modeId;
      let on, dialedOnly = false;
      if (modeId) {
        const m = entry.modes?.find(x => x.id === modeId);
        on = !!m?.state?.();
        dialedOnly = !on && !!(m?.dialed || m?.state)?.();
      } else on = (entry.kind === 'toggle' || entry.kind === 'modes') && !!entry.state?.();
      pad.style.color = on ? '#7fd8ff' : dialedOnly ? 'rgba(127,216,255,0.55)' : 'rgba(255,255,255,0.75)';
      pad.style.background = on ? 'rgba(127,216,255,0.10)' : '';
      if (modeId) pad.style.borderColor = on ? 'rgba(127,216,255,0.55)' : dialedOnly ? 'rgba(127,216,255,0.3)' : 'rgba(127,216,255,0.12)';
    }
  },
};
