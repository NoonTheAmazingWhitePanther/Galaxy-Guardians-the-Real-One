// → dr_shell.md#file
// @role: router state and one-shot init. A part of DebugRouter, assembled by the barrel
import { Paster } from '../../boot/bo_paster.js';
import { AnimOps } from '../../core/co_anim-ops.js';
import { AtlasLedger } from '../../core/co_atlas-ledger.js';
import { ColorPalette } from '../../core/co_color-palette.js';
import { config } from '../../core/co_config.js';
import { CycleMeter } from '../../core/co_cycle-meter.js';
import { Dormancy } from '../../core/co_dormancy.js';
import { FutureCache } from '../../core/co_future-cache.js';
import { Gate } from '../../core/co_gate.js';
import { CacheGov, GovernorRegistry, InputGov, ManualOverrides, PhysicsGov, RenderGov, ScreenGov, TrailGov } from '../../core/co_governor.js';
import { MemProbe } from '../../core/co_mem-probe.js';
import { MsProbe } from '../../core/co_ms-probe.js';
import { QueOps } from '../../core/co_que-ops.js';
import { RenderPulse } from '../../core/co_render-pulse.js';
import { StateCache } from '../../core/co_state-cache.js';
import { SUN } from '../../core/co_state.js';
import { GovernorProfiles } from '../../core/governors/go_governor-profiles.js';
import { GuiGovernor } from '../../core/governors/go_gui-governor.js';
import { MasterGovernor } from '../../core/governors/go_master-governor.js';
import { ResolutionGov } from '../../core/governors/go_resolution-governor.js';
import { MapRule } from '../../core/maps/ma_map-rule.js';
import { PulseAdapt } from '../../core/render-pulse/rp_adapt.js';
import { AutoM1 } from '../../core/render-pulse/rp_auto-m1.js';
import { Red } from '../../core/render-pulse/rp_red.js';
import { BurningSystem } from '../../heat/he_burning-system.js';
import { BurnMap } from '../../heat/maps/dynamic/ma_burn-map.js';
import { Aims } from '../../input/maps/static/ma_aims.js';
import { PaintingState } from '../../paint/pt_painting-state.js';
import { GravityField } from '../../physics/maps/dynamic/ma_gravity-field.js';
import { BodyGlowBake } from '../../rendering/effects/ef_body-glow-bake.js';
import { Nova } from '../../rendering/effects/ef_nova.js';
import { Accumulator } from '../../rendering/re_accumulator.js';
import { EffectsModule } from '../../rendering/re_effects.js';
import { SunBake } from '../../rendering/re_sun-bake.js';
import { UpdateFeed } from '../../ui/ui_update-feed.js';
import { DrawCallCounter } from '../de_draw-call-counter.js';
import { ExportConfig } from '../de_export-config.js';
import { FpsCounter } from '../de_fps-counter.js';
import { MapOverlays } from '../de_map-overlays.js';
import { OpsLedger } from '../de_ops-ledger.js';
import { PanelTrail } from '../de_panel-trail.js';
import { Panel } from '../de_panel.js';
import { PhysicsCounter } from '../de_physics-counter.js';
import { SelectionVitals } from '../de_selection-vitals.js';
import { StatsEditor } from '../de_stats-editor.js';
import { StatsExport } from '../de_stats-export.js';
import { Stats } from '../de_stats.js';
import { TrailProfiles } from '../de_trail-profiles.js';
import { TrajectoryPreview } from '../de_trajectory-preview.js';
import { WorkWheel } from '../de_work-wheel.js';
import { PanelPages } from '../maps/ma_panel-pages.js';
import { loadPanelConfigs } from '../panels/pa_panel-loader.js';

import { FACE_PANELS, FACE_CONSOLE, FACE_KNOBS, FACE_GUIEDIT, FACE_STATS } from './dr_faces.js';

