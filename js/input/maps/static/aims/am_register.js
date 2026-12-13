// → am_register.md#file
// @role: register, registerElement and setEnabled — putting a target on the map and turning it on or off

import { MAP_SCALE, _aim, _items, _ensureLayer, _paintItem } from './am_state.js';
export const REGISTER = {
  // → am_register.md#register
  mapScale: MAP_SCALE,
  aim: _aim,

  register(cfg) {
    if (!cfg.id || !cfg.bounds) {
      console.warn('[Aims] register() requires id and bounds');
      return;
    }
    const item = {
      id:          cfg.id,
      depth:       cfg.depth ?? 2,
      bounds:      { ...cfg.bounds },
      on:          cfg.on        ?? {},
      color:       cfg.color     ?? null,
      element:     cfg.element   ?? null,
      passthrough: cfg.passthrough ?? false,
      meta:        cfg.meta      ?? {},
      enabled:     true
    };
    _items.set(item.id, item);
    _ensureLayer(item.depth).add(item.id);
    _paintItem(item);
    return item.id;
  },

  registerElement(el, cfg = {}) {
    if (!el) return;
    const r  = el.getBoundingClientRect();
    // → am_register.md#registerelement
    if (r.width === 0 && r.height === 0) {
      console.warn(`[Aims] skipping zero-rect element: ${cfg.id ?? el.id ?? el.tagName}`);
      return;
    }
    const id = cfg.id ?? (el.id || el.tagName + '_' + Math.random().toString(36).slice(2, 6));
    return this.register({
      id,
      depth:   cfg.depth ?? 2,
      bounds:  { x: r.left, y: r.top, w: r.width, h: r.height },
      element: el,
      color:   cfg.color,
      passthrough: cfg.passthrough ?? false,
      on: cfg.on ?? {
        tap: () => {
          // → am_register.md#tap
          el.dispatchEvent(new MouseEvent('click', {
            bubbles: true, cancelable: true,
            clientX: r.left + r.width / 2,
            clientY: r.top  + r.height / 2
          }));
        }
      },
      meta: { el }
    });
  },

  setEnabled(id, enabled) {
    const item = _items.get(id);
    if (item) item.enabled = enabled;
  },
};
