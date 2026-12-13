// → pn_state.md#file
// @role: panel state — sections, scroll, pin, minimize, and the manual-change hook
export const STATE = class {
  toggleSection(key) {
    if (this._collapsedSections.has(key)) {
      this._collapsedSections.delete(key);
    } else {
      this._collapsedSections.add(key);
    }
  }

  scroll(deltaY) {
    this._scrollOffset = Math.max(0, this._scrollOffset + deltaY);
    // → pn_state.md#scroll
  }

  pin() {
    this.pinned = true;
    this._chromeDirty = true;    // → pn_state.md#pin
    if (window._TuningLayer) {
      window._TuningLayer.add(this);
    } else {
      window._tuningPinQueue = window._tuningPinQueue || [];
      window._tuningPinQueue.push(this);
    }
  }

  unpin() {
    this.pinned = false;
    this._chromeDirty = true;
    if (window._TuningLayer) window._TuningLayer.remove(this);
  }

  togglePin() {
    this.pinned ? this.unpin() : this.pin();
  }

  // → pn_state.md#state
  _onManualChange() {
    if (!this.pinned) this.pin();
    this.shrunk = true;
    this._chromeDirty = true;
  }

  toggleMinOrientation() {
    this._minVertical = !this._minVertical;
    // → pn_state.md#toggleminorientation
    this._userMinW = null;
    this._userMinH = null;
    this._chromeDirty = true;
  }

  toggleMinimize() {
    this.minimized = !this.minimized;
    this._chromeDirty = true;
  }
}.prototype;
