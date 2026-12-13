// → bt_finish.md#file
// @role: PHASE THREE — the AI console door, the spawn door, and everything that must happen after the buttons exist

import { ManualOverrides } from '../../core/co_governor.js';
import { BootVeil } from '../mn_veil.js';
import { state } from '../../core/co_state.js';
import { TweenGovernor } from '../../core/governors/go_tween-governor.js';
import { AiConsole } from '../../debug/de_ai-console.js';
import { Benchmark } from '../../debug/de_benchmark.js';
import { VsyncProbe } from '../../debug/de_vsync-probe.js';
import { NoonTitan } from '../../entities/en_noon-titan.js';
import { BurnMap } from '../../heat/maps/dynamic/ma_burn-map.js';
import { InputState } from '../../input/in_input.js';
import { SelectionTool } from '../../input/in_selection-tool.js';
import { PaintingState } from '../../paint/pt_painting-state.js';
import { GravityField } from '../../physics/maps/dynamic/ma_gravity-field.js';
import { DotAtlasRenderer } from '../../rendering/re_dot-atlas-renderer.js';
import { EffectsModule } from '../../rendering/re_effects.js';
import { SunBake } from '../../rendering/re_sun-bake.js';
import { GuiMaterializer } from '../../ui/maps/ma_gui-materializer.js';
import { GuiEditor } from '../../ui/maps/ma_html-gui-editor.js';
import { GuiModeMap } from '../../ui/maps/ma_html-gui-mode.js';
import { SelectionFocus } from '../../ui/ui_selection-focus.js';
import { UpdateFeed } from '../../ui/ui_update-feed.js';
import { ZoomEnhancer } from '../../ui/ui_zoom-enhancer.js';
import { F } from '../mn_state.js';
import { Profile } from '../../debug/profile/pr_store.js';
import { SessionClock } from '../../ui/ui_session-clock.js';
import { WebViewWarn } from '../../ui/ui_webview-warn.js';
import { VERSION } from '../../core/co_version.js';
export async function bootFinish() {
  // → bt_finish.md#bootfinish
  try { ManualOverrides.manSet(localStorage.getItem('gg-man-open') === '1', 'boot'); } catch (_) {}
  SessionClock.init();
  WebViewWarn.init();
  GuiModeMap.init();
  GuiEditor.init();
  AiConsole._build();
  BootVeil.step('console');
  window._GuiEditor       = GuiEditor;
  window._GuiMaterializer = GuiMaterializer;
  window._VsyncProbe      = VsyncProbe;
  window._Effects         = EffectsModule;
  window._GravityField    = GravityField;
  window._SunBake         = SunBake;

  BootVeil.step('handles');
  window.Sim = window.Sim || {};

  window.Sim.spawn = (n) => {
    const want = Math.max(1, Math.min(5000, Math.round(+n || 0)));
    const before = state.bodies.length;
    let reached = before;
    try { reached = Benchmark._spawnTo(before + want); }
    catch (err) { console.warn('[Sim.spawn] failed:', err); return before; }
    const got = reached - before;
    if (got < want) console.log(`[Sim.spawn] asked ${want}, got ${got} — particle ceiling`);
    try { window.UpdateFeed?.push(`SPAWN +${got} \u2192 ${reached} bodies`); } catch (_) {}
    return reached;
  };

  window.Sim.bodyCount = () => state.bodies.length;
  window.Sim.F = window.Sim.F || {};
  window.Sim.F.physicsAccumulator = F.physicsAccumulator;
  window.Sim.F.isPreCalculating = F.isPreCalculating;
  window.Sim.F.lastPhysicsTime = F.lastPhysicsTime;
  window.Sim.F.preCalcCounter = F.preCalcCounter;

  window.Sim.DotAtlasRenderer = DotAtlasRenderer;
  window.Sim.TweenGovernor = TweenGovernor;
  window.Sim.PaintingState = PaintingState;
  window.Sim.BurnMap = BurnMap;
  window.Sim.SelectionTool = SelectionTool;
  window.Sim.InputState = InputState;
  window.Sim.ZoomEnhancer = ZoomEnhancer;
  window.Sim.SelectionFocus = SelectionFocus;
  window.Sim.NoonTitan = NoonTitan;
  window.Sim.resetBrushOverrides = () => {
    ManualOverrides.reset('brushSizeMin');
    ManualOverrides.reset('brushSizeMax');
    ManualOverrides.reset('brushSpacing');
    ManualOverrides.reset('brushDensity');
  };

  BootVeil.step('sim');
  Profile.begin(VERSION);

  GuiModeMap.markReady();
  BootVeil.step('ready');

}
