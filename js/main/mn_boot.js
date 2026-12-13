// → mn_boot.md#file
// @role: one-shot startup and the reset path. Bodies unchanged from main.js; the frame state they touch now lives in mn_state.js as F
import { CameraModule } from '../camera/ca_camera.js';
import { CONFIG } from '../config/cf_config-index.js';
import { FutureCache } from '../core/co_future-cache.js';
import { ManualOverrides, PhysicsGov } from '../core/co_governor.js';
import { PrefsStore } from '../core/co_prefs-store.js';
import { QueOps } from '../core/co_que-ops.js';
import { StateCache } from '../core/co_state-cache.js';
import { state } from '../core/co_state.js';
import { TweenGovernor } from '../core/governors/go_tween-governor.js';
import { AiConsole } from '../debug/de_ai-console.js';
import { AutoTuner } from '../debug/de_auto-tuner.js';
import { Benchmark } from '../debug/de_benchmark.js';
import { CheckList } from '../debug/de_check-list.js';
import { ConsoleView } from '../debug/de_console-view.js';
import { OpsLedger } from '../debug/de_ops-ledger.js';
import { PhysicsCounter } from '../debug/de_physics-counter.js';
import { DebugRouter } from '../debug/de_router.js';
import { SliderAtlas } from '../debug/de_slider-atlas.js';
import { StatsLab } from '../debug/de_stats-lab.js';
import { Stats } from '../debug/de_stats.js';
import { VsyncProbe } from '../debug/de_vsync-probe.js';
import { WorkWheel } from '../debug/de_work-wheel.js';
import { NoonTitan } from '../entities/en_noon-titan.js';
import { BurnMap } from '../heat/maps/dynamic/ma_burn-map.js';
import { InAims, InputModule, InputState } from '../input/in_input.js';
import { SelectionTool } from '../input/in_selection-tool.js';
import { PaintingButton } from '../paint/pt_painting-button.js';
import { PaintingState } from '../paint/pt_painting-state.js';
import { GravityField } from '../physics/maps/dynamic/ma_gravity-field.js';
import { Nova } from '../rendering/effects/ef_nova.js';
import { Accumulator } from '../rendering/re_accumulator.js';
import { DotAtlasRenderer } from '../rendering/re_dot-atlas-renderer.js';
import { EffectsModule } from '../rendering/re_effects.js';
import { SunBake } from '../rendering/re_sun-bake.js';
import { GuiMaterializer } from '../ui/maps/ma_gui-materializer.js';
import { GuiEditor } from '../ui/maps/ma_html-gui-editor.js';
import { GuiModeMap } from '../ui/maps/ma_html-gui-mode.js';
import { ConfigMenuModule } from '../ui/ui_config-menu.js';
import { SelectionFocus } from '../ui/ui_selection-focus.js';
import { UpdateFeed } from '../ui/ui_update-feed.js';
import { WarmupFlow } from '../ui/ui_warmup-flow.js';
import { ZoomEnhancer } from '../ui/ui_zoom-enhancer.js';
import { F } from './mn_state.js';
import { canvas, ctx, cursorEl, gravSlider, gravVal, pcountEl, slider, uiEl } from './mn_dom.js';
import { resize } from './mn_viewport.js';

// → mn_boot.md#init

import { bootWorld } from './boot/bt_world.js';
import { bootButtons } from './boot/bt_buttons.js';
import { bootFinish } from './boot/bt_finish.js';
import { BootVeil } from './mn_veil.js';

// → mn_boot.md#bootsteps
// THE BOOT IS A DECLARED LIST, so its length is known before it starts and the
// veil's denominator never moves. Each phase reports its own sub-steps through
// BootVeil.step() at seams that already existed; the count here is the number
// of those calls, and it is a CONSTANT that must be kept true by hand.
//
// A WRONG COUNT IS VISIBLE, WHICH IS THE POINT. Too high and the bar rests
// short of 100 until done() snaps it; too low and step() saturates and the
// last few phases move nothing. Either way it shows, which is the cheapest
// available guard on a hand-kept number.
const WORLD_STEPS = 7;
const BUTTON_STEPS = 5;
const FINISH_STEPS = 4;

export async function init() {
  BootVeil.declare(WORLD_STEPS + BUTTON_STEPS + FINISH_STEPS);
  await bootWorld();
  await bootButtons();
  await bootFinish();
  BootVeil.done();
}
export { resetGame } from './boot/bt_reset.js';
