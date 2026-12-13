// → dn_master.md#file
// @role: THE PANEL'S OWN CHROME GRIPS — the corner resize square and the minimized master slider with its bound knob

import { resolveDynamicMax, resolveVariable } from '../../../core/co_governor.js';
import { PanelMasterSlider } from '../../../debug/de_panel-master.js';
import { claimHard, consume, syncAims } from './dn_claim.js';

const GRIP = 36;

export function resizeGripStage(self, e, panel, ctx) {
  const gx = panel.x + ctx.pw - GRIP;
  const gy = panel.y + ctx.ph - GRIP;
  if (!(ctx.x >= gx && ctx.x <= gx + GRIP && ctx.y >= gy && ctx.y <= gy + GRIP)) return false;
  self._resizingPanel = panel;
  self._resizeStartX  = ctx.x;
  self._resizeStartY  = ctx.y;
  self._resizeStartW  = ctx.pw;
  self._resizeStartH  = ctx.ph;
  self._resizeStartCS = panel.contentScale || 1;
  return claimHard(self, e);
}

function knobDown(self, panel, y, hit) {
  const kCfg = panel.config?.minimizedKnob;
  self._panelMasterDragging    = true;
  self._panelMasterKnob        = true;
  self._panelMasterKnobStartY  = y;
  self._panelMasterKnobIsVar   = !!kCfg && !kCfg.ratioVars;
  self._panelMasterKnobIsRatio = !!kCfg?.ratioVars || !!hit.ratio;

  if (self._panelMasterKnobIsRatio) {
    panel.captureRatioBaseline();
    self._panelMasterKnobMin        = kCfg?.min ?? 0.1;
    self._panelMasterKnobMax        = kCfg?.max ?? 3.0;
    self._panelMasterKnobStartValue = 1.0;
  } else if (kCfg) {
    self._panelMasterKnobVar        = resolveVariable(kCfg.variable);
    self._panelMasterKnobMin        = kCfg.min ?? 0;
    self._panelMasterKnobDynMax     = !!kCfg.dynamicMaxFromBase;
    self._panelMasterKnobDynSource  = kCfg.dynamicMaxSource || 'render';
    self._panelMasterKnobMax        = resolveDynamicMax(kCfg, 10);
    self._panelMasterKnobStep       = kCfg.step ?? 1;
    self._panelMasterKnobInteger    = !!kCfg.integer;
    self._panelMasterKnobStartValue = self._panelMasterKnobVar?.get() ?? 0;
  } else {
    self._panelMasterKnobStartValue = panel.panelMasterValue ?? 1.0;
    self._panelMasterKnobMin        = 0;
    self._panelMasterKnobMax        = 2;
  }
  self._activePanelMaster = panel;
}

export function panelMasterStage(self, e, panel, ctx) {
  const hit = PanelMasterSlider.hitTest(
    panel, ctx.x, ctx.y, panel.x, panel.y, ctx.layout.w, ctx.layout.h, panel.minimized);
  if (!hit) return false;

  if (hit.type === 'minimize')     { panel.toggleMinimize();        syncAims(); return consume(e); }
  if (hit.type === 'pin')          { panel.togglePin();             syncAims(); return consume(e); }
  if (hit.type === 'orientToggle') { panel.toggleMinOrientation();  syncAims(); return consume(e); }
  if (hit.type === 'mixChannel')   { return consume(e); }

  if (hit.type === 'slider') {
    if (hit.isBound) {
      const kCfg = panel.config?.minimizedKnob;
      resolveVariable(kCfg.variable)?.set(hit.value);
      panel.panelMasterValue = hit.value / resolveDynamicMax(kCfg, 2);
    } else {
      panel.panelMasterValue = hit.value;
    }
    self._panelMasterDragging = true;
    self._panelMasterKnob     = false;
    self._activePanelMaster   = panel;
    return claimHard(self, e);
  }

  if (hit.type === 'knob') {
    knobDown(self, panel, ctx.y, hit);
    return claimHard(self, e);
  }
  return false;
}
