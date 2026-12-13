// → in_buttons.md#file
// @role: the HTML button leg of the priority chain — pointerdown and pointerup into ButtonRegistry's tap/long-press detection. Returns true only when a button was actually hit

import { ButtonRegistry } from '../buttons/bu_button-registry.js';

export const InButtons = {
  _lastButtonId: null,

  // → in_buttons.md#inbuttons
  handleDown(e) {
    // → in_buttons.md#handledown
    const el = e.target?.closest('[role="button"], [id*="btn"]');
    if (!el || !el.id) return false;

    const id = el.id;
    if (!ButtonRegistry.get(id)) return false;

    e.preventDefault();
    e.stopPropagation();

    ButtonRegistry.startHold(id);
    this._lastButtonId = id;

    el.classList.add('btn-pressed');

    return true;
  },

  handleUp(e) {
    if (!this._lastButtonId) return false;

    const id = this._lastButtonId;
    const el = document.getElementById(id);

    // → in_buttons.md#handleup
    ButtonRegistry.endHold(id);

    if (el) el.classList.remove('btn-pressed');

    this._lastButtonId = null;
    return true;
  },

  handleCancel(id) {
    if (!id) return;
    ButtonRegistry.cancelHold(id);
    const el = document.getElementById(id);
    if (el) el.classList.remove('btn-pressed');
    this._lastButtonId = null;
  }
};

export default InButtons;
