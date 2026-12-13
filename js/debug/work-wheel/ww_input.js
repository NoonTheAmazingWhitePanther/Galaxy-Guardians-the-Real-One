// → ww_input.md#file
// @role: taps on the wheel and on its host. A part of WorkWheel, assembled by the barrel
import { LONG_PRESS_MS } from '../../buttons/bu_button-registry.js';

export const input = {
  onDown(px, py) {
    if (!this.on || !this._ready) return false;

    // → ww_input.md#ondown
    if (this._popOpen && this._in(this._gearBox, px, py)) {
      this._gearDown = true;
      this._gearAt   = performance.now();
      this._gearHold = setTimeout(() => { this._gearHold = null; this.adopt(); }, LONG_PRESS_MS);
      return true;
    }

    if (this._in(this._bounds, px, py)) {
      if (this._popOpen) {
        this._popOpen = false;
        if (this.offer) this._snoozed = this.offer;
        this.offer = 0;
      } else if (this.offer) {
        this._popOpen = true;
      } else {
        this.sync();
      }
      return true;
    }

    if (this._popOpen) this._popOpen = false;
    return false;
  },

  onUp() {
    if (this._gearHold) { clearTimeout(this._gearHold); this._gearHold = null; }
    const was = this._gearDown;
    this._gearDown = false;
    return was;
  },

  // → ww_input.md#input

  hostTap() {
    if (this._popOpen) {
      this._popOpen = false;
      if (this.offer) this._snoozed = this.offer;
      this.offer = 0;
      this._syncCard();
    } else if (this.offer) {
      this._popOpen = true;
      this._syncCard();
    } else {
      this.sync();
    }
  },

};
