// → km_pin.md#file
// @role: THE PIN REGISTRY — which knobs stay on screen after the master page closes. Owns order, not layout

/* → km_pin.md#why
 * A pin outlives the page that made it. That is its whole purpose and it is
 * also the only hard problem in this file: a pinned set is PERSISTED, and a
 * persisted set is keyed by knob name.
 *
 * ru_11 — AN ADDRESS IS NOT A LABEL. Every key in this set is an address into
 * gv_knobs.js. Rename `noiseMaskN` and the pin for it does not error, does not
 * warn, and does not appear — it silently becomes a pin for a knob that no
 * longer exists, and the tuning layer comes back one tile short with every
 * gate green. So loading DROPS unknown keys and COUNTS them, and the count is
 * readable, because a pin that vanished must be able to say it vanished.
 *
 * ═══ ORDER IS PIN ORDER, NOT SCREEN ORDER ═════════════════════════════════
 *
 * The layer stacks from bottom-left upward in the order things were pinned.
 * Not alphabetical, not by panel, not by where the row happened to sit when
 * it was tapped — those all reorder themselves when something unrelated
 * changes, and a tuning tile that moves between glances is a tile you have to
 * find again every time. First pinned is bottom. It stays bottom.
 */

const KEY = 'syanin.knobMaster.pins.v1';

let _pins = [];
let _dropped = 0;
const listeners = new Set();
const emit = () => { for (const fn of listeners) { try { fn(); } catch (_) {} } };

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(_pins)); } catch (_) {}
}

export const KnobPins = {
  /** `known` is a membership test — pass KnobCatalog.get, so this file needs
   *  no opinion about what a valid knob is. */
  load(known) {
    _dropped = 0;
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (_) { raw = []; }
    if (!Array.isArray(raw)) raw = [];
    const out = [];
    for (const k of raw) {
      if (typeof k !== 'string') continue;
      if (known && !known(k)) { _dropped++; continue; }
      if (!out.includes(k)) out.push(k);
    }
    _pins = out;
    if (_dropped) save();                        // do not re-drop the same keys next boot
    emit();
    return _pins;
  },

  /** Pins that were persisted and no longer resolve. A finding, not a state. */
  get dropped() { return _dropped; },

  has(key) { return _pins.includes(key); },
  list()   { return _pins.slice(); },
  get count() { return _pins.length; },

  /** Returns the new state. New pins go to the END, which is the TOP. */
  toggle(key) {
    const i = _pins.indexOf(key);
    if (i >= 0) { _pins.splice(i, 1); save(); emit(); return false; }
    _pins.push(key); save(); emit(); return true;
  },

  /** Pin everything currently selected, in selection order, skipping dupes. */
  pinAll(keys) {
    let n = 0;
    for (const k of keys) if (!_pins.includes(k)) { _pins.push(k); n++; }
    if (n) { save(); emit(); }
    return n;
  },

  clear() { _pins = []; save(); emit(); },

  /* → km_pin.md#move
   * Reordering is explicit and rare. It exists so a person can put the knob
   * they are actually turning at the bottom, where a thumb reaches without
   * crossing the screen. */
  move(key, delta) {
    const i = _pins.indexOf(key);
    if (i < 0) return false;
    const j = Math.max(0, Math.min(_pins.length - 1, i + delta));
    if (i === j) return false;
    _pins.splice(i, 1);
    _pins.splice(j, 0, key);
    save(); emit(); return true;
  },

  onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
};

export default KnobPins;
