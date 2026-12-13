// → mn_frame-steps.md#file
// @role: the twenty-seven frame steps, one line each — the ordered list of everything a single frame does

import { CameraModule } from '../camera/ca_camera.js';
import { CycleMeter } from '../core/co_cycle-meter.js';
import { Dormancy } from '../core/co_dormancy.js';
import { FutureCache } from '../core/co_future-cache.js';
import { RenderGov, CacheGov, ScreenGov, ManualOverrides } from '../core/co_governor.js';
import { noiseMaskTick } from '../rendering/re_noise-mask.js';
import { MsProbe } from '../core/co_ms-probe.js';
import { QueOps } from '../core/co_que-ops.js';
import { PulseAdapt } from '../core/render-pulse/rp_adapt.js';
import { AutoM1 } from '../core/render-pulse/rp_auto-m1.js';
import { Red } from '../core/render-pulse/rp_red.js';
import { PulseCheckup } from '../core/render-pulse/rp_checkup.js';
import { AnimOps } from '../core/co_anim-ops.js';
import { ResolutionGov } from '../core/governors/go_resolution-governor.js';
import { ExportConfig } from '../debug/de_export-config.js';
import { FpsCounter } from '../debug/de_fps-counter.js';
import { FpsDetail } from '../debug/de_fps-detail.js';
import { GhostView } from '../debug/de_ghost-view.js';
import { MapOverlays } from '../debug/de_map-overlays.js';
import { OpsLedger } from '../debug/de_ops-ledger.js';
import { DebugRouter } from '../debug/de_router.js';
import { SelectionPanelExtras } from '../debug/de_selection-panel-extras.js';
import { WorkWheel } from '../debug/de_work-wheel.js';
import { FlowPort } from '../debug/flow/fl_port.js';
import { PianoPort } from '../debug/fps-piano/fp_port.js';
import { NoonTitan } from '../entities/en_noon-titan.js';
import { BurnMap } from '../heat/maps/dynamic/ma_burn-map.js';
import { InputModule, InputState } from '../input/in_input.js';
import { SelectionTool } from '../input/in_selection-tool.js';
import { _drawAimCursor, _drawAimsBulb, _drawAimsStatus } from './mn_aims-draw.js';
import { ctx, fpsEl, fpsDetailEl, cursorEl, slider, pcountEl } from './mn_dom.js';
import { F } from './mn_state.js';
import { GravityField } from '../physics/maps/dynamic/ma_gravity-field.js';
import { Nova } from '../rendering/effects/ef_nova.js';
import { DrawAll } from '../rendering/re_renderer.js';
import { TuningLayer } from '../tuning/tu_tuning-layer.js';
import { GuiModeMap } from '../ui/maps/ma_html-gui-mode.js';
import { CanvasSatellites } from '../ui/ui_canvas-satellites.js';
import { OverlaysModule } from '../ui/ui_overlays.js';
import { SelectionFocus } from '../ui/ui_selection-focus.js';
import { ZoomEnhancer } from '../ui/ui_zoom-enhancer.js';

// → mn_frame-steps.md#frameopsledger
const frameOpsLedger = () => OpsLedger.sample();
const frameResetAll = () => DebugRouter.resetAll();    // → mn_frame-steps.md#frameresetall
const queopsTick = () => QueOps.tick();    // → mn_frame-steps.md#queopstick
// → mn_frame-steps.md#queopsposttick
const queopsPostTick = () => QueOps.tickPost();
// → mn_frame-steps.md#animopstick
const animopsTick = () => AnimOps.tick();
const frameGovernors = (t) => {
    FpsCounter.tick(t, RenderGov.frameSkip, RenderGov.BASE);
    // → mn_frame-steps.md#framegovernors-fpsdetail
    // BESIDE THE COUNTER, ON THE CLOCK THE CALLER ALREADY HOLDS. sample()
    // returns on a compare between its own beats, so the frame pays one
    // subtraction while the line is idle and the whole readout costs nothing
    // at all while the path is raw.
    if (FpsDetail.sample(t)) F.pendingDetailPaint = true;
    RenderGov.tick();
    ScreenGov.tick(t);    // → mn_frame-steps.md#framegovernors
    if (PulseCheckup.due(t)) {
      PulseAdapt.tick(t);
      AutoM1.tick(t);
      Red.tick();
    }
    ResolutionGov.tick(t);
    // OUTSIDE THE RENDER PATH ON PURPOSE. The mask is a file and a getter cannot
    // fetch; anything reachable from DrawAll would put IO in the frame it masks.
    // This compares three numbers and starts a load at most once.
    noiseMaskTick(ManualOverrides.get.bind(ManualOverrides));
    GuiModeMap.tick();
  };
const physicsGravField = () => GravityField.update();    // → mn_frame-steps.md#physicsgravfield
const cacheTopUp = (cacheHitsThisFrame) => FutureCache.pump(cacheHitsThisFrame, CacheGov.msBudget, CacheGov.targetAhead);    // → mn_frame-steps.md#cachetopup
const dormancyTick = () => Dormancy.tick();    // → mn_frame-steps.md#dormancytick
const frameCamera = () => {
    CameraModule.tick();
    if (window.Sim?.updatePanPad) window.Sim.updatePanPad();
  };    // → mn_frame-steps.md#framecamera
