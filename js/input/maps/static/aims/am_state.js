// → am_state.md#file
// @role: the constants, the item registry, the numeric-id index, the live aim, and the two paint helpers. Everything module-scope that rebuild() does not write

import { LONG_PRESS_MS } from '../../../../buttons/bu_button-registry.js';
import { _map, _mapW, _mapH } from './am_map.js';
import { Aims } from '../ma_aims.js';
// → am_state.md#max-depth
const MAX_DEPTH    = 8;
const MAP_SCALE    = 2;     // → am_state.md#map-scale
const AIM_RADIUS   = 7;    // → am_state.md#aim-radius
const AIM_OFFSET_X = -20;     // → am_state.md#aim-offset-x
const AIM_OFFSET_Y = -50;    // → am_state.md#aim-offset-y
const TAP_MS       = 180;

const HOLD_MS      = LONG_PRESS_MS;    // → am_state.md#hold-ms

// → am_state.md#items

const _items   = new Map();
const _layers  = new Map();

let _idCounter  = 1;      // → am_state.md#idcounter
const _idIndex  = new Map();   // → am_state.md#idindex
const _idLookup = new Map();   // → am_state.md#idlookup

// → am_state.md#aim
const _aim = {
  x: (typeof window !== 'undefined' ? window.innerWidth  / 2 : 0),
  y: (typeof window !== 'undefined' ? window.innerHeight / 2 : 0),
  offsetX: AIM_OFFSET_X,
  offsetY: AIM_OFFSET_Y,
  radius:  AIM_RADIUS,
  _downAt: 0,
  _downItem: null,
  _holdTimer: null,
  _active: false,

  get ex() { return this.x + this.offsetX; },
  get ey() { return this.y + this.offsetY; },

  moveTo(x, y) { this.x = x; this.y = y; },

  fire(eventType) {
    return Aims._resolve(this.ex, this.ey, this.radius, eventType);
  },

  down(x, y) {
    this.moveTo(x, y);
    this._downAt   = performance.now();
    this._active   = true;
    this._downItem = this.fire('pointerdown');
    clearTimeout(this._holdTimer);
    this._holdTimer = setTimeout(() => {
      if (this._active) this.fire('hold');
    }, HOLD_MS);
    return this._downItem;
  },

  up(x, y) {
    this.moveTo(x, y);
    clearTimeout(this._holdTimer);
    const dur = performance.now() - this._downAt;
    const hits = dur < TAP_MS ? this.fire('tap') : this.fire('pointerup');
    this._active   = false;
    this._downItem = null;
    return hits;
  },

  move(x, y) {
    this.moveTo(x, y);
    return this._active ? this.fire('pointermove') : [];
  }
};

// → am_state.md#getorcreatenumericid
function _getOrCreateNumericId(id) {
  if (_idIndex.has(id)) return _idIndex.get(id);
  const n = _idCounter++;
  _idIndex.set(id, n);
  _idLookup.set(n, id);
  return n;
}

function _ensureLayer(depth) {
  if (!_layers.has(depth)) _layers.set(depth, new Set());
  return _layers.get(depth);
}

function _paintItem(item) {
  if (!_map) return;
  const nid = _getOrCreateNumericId(item.id);
  const { x, y, w, h } = item.bounds;
  const x0 = Math.max(0, Math.floor(x / MAP_SCALE));
  const y0 = Math.max(0, Math.floor(y / MAP_SCALE));
  const x1 = Math.min(_mapW - 1, Math.ceil((x + w) / MAP_SCALE));
  const y1 = Math.min(_mapH - 1, Math.ceil((y + h) / MAP_SCALE));
  // → am_state.md#paintitem
  for (let py = y0; py <= y1; py++) {
    for (let px = x0; px <= x1; px++) {
      const idx    = py * _mapW + px;
      const existing = _map[idx];
      if (existing === 0) {
        _map[idx] = nid;
      } else {
        const existId   = _idLookup.get(existing);
        const existItem = _items.get(existId);
        if (existItem && item.depth < existItem.depth) {
          _map[idx] = nid;
        }
      }
    }
  }
}

export {
  MAX_DEPTH, MAP_SCALE, AIM_RADIUS, AIM_OFFSET_X, AIM_OFFSET_Y, TAP_MS, HOLD_MS,
  _items, _layers, _idCounter, _idIndex, _idLookup, _aim,
  _getOrCreateNumericId, _ensureLayer, _paintItem,
};
