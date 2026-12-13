// → am_map.md#file
// @role: the collision map and THE DIRTY FLAG — rebuild plus every member that marks the map stale. Grouped by who WRITES, not by what it reads like

import { MAP_SCALE, _items, _layers, _paintItem } from './am_state.js';
// → am_map.md#map
let   _map     = null;
let   _mapW    = 0;
let   _mapH    = 0;
let   _dirty   = false;   // → am_map.md#dirty

let _screenW = window.innerWidth;
let _screenH = window.innerHeight;

export const MAP = {
  // → am_map.md#map
  updateBounds(id, bounds) {
    const item = _items.get(id);
    if (!item) return;
    item.bounds = { ...bounds };
    _dirty = true;  // → am_map.md#updatebounds
  },

  unregister(id) {
    const item = _items.get(id);
    if (!item) return;
    _layers.get(item.depth)?.delete(id);
    _items.delete(id);
    _dirty = true;
  },

  rebuild(w, h) {
    _screenW = w ?? _screenW;
    _screenH = h ?? _screenH;
    _mapW    = Math.ceil(_screenW / MAP_SCALE);
    _mapH    = Math.ceil(_screenH / MAP_SCALE);
    _map     = new Uint16Array(_mapW * _mapH);  // → am_map.md#rebuild
    _dirty   = false;

    const sorted = [..._items.values()].sort((a, b) => b.depth - a.depth);
    for (const item of sorted) {
      if (item.enabled) _paintItem(item);
    }

    console.log(`[Aims] Map rebuilt: ${_mapW}×${_mapH} (${(_map.length * 2 / 1024).toFixed(1)}KB) | ${_items.size} items`);
  },

  flushIfDirty() {
    if (_dirty) this.rebuild();
  },

  setActiveLayers(depths) {
    this._activeLayers = depths ? new Set(depths) : null;
    _dirty = true;
  },
};

export { _map, _mapW, _mapH, _dirty, _screenW, _screenH };
