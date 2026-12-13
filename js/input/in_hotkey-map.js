// → in_hotkey-map.md#file
// @role: keys bound to droplist actions — one implementation reached from two surfaces. It replaced a never-imported file that was a SECOND implementation of behaviour that already had live owners elsewhere
import { InDroplist } from './in_droplist.js';

const LS_KEY = 'gg.hotkeys.v1';

// → in_hotkey-map.md#defaults
const DEFAULTS = {
  '`': 'debug',
  'b': 'benchmark',
  'i': 'aims',
  'p': 'painting',
  'v': 'selection',
  'n': 'info',
  'k': 'fps-piano',
  'l': 'loaded',
  'y': 'battery',
  'h': 'wheel',
  'j': 'gui-layout',
};

export const HotkeyMap = {
  map: {},           // → in_hotkey-map.md#hotkeymap

  load() {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(LS_KEY) || 'null'); } catch (_) {}
    this.map = (saved && typeof saved === 'object') ? saved : { ...DEFAULTS };
    return this.map;
  },

  save() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(this.map)); } catch (_) {}
  },

  reset() { this.map = { ...DEFAULTS }; this.save(); return this.map; },

  list() {
    return Object.entries(this.map).map(([key, id]) => ({
      key, id, entry: InDroplist.get?.(id) || null,
    }));
  },

  idFor(key) { return this.map[key] || null; },
  keyFor(id) { return Object.keys(this.map).find((k) => this.map[k] === id) || null; },

  bind(key, id) {
    if (!key || !id) return { ok: false, replaced: null, movedFrom: null };
    const replaced = this.map[key] && this.map[key] !== id ? this.map[key] : null;
    // → in_hotkey-map.md#bind
    const movedFrom = this.keyFor(id);
    if (movedFrom && movedFrom !== key) delete this.map[movedFrom];
    this.map[key] = id;
    this.save();
    return { ok: true, replaced, movedFrom: movedFrom !== key ? movedFrom : null };
  },

  unbind(key) {
    if (!(key in this.map)) return false;
    delete this.map[key];
    this.save();
    return true;
  },

  dispatch(key) {
    const id = this.map[key];
    if (!id) return false;
    try {
      const ok = InDroplist.dispatch?.(id, 'prime', { strength: 1 });
      if (ok === false) return false;       // → in_hotkey-map.md#dispatch
      return true;
    } catch (err) {
      try { window._KeyHealth?.noteThrow?.(key, err); }
      catch (_) { console.error(`[HotkeyMap] '${key}' -> ${id} threw:`, err); }
      return true;
    }
  },
};

HotkeyMap.load();

if (typeof window !== 'undefined') window._HotkeyMap = HotkeyMap;

export default HotkeyMap;
