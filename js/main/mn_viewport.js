// → mn_viewport.md#file
// @role: the viewport — render scale, gui scale, resize, settle. Bodies unchanged; frame state reached through F
import { CameraModule } from '../camera/ca_camera.js';
import { CONFIG } from '../config/cf_config-index.js';
import { ManualOverrides } from '../core/co_governor.js';
import { ResolutionGov } from '../core/governors/go_resolution-governor.js';
import { PanelTrail } from '../debug/de_panel-trail.js';
import { DebugRouter } from '../debug/de_router.js';
import { DEBUG_STATE } from '../debug/de_state.js';
import { InAims } from '../input/in_input.js';
import { Accumulator } from '../rendering/re_accumulator.js';
import { GuiMaterializer } from '../ui/maps/ma_gui-materializer.js';
import { GuiEditor } from '../ui/maps/ma_html-gui-editor.js';
import { UpdateFeed } from '../ui/ui_update-feed.js';
import { F } from './mn_state.js';
import { RENDER_SCALE_LADDER, canvas, ctx } from './mn_dom.js';

export function renderScale() {
  // → mn_viewport.md#renderscale
  const v = ManualOverrides.get('renderScale', ResolutionGov.autoScale);
  return RENDER_SCALE_LADDER.reduce((b, h) => Math.abs(h - v) < Math.abs(b - v) ? h : b, 1);
}

// → mn_viewport.md#guiscale
export function guiScale() {
  const v = ManualOverrides.get('guiScale', 1);
  return RENDER_SCALE_LADDER.reduce((b, h) => Math.abs(h - v) < Math.abs(b - v) ? h : b, 1);
}

export function resize() {
  // → mn_viewport.md#resize
  const base  = Math.min(window.devicePixelRatio || 1, CONFIG.render.PIXEL_RATIO_CAP);
  const scale = renderScale();
  const gui   = guiScale();
  F._worldDpr   = base * scale;
  const uiDpr = base * gui;

  const even = (n) => Math.max(2, Math.round(n / 2) * 2);
  canvas.width  = even(window.innerWidth  * uiDpr);
  canvas.height = even(window.innerHeight * uiDpr);

  ctx.setTransform(canvas.width / window.innerWidth, 0, 0,
                   canvas.height / window.innerHeight, 0, 0);
  DEBUG_STATE.setDpr(uiDpr);
  CameraModule.width = window.innerWidth;
  CameraModule.height = window.innerHeight;
  Accumulator.resize(CameraModule.width, CameraModule.height, F._worldDpr);
  if (typeof InAims !== 'undefined') InAims.onResize();
  try { DebugRouter.clampAllToViewport(); } catch (_) {}
  try {
    const cs   = getComputedStyle(document.documentElement);
    const cell = parseFloat(cs.getPropertyValue('--pad-size')) || 44;
    const gap  = parseFloat(cs.getPropertyValue('--grid-gap')) || 6;
    const safe = parseFloat(cs.getPropertyValue('--safe')) || 16;
    const cols = Math.max(1, Math.floor((window.innerWidth  - safe * 2 + gap) / (cell + gap)));
    const rows = Math.max(1, Math.floor((window.innerHeight - safe * 2 + gap) / (cell + gap)));
    document.documentElement.style.setProperty('--grid-cols', cols);
    document.documentElement.style.setProperty('--grid-rows', rows);
  } catch (_) {}
  F._appliedScale = scale;
  F._appliedGui   = gui;
  if (window.Sim) {
    window.Sim.renderScale = scale;
    window.Sim.guiScale    = gui;
    window.Sim.worldDpr    = F._worldDpr;
    window.Sim.bufferPx    = `${Accumulator.stageCanvas?.width ?? 0}×${Accumulator.stageCanvas?.height ?? 0}`;
    window.Sim.bufferKPix  = Math.round(((Accumulator.stageCanvas?.width ?? 0) * (Accumulator.stageCanvas?.height ?? 0)) / 1000);
    window.Sim.uiPx        = `${canvas.width}×${canvas.height}`;
  }
}
// → mn_viewport.md#settle-ms
const _SETTLE_MS = 140;

export function viewportSettled() {
  F._settleTimer = null;
  const w = window.innerWidth | 0, h = window.innerHeight | 0;
  const moved = (w !== F._lastVW || h !== F._lastVH);
  F._lastVW = w; F._lastVH = h;
  resize();                               // → mn_viewport.md#viewportsettled
  if (!moved) return;
  let flipped = false;
  try { flipped = GuiEditor.onViewportChange(); } catch (_) {}
  try { GuiMaterializer.relayout(); } catch (_) {}
  try {
    window.UpdateFeed?.push(flipped
      ? `ROTATE \u2192 ${w >= h ? 'LANDSCAPE' : 'PORTRAIT'} ${w}\u00d7${h} \u00b7 GUI rebuilt from its own book`
      : `VIEWPORT ${w}\u00d7${h} \u00b7 GUI rebuilt`);
  } catch (_) {}
}

export function scheduleSettle() {
  if (F._settleTimer) clearTimeout(F._settleTimer);
  F._settleTimer = setTimeout(viewportSettled, _SETTLE_MS);
}

window.addEventListener('resize', scheduleSettle);
window.addEventListener('orientationchange', scheduleSettle);
// → mn_viewport.md#syncrenderscale
try { window.visualViewport?.addEventListener('resize', scheduleSettle); } catch (_) {}

export function syncRenderScale() {
  if (renderScale() === F._appliedScale && guiScale() === F._appliedGui) return;
  resize();
  try {
    for (const p of DebugRouter.panels) p._chromeDirty = true;
    PanelTrail.invalidate();
  } catch (_) {}
  try { window.UpdateFeed?.push(`RES → world ${F._appliedScale}× · gui ${F._appliedGui}× · ${window.Sim?.bufferPx ?? ''}`); } catch (_) {}
}
