// → am_resolve.md#file
// @role: _resolve — 83 lines turning a screen point into the target under the finger. The hot one

import { MAP_SCALE, _items, _idLookup, _aim } from './am_state.js';
import { _map, _mapW, _mapH, _dirty } from './am_map.js';
export const RESOLVE = {
  // → am_resolve.md#resolve

  _resolve(x, y, radius, eventType) {
    // → am_resolve.md#resolve
    if (_dirty) this.rebuild();
    if (!_map) return [];

    const hits = new Map();  // → am_resolve.md#hits
    const r    = radius;
    const step = Math.max(1, MAP_SCALE);

    for (let dy = -r; dy <= r; dy += step) {
      for (let dx = -r; dx <= r; dx += step) {
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > r) continue;

        const sx   = Math.floor((x + dx) / MAP_SCALE);
        const sy   = Math.floor((y + dy) / MAP_SCALE);
        if (sx < 0 || sy < 0 || sx >= _mapW || sy >= _mapH) continue;

        const nid  = _map[sy * _mapW + sx];
        if (nid === 0) continue;

        const id   = _idLookup.get(nid);
        if (!id) continue;

        const weight = 1 - (dist / r);
        if (!hits.has(id) || hits.get(id) < weight) {
          hits.set(id, weight);
        }
      }
    }

    if (hits.size === 0) return [];

    const ranked = [...hits.keys()]
      .map(id => ({ id, item: _items.get(id), weight: hits.get(id) }))
      .filter(h => h.item && h.item.enabled)
      .sort((a, b) => {
        if (a.item.depth !== b.item.depth) return a.item.depth - b.item.depth;
        return b.weight - a.weight;
      });

    const fired = [];
    for (const { id, item } of ranked) {
      const listener = item.on?.[eventType];
      if (listener) {
        try { listener({ id, item, eventType, aim: _aim }); }
        catch (e) { console.error(`[Aims] listener error on ${id}:`, e); }
      }

      if (item.element && eventType === 'tap') {
        const r = item.element.getBoundingClientRect();
        item.element.dispatchEvent(new MouseEvent('click', {
          bubbles: true, cancelable: true,
          clientX: r.left + r.width / 2,
          clientY: r.top  + r.height / 2
        }));
      }

      fired.push(id);
      if (!item.passthrough) break;
    }

    return fired;
  },
};
