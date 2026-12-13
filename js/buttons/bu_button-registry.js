// → bu_button-registry.md#file
// @role: BUTTON REGISTRY — pure data plus gesture recognition, no input binding; that lives in in_buttons.js. Exports LONG_PRESS_MS, THE one engine-wide threshold, so no surface can invent its own

export const LONG_PRESS_MS = 400;

export const ButtonRegistry = {
  _buttons: {},
  _holds: {},   // → bu_button-registry.md#buttonregistry

  register(id, { onTap, onLongPress, hotkey, probe }) {
    if (!onTap || !onLongPress) {
      console.warn(`[ButtonRegistry] ${id}: both onTap and onLongPress required`);
      return false;
    }
    this._buttons[id] = { id, onTap, onLongPress, hotkey, probe };
    return true;
  },

  healthy(id) {
    const b = this._buttons[id];
    if (!b || typeof b.probe !== 'function') return null;
    try { return !!b.probe(); } catch (_) { return false; }
  },

  startHold(id) {
    const btn = this._buttons[id];
    if (!btn) return;

    if (this._holds[id]) clearTimeout(this._holds[id].timer);

    this._holds[id] = {
      startTime: performance.now(),
      timer: setTimeout(() => {
        btn.onLongPress?.();
        if (this._holds[id]) this._holds[id].longFired = true;
      }, LONG_PRESS_MS),
      longFired: false
    };
  },

  endHold(id) {
    const hold = this._holds[id];
    if (!hold) return;

    clearTimeout(hold.timer);
    const btn = this._buttons[id];

    // → bu_button-registry.md#endhold
    if (!hold.longFired) {
      btn?.onTap?.();
    }

    delete this._holds[id];
  },

  cancelHold(id) {
    const hold = this._holds[id];
    if (!hold) return;
    clearTimeout(hold.timer);
    delete this._holds[id];
  },

  dispatchHotkey(key) {
    for (const id in this._buttons) {
      const btn = this._buttons[id];
      if (btn.hotkey === key) {
        // → bu_button-registry.md#dispatchhotkey
        try { btn.onTap?.(); }
        catch (err) {
          try { window._KeyHealth?.noteThrow?.(key, err); }
          catch (_) { console.error(`[ButtonRegistry] ${btn.id} onTap threw:`, err); }
        }
        return true;
      }
    }
    return false;
  },

  get(id) { return this._buttons[id]; },
  list() { return Object.values(this._buttons); },
  isHeld(id) { return id in this._holds; },
  allHeld() { return Object.keys(this._holds); },
};

if (typeof window !== 'undefined') window._ButtonRegistry = ButtonRegistry;

export default ButtonRegistry;
