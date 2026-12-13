// → main.md#file
// @role: THE BARREL for js/main/. The 27 frame steps moved to mn_frame-steps.js and mainLoop to mn_loop.js, where it is STILL 417 lines — the floor a MOVE can reach, because halving a function is a rewrite and a rewrite forfeits byte-identity

import { CameraModule } from './camera/ca_camera.js';
import { CONFIG } from './config/cf_config-index.js';
import { StateCache } from './core/co_state-cache.js';
import { state } from './core/co_state.js';
import { InputModule } from './input/in_input.js';
import { init as bootInit, resetGame } from './main/mn_boot.js';
import { tickBodies, tickLoose } from './physics/ph_tick.js';
import { DrawAll } from './rendering/re_renderer.js';
import { OverlaysModule } from './ui/ui_overlays.js';
import { mainLoop } from './main/mn_loop.js';

// → main.md#init
import { TetrisFan } from './debug/de_tetris-fan.js';
import { CanvasSatellites } from './ui/ui_canvas-satellites.js';

window._TetrisFan = TetrisFan;
window._CanvasSatellites = CanvasSatellites;

export async function init() {
  await bootInit();
  requestAnimationFrame(mainLoop);
}

export { resetGame };

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

if (typeof window !== 'undefined') {
  window.__GG = {
    state,
    config: CONFIG,
    cache: StateCache,
    resetGame,
    modules: {
      Camera: CameraModule,
      Input: InputModule,
      Physics: { tickBodies, tickLoose },
      Rendering: { DrawAll },
      Overlays: OverlaysModule
    }
  };
}
