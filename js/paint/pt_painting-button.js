// → pt_painting-button.md#file
// @role: wires the PAINTING button's VISUAL SYNC only. It used to add its own click listener on top of main.js's pointerdown and fired twice per tap for a net no-op; the toggle now lives in exactly one place

import { PaintingState } from './pt_painting-state.js';

export const PaintingButton = {
  btn: null,

  init: () => {
    PaintingButton.btn = document.getElementById('painting-btn');
    if (!PaintingButton.btn) return;

    // → pt_painting-button.md#init
    PaintingButton.update();
  },

  // → pt_painting-button.md#paintingbutton
  update: () => {
    if (!PaintingButton.btn) return;

    if (PaintingState.enabled) {
      PaintingButton.btn.classList.add('active');
      PaintingButton.btn.setAttribute('title', 'Painting: ON (click to disable)');
    } else {
      PaintingButton.btn.classList.remove('active');
      PaintingButton.btn.setAttribute('title', 'Painting: OFF (click to enable)');
    }
  }
};
