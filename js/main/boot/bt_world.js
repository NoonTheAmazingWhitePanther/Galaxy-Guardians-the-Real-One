// → bt_world.md#file
// @role: PHASE ONE — config into state, the module wake-ups, OpsLedger dimensions and the StatsLab engine sources. Nothing here touches the DOM

import { CameraModule } from '../../camera/ca_camera.js';
import { CONFIG } from '../../config/cf_config-index.js';
import { PhysicsGov } from '../../core/co_governor.js';
import { QueOps } from '../../core/co_que-ops.js';
import { state } from '../../core/co_state.js';
import { CheckList } from '../../debug/de_check-list.js';
import { ConsoleView } from '../../debug/de_console-view.js';
import { OpsLedger } from '../../debug/de_ops-ledger.js';
import { PhysicsCounter } from '../../debug/de_physics-counter.js';
import { DebugRouter } from '../../debug/de_router.js';
import { SliderAtlas } from '../../debug/de_slider-atlas.js';
import { StatsLab } from '../../debug/de_stats-lab.js';
import { Stats } from '../../debug/de_stats.js';
import { WorkWheel } from '../../debug/de_work-wheel.js';
import { InputModule } from '../../input/in_input.js';
import { Nova } from '../../rendering/effects/ef_nova.js';
import { Accumulator } from '../../rendering/re_accumulator.js';
import { EffectsModule } from '../../rendering/re_effects.js';
import { ConfigMenuModule } from '../../ui/ui_config-menu.js';
import { SelectionFocus } from '../../ui/ui_selection-focus.js';
import { UpdateFeed } from '../../ui/ui_update-feed.js';
import { ZoomEnhancer } from '../../ui/ui_zoom-enhancer.js';
import { canvas, ctx, cursorEl, gravSlider, gravVal, pcountEl, slider, uiEl } from '../mn_dom.js';
import { F } from '../mn_state.js';
import { BootVeil } from '../mn_veil.js';
import { resize } from '../mn_viewport.js';
export async function bootWorld() {
  state.physicsStep = CONFIG.physics.TIMESTEP;
  state.vaultSize = CONFIG.physics.VAULT_SIZE;
  state.maxBodies = CONFIG.physics.MAX_BODIES;
  F.currentPhysicsStep = CONFIG.physics.TIMESTEP;
  F.maxCatchupSteps = CONFIG.physics.MAX_FRAME_SKIP;

  resize();
  F._lastVW = window.innerWidth | 0;    // → bt_world.md#bootworld
  F._lastVH = window.innerHeight | 0;
  document.body.style.backgroundColor = CONFIG.render.BACKGROUND_COLOR;
  BootVeil.step('config');

  CameraModule.init(canvas, ctx, CameraModule.width, CameraModule.height);
  BootVeil.step('camera');
  await DebugRouter.init(canvas);
  ConsoleView.init(DebugRouter);
  SliderAtlas.ensure();
  BootVeil.step('panels');

  if (!WorkWheel._ready && !WorkWheel._baking) WorkWheel.prepare();
  CheckList.ensure();
  BootVeil.step('wheel');

  if (EffectsModule.init) EffectsModule.init(CameraModule.width, CameraModule.height);
  Accumulator.init(CameraModule.width, CameraModule.height, F._worldDpr);
  if (ConfigMenuModule.init) ConfigMenuModule.init();
  ZoomEnhancer.init(canvas);
  SelectionFocus.init();
  BootVeil.step('render');

  InputModule.init(canvas, uiEl, cursorEl, slider, pcountEl, gravSlider, gravVal);
  QueOps.init({ maxFrameTimeMs: 12, enableStagger: true });
  BootVeil.step('input');

  OpsLedger.registerDimension('planets', () => {
    const n = state.bodies.length;
    return n === 0 ? '0' : n <= 10 ? '1-10' : n <= 40 ? '11-40' : n <= 80 ? '41-80'
         : n <= 120 ? '81-120' : n <= 160 ? '121-160' : '160+';
  });
  OpsLedger.registerDimension('particles', () => {
    const n = state.loose.length;
    return n <= 50 ? '0-50' : n <= 150 ? '51-150' : n <= 300 ? '151-300' : '300+';
  });
  OpsLedger.registerDimension('springs', () => {
    const n = PhysicsCounter.stats.springsSolved;    // → bt_world.md#n
    return n === 0 ? '0' : n <= 500 ? '1-500' : n <= 2000 ? '501-2k'
         : n <= 8000 ? '2k-8k' : n <= 20000 ? '8k-20k' : '20k+';
  });
  OpsLedger.registerDimension('skip', () => PhysicsGov.fractionLabel);
  OpsLedger.registerCounter('bakes', () => Nova.stats.framesBaked);

  const _planetBucket = () => {
    const n = state.bodies.length;
    return n === 0 ? '0' : n <= 10 ? '1-10' : n <= 40 ? '11-40' : n <= 80 ? '41-80'
         : n <= 120 ? '81-120' : n <= 160 ? '121-160' : '160+';
  };
  StatsLab.registerEngineSource('planets',    'PLANETS',       () => state.bodies.length, _planetBucket);
  StatsLab.registerEngineSource('particles',  'PARTICLES',     () => state.loose.length,
    () => { const n = state.loose.length; return n <= 50 ? '0-50' : n <= 150 ? '51-150' : n <= 300 ? '151-300' : '300+'; });
  StatsLab.registerEngineSource('fps',        'FPS',           () => Stats.summary('fps').cur, _planetBucket);
  StatsLab.registerEngineSource('frameMs',    'FRAME ms',      () => Stats.summary('frameMs').cur, _planetBucket);
  StatsLab.registerEngineSource('novasActive','NOVAS LIVE',    () => Nova.stats.active);
  StatsLab.registerEngineSource('novasSpawned','NOVAS SPAWNED',() => Nova.stats.spawned);
  StatsLab.registerEngineSource('flaresEnded','FLARES ENDED',  () => Math.max(0, (Nova.stats.spawned || 0) - (Nova.stats.active || 0)));
  StatsLab.registerEngineSource('springs',    'SPRINGS',       () => PhysicsCounter.stats.springsSolved);
  StatsLab.registerEngineSource('collisions', 'COLLISIONS',    () => PhysicsCounter.stats.collisionsResolved);
  StatsLab.load();
  StatsLab.seedExamples();
  BootVeil.step('stats');
  {
    const made = StatsLab.migrateFixedStats();
    if (made) { try { window.UpdateFeed?.push(`STATS MIGRATED — ${made} fixed graphs are now readings`); } catch (_) {} }
  }

}
