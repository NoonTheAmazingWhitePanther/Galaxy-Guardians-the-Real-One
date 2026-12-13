// → am_pointer.md#file
// @role: bindPointer — the one door the real pointer events come through

import { _aim } from './am_state.js';
export const POINTER = {
  // → am_pointer.md#pointer

  bindPointer(el) {
    el.addEventListener('pointerdown', e => {
      _aim.down(e.clientX, e.clientY);
    }, { passive: true });

    el.addEventListener('pointermove', e => {
      if (_aim._active) _aim.move(e.clientX, e.clientY);
    }, { passive: true });

    el.addEventListener('pointerup', e => {
      _aim.up(e.clientX, e.clientY);
    }, { passive: true });

    el.addEventListener('pointercancel', () => {
      clearTimeout(_aim._holdTimer);
      _aim._active = false;
    }, { passive: true });
  },
};