export const shell = {
  panels: [],

  masterEnabled: false,          // → dr_shell.md#shell

  /* → dr_shell.md#face
   * THE FACE IS ONE VALUE (dr_faces.md#why). It was three booleans, which is
   * eight states for four legal ones, and every reader in the tree guarded
   * with its own hand-copied chain of negations. The fourth page is what
   * forced the fix: a fourth flag would have meant sixteen states and a dozen
   * chains to find, with any missed one reading the new page as the panel
   * face — silently, and green.
   *
   * The three booleans below are DERIVED. They are getters, not fields, so the
   * twelve existing readers keep working and cannot drift out of date, because
   * there is nothing left to keep in sync. Writing them still works and
   * forwards to the one value, so a legacy `_statsMode = true` behaves.
   * KNOBS HAS NO BOOLEAN, on purpose. */
  _face: FACE_PANELS,

  get _consoleMode() { return this._face === FACE_CONSOLE; },
  set _consoleMode(v) { if (v) this._face = FACE_CONSOLE; else if (this._consoleMode) this._face = FACE_PANELS; },

  get _statsMode() { return this._face === FACE_STATS; },
  set _statsMode(v) { if (v) this._face = FACE_STATS; else if (this._statsMode) this._face = FACE_PANELS; },

  get _guiEditMode() { return this._face === FACE_GUIEDIT; },
  set _guiEditMode(v) { if (v) this._face = FACE_GUIEDIT; else if (this._guiEditMode) this._face = FACE_PANELS; },

  get _knobsMode() { return this._face === FACE_KNOBS; },

  /* One snapshot, owned by the face that took it. See dr_modes.md#panelbookkeeping. */
  _preFaceVisible: null,

  _canvas: null,

  _config: null,

  _initialized: false,

  _prevSelCount: 0,

  async init(canvas) {
    this._canvas = canvas;

    GovernorRegistry.register('PhysicsGov',      PhysicsGov);
    GovernorRegistry.register('RenderGov',        RenderGov);
    GovernorRegistry.register('ScreenGov',        ScreenGov);
    GovernorRegistry.register('InputGov',         InputGov);
    GovernorRegistry.register('CacheGov',         CacheGov);
    GovernorRegistry.register('TrailGov',         TrailGov);
    GovernorRegistry.register('ManualOverrides',  ManualOverrides);
    GovernorRegistry.register('QueOps',           QueOps);
    GovernorRegistry.register('OpsLedger',        OpsLedger);
    GovernorRegistry.register('Aims',             Aims);
    GovernorRegistry.register('PhysicsCounter',   PhysicsCounter);
    GovernorRegistry.register('DrawCallCounter',  DrawCallCounter);
    GovernorRegistry.register('Accumulator',      Accumulator);
    GovernorRegistry.register('UpdateFeed',       UpdateFeed);
    GovernorRegistry.register('config',           config);
    GovernorRegistry.register('FpsCounter',       FpsCounter);
    GovernorRegistry.register('Stats',            Stats);
    GovernorRegistry.register('MapRule',          MapRule);
    GovernorRegistry.register('MsProbe',          MsProbe);
    GovernorRegistry.register('StateCache',       StateCache);
    GovernorRegistry.register('FutureCache',      FutureCache);
    GovernorRegistry.register('Dormancy',         Dormancy);
    GovernorRegistry.register('Nova',             Nova);
    GovernorRegistry.register('EffectsModule',    EffectsModule);
    GovernorRegistry.register('GuiGovernor',      GuiGovernor);
    GovernorRegistry.register('MapOverlays',      MapOverlays);    // → dr_shell.md#init
    GovernorRegistry.register('ExportConfig',     ExportConfig);
    GovernorRegistry.register('StatsExport',     StatsExport);
    GovernorRegistry.register('StatsEditor',     StatsEditor);
    GovernorRegistry.register('SunBake',          SunBake);
    GovernorRegistry.register('BodyGlowBake',     BodyGlowBake);
    GovernorRegistry.register('ResolutionGov',    ResolutionGov);
    GovernorRegistry.register('GovernorProfiles', GovernorProfiles);
    GovernorRegistry.register('GravityField',     GravityField);
    GovernorRegistry.register('CycleMeter',       CycleMeter);
    GovernorRegistry.register('Gate',             Gate);
    GovernorRegistry.register('TrajectoryPreview', TrajectoryPreview);
    GovernorRegistry.register('SelectionVitals',   SelectionVitals);
    GovernorRegistry.register('SUN',               SUN);
    GovernorRegistry.register('BurningSystem',     BurningSystem);
    GovernorRegistry.register('BurnMap',           BurnMap);
    window.Sim = window.Sim || {};
    GovernorRegistry.register('Sim',               window.Sim);
    GovernorRegistry.register('RenderPulse',       RenderPulse);
    GovernorRegistry.register('Paster',            Paster);
    GovernorRegistry.register('PanelTrail',        PanelTrail);
    GovernorRegistry.register('PanelPages',        PanelPages);
    GovernorRegistry.register('WorkWheel',         WorkWheel);
    GovernorRegistry.register('PaintingState',    PaintingState);
    GovernorRegistry.register('ColorPalette',     ColorPalette);

    // → dr_shell.md#init
    // THE FIVE THAT WERE NEVER ADMITTED. Bound by panel JSON since the panels
    // were written, registered by nobody. pa_memory, pa_animops and pa_pulse
    // read null and drew blank for every artifact that shipped them, and the
    // only sound was one console.warn per binding.
    //
    // THE NAME IS AN ADDRESS, ru_11. '_PulseAdapt' and '_Red' carry the
    // underscore because that is the string in pa_pulse.json. Registering the
    // tidier 'PulseAdapt' would orphan the panel exactly as it is orphaned
    // now, with no error and every gate green. The window doors in rp_adapt.js
    // and rp_red.js already spell them this way; this matches them, it does not
    // improve them.
    //
    // check-mem-probe.mjs passed through all of it. It imports the module and
    // asks whether MemProbe.sample exists — the module's question, never the
    // panel's. ru_06: check-panel-bindings.mjs now asks the panel's.
    GovernorRegistry.register('MemProbe',         MemProbe);
    GovernorRegistry.register('AtlasLedger',      AtlasLedger);
    GovernorRegistry.register('AnimOps',          AnimOps);
    GovernorRegistry.register('_PulseAdapt',      PulseAdapt);
    GovernorRegistry.register('_Red',             Red);
    GovernorRegistry.register('_AutoM1',          AutoM1);   // → dr_shell.md#init

    window._DebugRouter = this;
    window._GovernorProfiles = GovernorProfiles;
    window._TrailProfiles = TrailProfiles;
    window._ManualOverrides = ManualOverrides;

    try {
      this._config = await loadPanelConfigs('./js/debug/panels/');
    } catch (err) {
      console.warn('[DebugRouter] Panel config load failed:', err);
      try { UpdateFeed.error('‼ PANEL MANIFEST NOT LOADED — ALL panels + manuals MISSING!', err); } catch (_) {}
      this._config = { panels: [] };
    }

    this.panels = (await Paster.build(
      this._config.panels,
      (cfg) => new Panel(cfg, cfg.position?.x, cfg.position?.y),
      'panels',
    )).filter(Boolean);

    for (const p of this.panels) { p.visible = false; p._admitted = false; }

    for (const p of this.panels) {
      if (p.id === 'selection') { p._admitted = true; continue; }
      if (p.id === 'paster')    { p._admitted = true; continue; }
      if (p.pinned)             { p._admitted = true; }
    }
    this._applyPage();

    for (const panel of this.panels) {
      MasterGovernor.register(panel);
    }
    MasterGovernor.lockRatios();

    this.syncGraphPanels();

    this._armReveal();
    this._initialized = true;
  },

};
