// → pm_render.md#file
// @role: render — 309 lines, the only member that draws

import { DEBUG_STATE } from '../de_state.js';
import { resolveVariable, resolveDynamicMax } from '../../core/co_governor.js';
import { SLIDER_W, SLIDER_PAD, THUMB_H, MINIMIZE_BTN_SIZE, KNOB_R, KNOB_PAD_RIGHT, ARC_START, ARC_END, _fillColor, _drawMixKnob } from './pm_metrics.js';
import { accent } from '../de_ink.js';
export const RENDER = {
  // → pm_render.md#render
  render(ctx, panel, x, y, panelW, panelH, minimized) {
    const s = DEBUG_STATE.style;

    if (minimized && panel.isMixer && panel.isMixer()) {
      // → pm_render.md#render
      const L      = this._mixerLayout(panel, x, y, panelW, panelH);
      const isVert = panel._minVertical;
      const mF     = s.minFontSize || 7;            // → pm_render.md#mf
      const drawn  = this._fluid(panel, L);         // → pm_render.md#drawn

      ctx.fillStyle = 'rgba(240,245,255,0.35)';
      ctx.font      = `${mF}px ${s.font}`;
      ctx.textAlign = isVert ? 'center' : 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(panel.title, isVert ? x + panelW / 2 : x + 6, y + 4);

      for (const c of drawn) {
        const val  = c.ch.ref.get() ?? 0;
        const frac = (val - c.ch.min) / (c.ch.max - c.ch.min);
        _drawMixKnob(ctx, c.cx, c.cy, c.r, frac, false);
        ctx.fillStyle = 'rgba(240,245,255,0.4)';
        ctx.font      = `${Math.max(5, mF - 1)}px ${s.font}`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        ctx.fillText((c.ch.label || '').slice(0, 4), c.cx, c.cy + c.r + 1);
      }

      const mv    = panel.panelMasterValue ?? 1.0;
      _drawMixKnob(ctx, L.master.cx, L.master.cy, L.master.r, Math.min(1, mv / 2), true);
      ctx.fillStyle = 'rgba(255,210,130,0.85)';
      ctx.font      = `bold ${mF}px ${s.font}`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText(`${mv.toFixed(2)}x`, L.master.cx, L.master.cy + L.master.r + 2);

      const btnSize = 12;
      const btnX    = x + panelW - btnSize - 2;
      const btnY    = y + 2;
      ctx.fillStyle = accent(0.7);
      ctx.font = `9px ${s.font}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(isVert ? '⇔' : '⇕', x + 9, y + 9);
      if (window._DebugRouter?.masterEnabled) {
        ctx.fillStyle = panel.pinned ? 'rgba(255,200,80,1)' : 'rgba(240,245,255,0.35)';
        ctx.font = `8px ${s.font}`;
        ctx.fillText('📌', btnX - btnSize - 2 + btnSize / 2, btnY + btnSize / 2);
      }
      ctx.fillStyle = accent(0.25);
      ctx.beginPath(); ctx.roundRect(btnX, btnY, btnSize, btnSize, 2); ctx.fill();
      ctx.fillStyle = 'rgba(240,245,255,0.7)';
      ctx.font = `8px ${s.font}`;
      ctx.fillText('▲', btnX + btnSize / 2, btnY + btnSize / 2);
      return;
    }

    if (minimized) {
      const kCfg     = panel.config?.minimizedKnob;
      const isRatio  = !!kCfg?.ratioVars;
      const isVar    = !!kCfg && !isRatio;
      let knobValue, knobMin, knobMax, knobLabel;
      if (isRatio) {
        knobValue = panel.panelMasterValue ?? 1.0;
        knobMin   = kCfg.min ?? 0.1;
        knobMax   = kCfg.max ?? 3.0;
        knobLabel = kCfg.label ?? 'x';
      } else if (isVar) {
        const varRef = resolveVariable(kCfg.variable);
        knobValue = varRef?.get() ?? 0;
        knobMin   = kCfg.min   ?? 0;
        knobMax   = resolveDynamicMax(kCfg, 10);
        knobLabel = kCfg.label ?? '';
      } else {
        knobValue = panel.panelMasterValue ?? 1.0;
        knobMin   = 0;
        knobMax   = 2;
        knobLabel = 'x';
      }
      const frac  = knobMax > knobMin
        ? Math.max(0, Math.min(1, (knobValue - knobMin) / (knobMax - knobMin))) : 0;
      const angle = ARC_START + frac * (ARC_END - ARC_START);
      const arcColor = (isVar || isRatio)
        ? (knobValue > 1.0 ? 'rgba(255,100,80,0.85)' : knobValue < 1.0 ? accent(0.85) : 'rgba(255,255,255,0.5)')
        : _fillColor(knobValue);
      const valStr = isRatio
        ? `${knobValue.toFixed(2)}x`
        : isVar
          ? `${Math.round(knobValue)}${knobLabel}` : `${knobValue.toFixed(2)}x`;
      const sv          = panel.summaryValue;
      const manualLabel = panel.manualLabel ?? 'AUTO';
      const isVert      = panel._minVertical;

      const _drawKnob = (kx, ky) => {
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.lineWidth = 4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(kx, ky, KNOB_R, ARC_START, ARC_END); ctx.stroke();
        ctx.strokeStyle = arcColor; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(kx, ky, KNOB_R, ARC_START, angle); ctx.stroke();
        const grad = ctx.createRadialGradient(kx-3, ky-3, 2, kx, ky, KNOB_R-2);
        grad.addColorStop(0, 'rgba(80,90,110,0.95)');
        grad.addColorStop(1, 'rgba(20,22,32,0.95)');
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(kx, ky, KNOB_R-5, 0, Math.PI*2); ctx.fill();
        const px = kx + Math.cos(angle)*(KNOB_R-8);
        const py = ky + Math.sin(angle)*(KNOB_R-8);
        ctx.strokeStyle = 'rgba(240,245,255,0.75)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(px, py); ctx.stroke();
        ctx.restore();
      };

      const _drawIcons = (btnX, btnY, btnSize, orientIcon, orientX, orientY) => {
        // → pm_render.md#drawicons
        ctx.fillStyle    = accent(0.7);
        ctx.font         = `9px ${s.font}`;
        ctx.textAlign    = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(orientIcon, orientX, orientY);
        if (window._DebugRouter?.masterEnabled) {
          ctx.fillStyle    = panel.pinned ? 'rgba(255,200,80,1)' : 'rgba(240,245,255,0.35)';
          ctx.font         = `8px ${s.font}`;
          ctx.textAlign    = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('📌', btnX - btnSize - 2 + btnSize/2, btnY + btnSize/2);
        }
        ctx.fillStyle = accent(0.25);
        ctx.beginPath();
        ctx.roundRect(btnX, btnY, btnSize, btnSize, 2);
        ctx.fill();
        ctx.fillStyle    = 'rgba(240,245,255,0.7)';
        ctx.font         = `8px ${s.font}`;
        ctx.textAlign    = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('▲', btnX + btnSize/2, btnY + btnSize/2);
        ctx.fillStyle    = 'rgba(240,245,255,0.25)';
        ctx.font         = `10px ${s.font}`;
        ctx.textAlign    = 'right';
        ctx.textBaseline = 'bottom';
        ctx.fillText('⊿', x + panelW - 2, y + panelH - 2);
      };

      if (isVert) {
        const kx = x + panelW / 2;
        const ky = y + 20 + 14 + 18 + KNOB_R;
        const btnSize = 12;
        const btnX    = x + panelW - btnSize - 2;
        const btnY    = y + 2;

        ctx.fillStyle = 'rgba(240,245,255,0.35)';
        ctx.font      = `7px ${s.font}`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        ctx.fillText(panel.title, x + panelW/2, y + 20);
        if (sv !== undefined && sv !== null) {
          ctx.fillStyle = s.accent;
          ctx.font      = `bold 11px ${s.font}`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'top';
          ctx.fillText(String(sv), x + panelW/2, y + 32);
        }
        _drawKnob(kx, ky);
        ctx.fillStyle = 'rgba(240,245,255,0.7)';
        ctx.font      = `bold 7px ${s.font}`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        ctx.fillText(valStr, kx, ky + KNOB_R + 3);
        ctx.fillStyle = manualLabel === 'MANUAL' ? 'rgba(255,180,80,0.9)' : accent(0.55);
        ctx.font      = `bold 7px ${s.font}`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        ctx.fillText(manualLabel, x + panelW/2, ky + KNOB_R + 14);
        _drawIcons(btnX, btnY, btnSize, '⇔', x + 8, btnY + btnSize/2);

      } else {
        const kx = x + panelW - KNOB_PAD_RIGHT - KNOB_R;
        const ky = y + panelH / 2;
        const btnSize = 12;
        const btnX    = x + panelW - btnSize - 2;
        const btnY    = y + 2;

        const textZoneRight = kx - KNOB_R - 4;    // → pm_render.md#textzoneright
        const textZoneLeft  = x + 4;
        const textCentreX   = (textZoneLeft + textZoneRight) / 2;

        _drawKnob(kx, ky);
        ctx.fillStyle = 'rgba(240,245,255,0.7)';
        ctx.font      = `bold 8px ${s.font}`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        ctx.fillText(valStr, kx, y + panelH - 11);
        ctx.fillStyle = 'rgba(240,245,255,0.35)';
        ctx.font      = `7px ${s.font}`;
        ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        ctx.fillText(panel.title, x + 6, y + 4);
        if (sv !== undefined && sv !== null) {
          ctx.fillStyle = s.accent;
          ctx.font      = `bold 15px ${s.font}`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.save();
          ctx.beginPath();
          ctx.rect(textZoneLeft, y, textZoneRight - textZoneLeft, panelH);
          ctx.clip();
          ctx.fillText(String(sv), textCentreX, y + panelH/2);
          ctx.restore();
        }
        ctx.save();
        ctx.beginPath();
        ctx.rect(x + 4, y, textZoneRight - x - 4, panelH);
        ctx.clip();
        ctx.fillStyle = manualLabel === 'Man' ? 'rgba(255,180,80,0.9)' : accent(0.55);
        ctx.font      = `bold 7px ${s.font}`;
        ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
        ctx.fillText(manualLabel, x + 6, y + panelH - 4);
        ctx.restore();
        _drawIcons(btnX, btnY, btnSize, '⇕', x + 8, btnY + btnSize/2);
      }

    } else {
      const kCfg      = panel.config?.minimizedKnob;
      const boundVar  = kCfg ? resolveVariable(kCfg.variable) : null;
      const sliderMin = kCfg?.min ?? 0;
      const sliderMax = resolveDynamicMax(kCfg, 2);
      const rawValue  = boundVar ? boundVar.get() : (panel.panelMasterValue ?? 1.0);
      const value     = boundVar
        ? (rawValue - sliderMin) / Math.max(1, sliderMax - sliderMin) * 2   // → pm_render.md#value
        : rawValue;

      const sliderX = x + panelW + SLIDER_PAD;
      const sliderY = y;
      const sliderH = panelH;

      const btnX = x + panelW - MINIMIZE_BTN_SIZE - 4;
      const btnY = y + 4;
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.beginPath();
      ctx.roundRect(btnX, btnY, MINIMIZE_BTN_SIZE, MINIMIZE_BTN_SIZE, 3);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.2)';
      ctx.lineWidth   = 1;
      ctx.stroke();
      ctx.fillStyle    = 'rgba(240,245,255,0.85)';
      ctx.font         = `10px ${s.font}`;
      ctx.textAlign    = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('▼', btnX + MINIMIZE_BTN_SIZE/2, btnY + MINIMIZE_BTN_SIZE/2);

      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.beginPath();
      ctx.roundRect(sliderX, sliderY, SLIDER_W, sliderH, 4);
      ctx.fill();

      const thumbY  = sliderY + sliderH - (value / 2.0) * sliderH;
      ctx.fillStyle = _fillColor(value);
      ctx.beginPath();
      ctx.roundRect(sliderX, thumbY, SLIDER_W, sliderH - (thumbY - sliderY), 4);
      ctx.fill();

      ctx.fillStyle   = panel._masterDragging
        ? 'rgba(255,255,255,0.95)' : 'rgba(240,245,255,0.85)';
      ctx.beginPath();
      ctx.roundRect(sliderX + 2, thumbY - THUMB_H/2, SLIDER_W - 4, THUMB_H, 3);
      ctx.fill();
      ctx.strokeStyle = panel._masterDragging
        ? accent(0.8) : 'rgba(255,255,255,0.3)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle    = 'rgba(240,245,255,0.9)';
      ctx.font         = `bold 10px ${s.font}`;
      ctx.textAlign    = 'center';
      ctx.textBaseline = 'middle';
      const labelStr = boundVar
        ? `${Math.round(rawValue)}/${Math.round(sliderMax)}`
        : `${value.toFixed(2)}x`;
      ctx.fillText(labelStr, sliderX + SLIDER_W/2, thumbY);
    }
  },
};
