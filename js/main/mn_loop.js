// → mn_loop.md#file
// @role: mainLoop — ONE function, 417 lines. The floor a move can reach; decomposing it is a rewrite, not a split

import { CameraModule } from '../camera/ca_camera.js';
import { CycleMeter } from '../core/co_cycle-meter.js';
import { FutureCache } from '../core/co_future-cache.js';
import { Gate } from '../core/co_gate.js';
import { PhysicsGov, RenderGov, CacheGov, ManualOverrides } from '../core/co_governor.js';
import { MsProbe } from '../core/co_ms-probe.js';
import { MemProbe } from '../core/co_mem-probe.js';
import { QueOps } from '../core/co_que-ops.js';
import { RenderPulse } from '../core/co_render-pulse.js';
import { StateCache } from '../core/co_state-cache.js';
import { state } from '../core/co_state.js';
import { GuiGovernor } from '../core/governors/go_gui-governor.js';
import { FpsCounter } from '../debug/de_fps-counter.js';
import { PhysicsCounter } from '../debug/de_physics-counter.js';
import { DebugRouter } from '../debug/de_router.js';
import { Stats } from '../debug/de_stats.js';
import { VsyncProbe } from '../debug/de_vsync-probe.js';
import { PhysicsPiano } from '../debug/piano/pi_physics.js';
import { InputState, InAims } from '../input/in_input.js';
import { F } from './mn_state.js';
import { maxStepsThisFrame, physicsTick, runPreCalc, _STEP_COST_EMA, _COAST_MAX } from './mn_step.js';
import { syncRenderScale } from './mn_viewport.js';
import { PaintingState } from '../paint/pt_painting-state.js';
import { TuningLayer } from '../tuning/tu_tuning-layer.js';
import { PanelPort } from '../ui/maps/ma_panel-port.js';
import { OverlaysModule } from '../ui/ui_overlays.js';
import { frameOpsLedger, frameResetAll, queopsTick, queopsPostTick, animopsTick, frameGovernors, physicsGravField, cacheTopUp, dormancyTick, frameCamera, frameInput, frameSelection, frameSelectionExtras, frameSelectionSync, debugUpdateData, renderCycleMeter, renderDrawAll, renderCharge, renderMapOverlays, renderZoomEnhancer, renderNoonTitan, renderSelectionFocus, debugPanels, renderWorkWheel, renderPianoPort, renderFlowPort, renderSatellites, renderSelection, renderAims, renderDomPaint, frameExportSample } from './mn_frame-steps.js';
function mainLoop(t) {
  // → mn_loop.md#mainloop
  VsyncProbe.beginFrame(t);

  MsProbe.enabled = ManualOverrides.get('msProbeOn', 1) >= 0.5;
  // → mn_loop.md#memprobe
  // ONE CALL, AND IT IS ALMOST ALWAYS A RETURN. sample() checks its own knob
  // and its own clock before doing anything, so the frame pays a property read
  // while the census is off and once every memProbeMs while it is on. It is
  // NOT wrapped in MsProbe: probing the probe would put the instrument inside
  // the measurement it exists to take.
  MemProbe.sample(t);
  const _frameT0 = MsProbe.enabled ? performance.now() : 0;

  MsProbe.call('frame.resScale', syncRenderScale);

  RenderPulse.beginFrame(t);
  QueOps.setFrameCeiling(RenderPulse.queOpsCeiling());

  MsProbe.call('frame.opsLedger', frameOpsLedger);
  MsProbe.call('frame.resetAll', frameResetAll);
  MsProbe.call('queops.tick', queopsTick);
  RenderPulse.mark('queops');
  requestAnimationFrame(mainLoop);

  window._FpsCounter = FpsCounter;
  MsProbe.call('frame.governors', () => frameGovernors(t));

  const rawDt = Math.min((t - F.lastFrameTime) / 1000, 0.1);
  F.lastFrameTime = t;

  F.frameCount++;
  if (t - F.lastFpsTime >= 1000) {
    const fps = Math.round((F.frameCount * 1000) / (t - F.lastFpsTime));
    F.pendingFpsPaint = {
      text: fps + " FPS",
      cls:  "fps-counter " + (fps >= 55 ? "good" : fps >= 30 ? "okay" : "low"),
    };
    F.frameCount = 0;
    F.lastFpsTime = t;
  }
  OverlaysModule.updateFPS(rawDt);

  const now = performance.now();
  const realDt = (now - F.lastPhysicsTime) / 1000;
  F.lastPhysicsTime = now;
  if (window.Sim) window.Sim.F.lastPhysicsTime = F.lastPhysicsTime;

  const _phChaos = (PhysicsCounter?.stats?.collisionsResolved ?? 0)
                 + (PhysicsCounter?.stats?.springsSolved ?? 0) * 0.1;
  PhysicsGov.feedChaos(_phChaos, 0, 0);
  F.currentPhysicsStep = PhysicsGov.step;

  let didPhysicsTick = false;
  F._coastSteps = 0;

  // → mn_loop.md#physics-piano-counters
  // FRAME SCOPE, NOT DRAIN SCOPE. These were declared inside
  // `if (PhysicsGov.shouldTick())`, which is inside `if (!state.paused && ...)`.
  // The Physics Piano is fed from out here so that a paused frame, a gated
  // frame and a coasting frame all record a zero. An instrument that only sees
  // the frames which stepped reports a perfect step rate across a stopped sim.
  let stepsThisFrame = 0;
  let cacheHitsThisFrame = 0;
  let liveTicksThisFrame = 0;

  const guiRate = GuiGovernor.simRate;

  if (!state.paused && !PaintingState.isBlockingPhysics(InputState.isHolding) && state.physSpeed > 0 && guiRate > 0) {
    const bankedDt = Math.min(realDt, 0.1);
    F.physicsAccumulator += bankedDt * state.physSpeed * guiRate * PhysicsGov.timeScale;
    if (window.Sim) window.Sim.F.physicsAccumulator = F.physicsAccumulator;

    if (PhysicsGov.shouldTick()) {
      const MAX_STEPS_PER_FRAME = maxStepsThisFrame();

      if (Gate.pass('physics.gravField')) MsProbe.call('physics.gravField', physicsGravField);

      // → mn_loop.md#cachehitsthisframe
      const _drainStart = performance.now();
      while (F.physicsAccumulator >= F.currentPhysicsStep && stepsThisFrame < MAX_STEPS_PER_FRAME) {
        if (F.isPreCalculating) {
          if (runPreCalc()) {
            F.isPreCalculating = false;
            StateCache.isReady = true;
            if (window.Sim) window.Sim.F.isPreCalculating = F.isPreCalculating;
          }
        } else if (CacheGov.enabled && FutureCache.hasNext) {
          StateCache.push(StateCache.captureSnapshot(state.bodies, state.loose));
          if (FutureCache.playNext()) {
            cacheHitsThisFrame++;
          } else {
            physicsTick(true);
            FutureCache.recordLiveTick();
            liveTicksThisFrame++;      // → mn_loop.md#livetick-count
          }
        } else {
          physicsTick();
          FutureCache.recordLiveTick();
          liveTicksThisFrame++;
        }
        F.physicsAccumulator -= F.currentPhysicsStep;
        if (window.Sim) window.Sim.F.physicsAccumulator = F.physicsAccumulator;
        stepsThisFrame++;
        didPhysicsTick = true;
      }

      if (stepsThisFrame > 0) {
        const per = (performance.now() - _drainStart) / stepsThisFrame;
        F._stepCostMs += (per - F._stepCostMs) * _STEP_COST_EMA;
      }
      if (window.Sim) {
        window.Sim.stepCostMs  = +F._stepCostMs.toFixed(3);
        window.Sim.stepCeiling = MAX_STEPS_PER_FRAME;
        window.Sim.stepsRan    = stepsThisFrame;
      }
      F._coastSteps = F.physicsAccumulator / F.currentPhysicsStep;

      if (stepsThisFrame >= MAX_STEPS_PER_FRAME && F.physicsAccumulator > F.currentPhysicsStep) {
        F.physicsAccumulator = F.currentPhysicsStep;
      }
      if (window.Sim) {
        window.Sim.coastSteps = +F._coastSteps.toFixed(2);
        window.Sim.coastLoad  = +Math.min(1, Math.max(0, (F._coastSteps - 1) / (_COAST_MAX - 1))).toFixed(2);
      }
      if (window.Sim) window.Sim.F.physicsAccumulator = F.physicsAccumulator;

      F.ticksSinceRender += stepsThisFrame;

      CycleMeter.frame(stepsThisFrame, F.physicsAccumulator, F.currentPhysicsStep);

      if (CacheGov.enabled && !F.isPreCalculating) {
        if (Gate.pass('cache.topUp')) MsProbe.call('cache.topUp', () => cacheTopUp(cacheHitsThisFrame));
      }
      if (Gate.pass('dormancy.tick')) MsProbe.call('dormancy.tick', dormancyTick);
    }
  }

  // → mn_loop.md#physics-piano
  // UNCONDITIONAL, AND OUTSIDE EVERY PHYSICS GUARD. Not behind a probe flag:
  // a counter that only exists when an instrument is enabled changes which code
  // path runs, which is ru_01 and the SunGravMap fault. Four integer stores and
  // a modulo, on the rAF timestamp already in hand.
  PhysicsPiano.frame(t, stepsThisFrame, liveTicksThisFrame, cacheHitsThisFrame);

  MsProbe.call('frame.camera', frameCamera);
  MsProbe.call('frame.input', frameInput);

  RenderPulse.mark('physics');

  const _camVel = Math.abs(CameraModule.cam.zoom - CameraModule.cam.targetZoom) * 100
                + (CameraModule.isPanning ? 30 : 0);
  RenderGov.feedChaos(_camVel, 0, didPhysicsTick);

  MsProbe.call('frame.selection', frameSelection);

  MsProbe.call('frame.selectionExtras', () => frameSelectionExtras(rawDt));

  MsProbe.call('frame.selectionSync', frameSelectionSync);

  MsProbe.call('debug.updateData', debugUpdateData);
  RenderPulse.mark('data');

  const _govRender = RenderGov.shouldRender();
  const _drawNow = RenderPulse.USE_LEGACY_SKIP
    ? (RenderPulse.beatDue || _govRender)      // → mn_loop.md#drawnow
    : RenderPulse.shouldDraw();
  if (_drawNow && GuiGovernor.shouldRenderCanvas()) {
    VsyncProbe.drew(t);                          // → mn_loop.md#drew
    const _statsT0 = MsProbe.enabled ? performance.now() : 0;    // → mn_loop.md#statst0
    Stats.tick(t);
    Stats.push('collisions', PhysicsCounter?.stats?.collisionsResolved ?? 0);
    Stats.push('springs',    PhysicsCounter?.stats?.springsSolved ?? 0);
    Stats.push('gravMs',   MsProbe.stats('physics.tick.gravity').avg);
    Stats.push('springMs', MsProbe.stats('physics.tick.springs').avg);
    Stats.push('collMs',   MsProbe.stats('physics.tick.collisions').avg);
    Stats.push('cacheMs',  MsProbe.stats('cache.topUp').last);
    Stats.push('queopsMs', MsProbe.stats('queops.tick').last);
    Stats.push('renderMs', MsProbe.stats('render.drawAll').last);
    Stats.push('gravFieldMs', MsProbe.stats('physics.gravField').last);
    Stats.push('snapshotMs',  MsProbe.stats('physics.snapshot').last);
    Stats.push('dormMs',      MsProbe.stats('dormancy.tick').last);
    Stats.push('physicsMs',   MsProbe.stats('physics.tick').last);
    if (MsProbe.enabled) MsProbe.record('debug.stats', performance.now() - _statsT0);
    const alpha = Math.max(0, Math.min(_COAST_MAX, F._coastSteps));

    MsProbe.call('render.cycleMeter', renderCycleMeter);
    MsProbe.call('render.drawAll', () => renderDrawAll(t, alpha, didPhysicsTick));

    F.ticksSinceRender = 0;

    MsProbe.call('render.charge', renderCharge);

    if (DebugRouter.masterEnabled || TuningLayer.count > 0) {
      MsProbe.call('render.mapOverlays', renderMapOverlays);
    }

    if (InAims.enabled) MsProbe.call('render.zoomEnhancer', renderZoomEnhancer);

    MsProbe.call('render.noonTitan', renderNoonTitan);

    MsProbe.call('render.selectionFocus', renderSelectionFocus);

    RenderPulse.mark('render');
    if (Gate.pass('debug.panels')) MsProbe.call('debug.panels', debugPanels);
    RenderPulse.mark('debug');

    MsProbe.call('render.workWheel', renderWorkWheel);

    PanelPort.render();

    // → mn_loop.md#pianoport
    // THE PIANO SECTIONS, BRACKETED. Every other debug surface in this block is
    // either inside MsProbe or is one call the probe already owns; a surface
    // that draws the frame cost must not be the one line in the loop nobody
    // measures. It returns immediately when nothing is hosted, so the cost when
    // the page is not open is one Map size check.
    MsProbe.call('render.pianoPort', renderPianoPort);

    // → mn_loop.md#flowport
    // THE GRAPH THAT DRAWS THIS LOOP IS DRAWN BY THIS LOOP, AND IS MEASURED BY
    // IT. `debug.flowGraph` appears as a box in the graph it is painting. That
    // is not a curiosity — ru_01 has caught this project four times and every
    // one of them was an instrument whose own cost was invisible. This one
    // states its price on its own face.
    //
    // It returns on the first line when no cell hosts it, so with the Flow page
    // closed the whole feature is one Map size check per frame, and it takes no
    // reading at all. It repaints at FlowPort.FLOW_HZ, not at frame rate: the
    // snapshot walks every probe label, which is cheap four times a second and
    // ruinous sixty.
    MsProbe.call('debug.flowGraph', () => renderFlowPort(t));

    MsProbe.call('render.satellites', renderSatellites);

    MsProbe.call('render.selection', renderSelection);

    if (InAims.enabled) MsProbe.call('render.aims', renderAims);

    MsProbe.call('render.domPaint', renderDomPaint);
    RenderPulse.mark('render');

    // DELIVERY, NOT INTENT. Both of these used to sit at the top of the block,
    // which recorded a paint the moment the engine decided to attempt one. The
    // argument is still `t` — the beat being served is chosen at frame start
    // and does not move — but the record is now written only if the draw
    // actually completed.
    RenderPulse.markRendered(t);
    FpsCounter.paint();
  }

  // ANIM ADVANCES ON THE CALLBACK, NOT THE BEAT — check-animops §9 rules this,
  // and the play step in re_sun-atlas._framesFor is what had to agree with it.
  MsProbe.call('anim.tick', animopsTick);

  MsProbe.call('queops.post', queopsPostTick);

  RenderPulse.mark('post');

  MsProbe.call('frame.exportSample', () => frameExportSample(t));
  RenderPulse.endFrame();

  if (MsProbe.enabled) MsProbe.record('frame.js', performance.now() - _frameT0);

  VsyncProbe.endFrame();
}

export { mainLoop };
