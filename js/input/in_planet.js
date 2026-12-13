// → in_planet.md#file
// @role: planet spawning — hold still to charge one big planet, hold and drag for the PLANT BRUSH, which paints into the NEXT plane round-robin so one stroke seeds every parallel physics string
import { CameraModule } from '../camera/ca_camera.js';
import { InputState } from './in_input.js';
import { config } from '../core/co_config.js';
import { ManualOverrides } from '../core/co_governor.js';
import { TrajectoryPreview } from '../debug/de_trajectory-preview.js';
import { PaintingState } from '../paint/pt_painting-state.js';

const BRUSH_SPACING = 20;    // → in_planet.md#brush-spacing
const BRUSH_SLOP    = 14;    // → in_planet.md#brush-slop
const _ov = (k, d) => {
  const v = ManualOverrides[k]?.value;
  return Number.isFinite(v) ? v : d;
};

export const InPlanet = {
  cursorEl: null,
  slider: null,
  pcountEl: null,
  _brush: null,                // → in_planet.md#inplanet
  _plane: 0,

  init(canvas, cursorEl, slider, pcountEl) {
    this.cursorEl = cursorEl;
    this.slider = slider;
    this.pcountEl = pcountEl;
  },

  handleDown(e) {
    // → in_planet.md#handledown
    if (e.button !== 0 && e.pointerType !== 'touch') return false;

    InputState.isHolding = true;
    InputState.holdTime = performance.now();
    InputState.mouseX = e.clientX;
    InputState.mouseY = e.clientY;
    this._brush = { lastX: e.clientX, lastY: e.clientY, dist: 0, planted: 0, lastT: 0 };

    if (e.cancelable) e.preventDefault();

    if (this.cursorEl) this.cursorEl.classList.add('holding');
    return true;
  },

  handleMove(e) {
    if (!InputState.isHolding) return false;

    // → in_planet.md#handlemove
    InputState.mouseX = e.clientX;
    InputState.mouseY = e.clientY;

    const b = this._brush;
    if (b) {
      b.dist += Math.hypot(e.clientX - b.lastX, e.clientY - b.lastY);
      b.lastX = e.clientX; b.lastY = e.clientY;
      const spacing = Math.max(4, _ov('brushSpacing', BRUSH_SPACING));
      const due = b.planted === 0 ? BRUSH_SLOP : spacing;
      const density = Math.max(0, _ov('brushDensity', 4));
      const now = performance.now();
      if (b.dist >= due && (now - b.lastT) >= density) {
        b.dist = 0;
        b.lastT = now;
        b.planted++;
        this._plantBrush(e.clientX, e.clientY);
      }
    }

    if (e.cancelable) e.preventDefault();
    return true;
  },

  handleUp(e) {
    // → in_planet.md#handleup
    if (!InputState.isHolding) return false;

    InputState.isHolding = false;
    if (this.cursorEl) this.cursorEl.classList.remove('holding');

    const brushed = (this._brush?.planted || 0) > 0;
    this._brush = null;
    if (!brushed) {
      this._spawnPlanet();
    } else {
      TrajectoryPreview.cancel();
    }
    return true;
  },

  _plantBrush(sx, sy) {
    // → in_planet.md#plantbrush
    if (!PaintingState.isAllowed()) return;

    if (PaintingState.spray.enabled) {
      const n = PaintingState.sprayCount;
      const r = PaintingState.sprayRadius;
      for (let i = 0; i < n; i++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = Math.random() * r;
        this._plantOne(sx + Math.cos(ang) * dist, sy + Math.sin(ang) * dist);
      }
      return;
    }

    this._plantOne(sx, sy);
  },

  _plantOne(sx, sy) {
    const lo = Math.min(_ov('brushSizeMin', 24), _ov('brushSizeMax', 60));
    const hi = Math.max(_ov('brushSizeMin', 24), _ov('brushSizeMax', 60));
    const rf = Math.max(0, Math.min(1, _ov('brushRandom', 1)));
    const t  = 0.5 + (Math.random() - 0.5) * rf;
    const radius = Math.max(10, Math.min(110, Math.round(lo + (hi - lo) * t)));

    const planeCount = Math.max(1, config.PLANE_COUNT | 0);
    const planeKnob  = Math.round(_ov('brushPlane', -1));
    let plane;
    if (planeKnob >= 0 && planeKnob < planeCount) {
      plane = planeKnob;                                    // → in_planet.md#plantone
    } else {
      plane = this._plane;
      this._plane = (this._plane + 1) % planeCount;
    }

    const palIdx = Math.round(_ov('brushColor', -1));

    const w = CameraModule.screenToWorld(sx, sy);
    import('../ui/ui_overlays.js').then((module) => {
      module.OverlaysModule.spawnPlanet(w.x, w.y, radius / 8, this.pcountEl, plane, palIdx);
    });
  },

  _spawnPlanet() {
    // → in_planet.md#spawnplanet
    if (!PaintingState.isAllowed()) return;

    const charge = Math.min((performance.now() - InputState.holdTime) / 2000, 1);
    const sliderVal = parseFloat(this.slider.value);
    const w = CameraModule.screenToWorld(InputState.mouseX, InputState.mouseY);

    import('../ui/ui_overlays.js').then((module) => {
      const radius = module.OverlaysModule.computeChargeRadius(sliderVal, charge);
      module.OverlaysModule.spawnPlanet(w.x, w.y, radius / 8, this.pcountEl, 0, -1, true);
    });
  }
};