// → re_renderer.md#file
// @role: THE STAGE — orders every pass. Scene drawing goes to the accumulator's offscreen, never straight to screen, and revertTween runs in a finally so a thrown DOMException cannot leave the transform dirty
import { TweenRenderer }  from './re_tween-renderer.js';
import { EffectsModule }  from './re_effects.js';
import { SunModule }      from './re_sun.js';
import { BodiesModule }   from './re_bodies.js';
import { ParticlesModule } from './re_particles.js';
import { Accumulator }    from './re_accumulator.js';
import { RegionSource }   from './re_noise-mask.js';
import { AlphaPlay }      from './re_alpha-play.js';
import { TexturePiano }   from '../debug/piano/pi_texture.js';
import { CameraModule }   from '../camera/ca_camera.js';
import { StateCache }     from '../core/co_state-cache.js';
import { state, SUN }     from '../core/co_state.js';
import { DrawCallCounter, PassProbe } from '../debug/de_draw-call-counter.js';
import { MsProbe } from '../core/co_ms-probe.js';
import { Gate } from '../core/co_gate.js';
import { TrailGov } from '../core/co_governor.js';

// → re_renderer.md#drawall

export function DrawAll(ctx, t, alpha, didPhysicsTick = false, onBeforeRestore = null, trailTicks = 0) {
  const w   = CameraModule.width;
  const h   = CameraModule.height;
  const cam = CameraModule.cam;

  let _interpData = null;
  MsProbe.call('render.drawAll.tween', () => {
    _interpData = StateCache.getInterpolationData(alpha);
    TweenRenderer.applyTween(state.bodies, state.loose, _interpData);
  });

  // → re_renderer.md#texture-piano
  // UNCONDITIONAL, AND IT READS WHAT THIS FUNCTION ALREADY HOLDS. Both exits
  // above are silent: getInterpolationData returns null on a state buffer under
  // two, and applyTween returns on alpha <= 0.001. Either way the picture is
  // correct and simply not slid, which is a failure with nothing to look at.
  // Not behind a probe flag — ru_01.
  TexturePiano.drew(alpha, !!_interpData, Accumulator._head, Accumulator._bufs.length, Accumulator.mode);

  if (Accumulator.trailDepth !== TrailGov.glowDepth) Accumulator.setTrailDepth(TrailGov.glowDepth);
  Accumulator.fadeAlpha = TrailGov.enabled ? TrailGov.glowFade : 0;
  const _wantMode = TrailGov.accumFeedback ? 'FEEDBACK' : 'RING';
  if (Accumulator.mode !== _wantMode) Accumulator.setMode(_wantMode);
  const _sunSX = (SUN.x - cam.x) * cam.zoom + w / 2;
  const _sunSY = (SUN.y - cam.y) * cam.zoom + h / 2;
  // → re_renderer.md#partial
  // THE REGION SET IS DECIDED ONCE, before any pass, and the same list clips
  // the accumulate, clips the drawing, culls the bodies and bounds the blit.
  // Four readers, one producer: a body culled against a rect the blit did not
  // use is a hole with no author, and under NOISE a second Partial.rects()
  // call would return a different set entirely.
  // ONE PRODUCER PER FRAME, PICKED ONCE. Partial and the noise mask both answer
  // rects(w, h) and only one may answer here; asking RegionSource three separate
  // times would let a knob written mid-frame clip one producer's rects and
  // advance the other's beat.
  const _source  = RegionSource.pick();
  const _regions = _source.rects(w, h);
  // The head must survive a whole picture, or a region reads a buffer it has
  // never been drawn on and the feedback chain returns background. Counted in
  // beats by Partial, because NOISE never completes a cycle.
  const _headTurn = _source.headTurn;
  MsProbe.call('render.accumulate', () => {
    Accumulator.beginFrame(trailTicks, cam,
      { x: _sunSX, y: _sunSY, r: SUN.radius * 6 * cam.zoom }, _regions);
  });
  const sCtx = Accumulator.stageCtx;

  const _dpr = Accumulator.dpr || 1;
  MsProbe.call('render.drawAll.setup', () => {
    sCtx.save();
    sCtx.scale(_dpr, _dpr);
    if (_regions) {
      // ONE PATH, EVERY RECT. Subpaths union under the nonzero rule, so a
      // whole beat's worth of regions costs one clip and not one clip each.
      sCtx.beginPath();
      for (const r of _regions) sCtx.rect(r.x, r.y, r.w, r.h);
      sCtx.clip();
    }
    DrawCallCounter.beginFrame();
  });

  try {
    if (Gate.pass('render.drawAll.stars')) MsProbe.call('render.drawAll.stars', () => {
      const p = new PassProbe(sCtx);
      EffectsModule.drawStars(p.ctx, t, w, h);
      DrawCallCounter.countPass('stars', p);
    });

    sCtx.save();
    sCtx.translate(w / 2, h / 2);
    sCtx.scale(cam.zoom, cam.zoom);
    sCtx.translate(-cam.x, -cam.y);

    if (Gate.pass('render.drawAll.sun')) MsProbe.call('render.drawAll.sun', () => {
      MsProbe.call('render.drawAll.sun.rays', () => {
        const p = new PassProbe(sCtx);
        SunModule.drawSolarRays(p.ctx, t, cam.zoom);
        DrawCallCounter.countPass('solarRays', p);
      });
      MsProbe.call('render.drawAll.sun.tentacles', () => {
        const p = new PassProbe(sCtx);
        SunModule.drawSolarTentacles(p.ctx, t, cam.zoom);
        DrawCallCounter.countPass('tentacles', p);
      });
      MsProbe.call('render.drawAll.sun.core', () => {
        const p = new PassProbe(sCtx);
        SunModule.drawSun(p.ctx, t, cam.zoom);
        DrawCallCounter.countPass('sun', p);
      });
    });

    if (Gate.pass('render.drawAll.bodies')) MsProbe.call('render.drawAll.bodies', () => {
      const p = new PassProbe(sCtx);
      BodiesModule.drawBodies(p.ctx, _regions);
      DrawCallCounter.countPass('bodies', p);
    });

    if (Gate.pass('render.drawAll.particles')) MsProbe.call('render.drawAll.particles', () => {
      const p = new PassProbe(sCtx);
      ParticlesModule.drawLoose(p.ctx, cam.zoom);
      DrawCallCounter.countPass('particles', p);
    });

    if (Gate.pass('render.drawAll.flashes')) MsProbe.call('render.drawAll.flashes', () => {
      const p = new PassProbe(sCtx);
      EffectsModule.drawFlashes(p.ctx, cam.zoom);
      DrawCallCounter.countPass('flashes', p);
    });

    if (onBeforeRestore && Gate.pass('render.drawAll.overlays')) MsProbe.call('render.drawAll.overlays', () => onBeforeRestore(sCtx));

    sCtx.restore();

  } finally {
    MsProbe.call('render.drawAll.revert', () => TweenRenderer.revertTween());
    sCtx.restore();
  }

  MsProbe.call('render.drawAll.flip', () => {
    Accumulator.flip(ctx, _regions, AlphaPlay.alpha, _headTurn);
    _source.advance();
  });

  MsProbe.call('render.drawAll.counters', () => DrawCallCounter.endFrame());
}
