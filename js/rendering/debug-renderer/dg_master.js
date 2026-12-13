// → dg_master.md#file
// @role: renderMasterSlider — one member, one delegation

import { MasterSliderRenderer } from '../../debug/de_master-slider-renderer.js';
export const MASTER = {
  renderMasterSlider(ctx, panels) {
    MasterSliderRenderer.render(ctx, panels);
  }
};