const frameInput = () => InputModule.aimsTick();    // → mn_frame-steps.md#frameinput
const frameSelection = () => SelectionTool.update();    // → mn_frame-steps.md#frameselection
const frameSelectionExtras = (rawDt) => SelectionPanelExtras.update(rawDt);    // → mn_frame-steps.md#frameselectionextras
const frameSelectionSync = () => DebugRouter.syncSelectionPanel();    // → mn_frame-steps.md#frameselectionsync
const debugUpdateData = () => DebugRouter.updateData();    // → mn_frame-steps.md#debugupdatedata
const renderCycleMeter = () => CycleMeter.paint();    // → mn_frame-steps.md#rendercyclemeter
const renderDrawAll = (t, alpha, didPhysicsTick) => DrawAll(ctx, t, alpha, didPhysicsTick, (drawCtx) => {
      OverlaysModule.drawOrbitPreview(
        drawCtx,
        InputState.isHolding,
        InputState.holdTime,
        InputState.mouseX,
        InputState.mouseY,
        slider.value
      );
      Nova.draw(drawCtx);               // → mn_frame-steps.md#renderdrawall
      Dormancy.drawWitness(drawCtx);
      GravityField.drawOverlay(drawCtx);
      BurnMap.drawOverlay(drawCtx);
      MsProbe.call('render.ghostView', () => GhostView.render(drawCtx));
    }, F.ticksSinceRender);
const renderCharge = () => {
      OverlaysModule.drawCharge(
        ctx,
        InputState.isHolding,
        InputState.holdTime,
        InputState.mouseX,
        InputState.mouseY,
        slider.value
      );
      OverlaysModule.updateCount(pcountEl);
    };    // → mn_frame-steps.md#rendercharge
const renderMapOverlays = () => MapOverlays.render(ctx);    // → mn_frame-steps.md#rendermapoverlays
const renderZoomEnhancer = () => ZoomEnhancer.render();    // → mn_frame-steps.md#renderzoomenhancer
const renderNoonTitan = () => NoonTitan.render(ctx);    // → mn_frame-steps.md#rendernoontitan
const renderSelectionFocus = () => SelectionFocus.render(ctx);    // → mn_frame-steps.md#renderselectionfocus
const debugPanels = () => {
      DebugRouter.drawAll(ctx);
      TuningLayer.drawAll(ctx);
    };    // → mn_frame-steps.md#debugpanels
const renderWorkWheel = () => WorkWheel.render(ctx);    // → mn_frame-steps.md#renderworkwheel
// → mn_frame-steps.md#renderpianoport
// NO ctx. The sections own their own canvases — the editor's, one per cell —
// so unlike every other line here this one does not draw on the world canvas
// at all. It is in this file because the loop calls it and every call the loop
// makes is declared here, not because it shares the target.
const renderPianoPort = () => PianoPort.render();

// → mn_frame-steps.md#renderflowport
// THE BUDGET COMES FROM ResolutionGov.budgetMs AND NOT FROM 1000/hz HERE.
// ru_08: a signature has exactly one producer. ResolutionGov already owns "how
// big is a paint window" and already had to learn the hard part — that the
// budget is effectiveHz and not the panel, so a declared 15Hz run is not read as
// forty milliseconds over. Recomputing it in this file would have been a second
// copy of that arithmetic and it would have been the naive one.
const renderFlowPort = (t) => FlowPort.render(ResolutionGov.budgetMs, t);
const renderSatellites = () => CanvasSatellites.render(ctx);    // → mn_frame-steps.md#rendersatellites
const renderSelection = () => SelectionTool.render(ctx);    // → mn_frame-steps.md#renderselection
const renderAims = () => { _drawAimCursor(ctx); _drawAimsBulb(ctx); _drawAimsStatus(ctx); };    // → mn_frame-steps.md#renderaims
const renderDomPaint = () => {
      if (F.pendingFpsPaint && fpsEl) {
        fpsEl.textContent = F.pendingFpsPaint.text;
        fpsEl.className   = F.pendingFpsPaint.cls;
        F.pendingFpsPaint = null;
      }
      // → mn_frame-steps.md#renderdompaint-detail
      // ONE WRITE PER CHANGE, NOT ONE PER FRAME. FpsDetail.sample() reports
      // whether the string actually moved; an unchanged line touches no DOM.
      if (F.pendingDetailPaint && fpsDetailEl) {
        fpsDetailEl.textContent = FpsDetail.text;
        fpsDetailEl.classList.toggle('on', FpsDetail.visible);
        F.pendingDetailPaint = false;
      }
      if (cursorEl) {
        cursorEl.style.left = InputState.mouseX + "px";
        cursorEl.style.top = InputState.mouseY + "px";
      }
    };    // → mn_frame-steps.md#renderdompaint
const frameExportSample = (t) => ExportConfig.sample(t);    // → mn_frame-steps.md#frameexportsample

export {
  frameOpsLedger,
  frameResetAll,
  queopsTick,
  queopsPostTick,
  animopsTick,
  frameGovernors,
  physicsGravField,
  cacheTopUp,
  dormancyTick,
  frameCamera,
  frameInput,
  frameSelection,
  frameSelectionExtras,
  frameSelectionSync,
  debugUpdateData,
  renderCycleMeter,
  renderDrawAll,
  renderCharge,
  renderMapOverlays,
  renderZoomEnhancer,
  renderNoonTitan,
  renderSelectionFocus,
  debugPanels,
  renderWorkWheel,
  renderPianoPort,
  renderFlowPort,
  renderSatellites,
  renderSelection,
  renderAims,
  renderDomPaint,
  frameExportSample,
};
