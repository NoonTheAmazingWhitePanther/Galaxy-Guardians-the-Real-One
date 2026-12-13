// → fp_actions.md#file
// @role: THE PIANO VERBS — one table from an action string to the thing it does, and one table from an action string to whether it is lit

import { PulseAdapt } from '../../core/render-pulse/rp_adapt.js';
import { AutoM1 } from '../../core/render-pulse/rp_auto-m1.js';
import { Red } from '../../core/render-pulse/rp_red.js';
import { PulseCheckup } from '../../core/render-pulse/rp_checkup.js';
import { AlphaPlay } from '../../rendering/re_alpha-play.js';
import { Partial } from '../../rendering/re_partial.js';
import { ManualOverrides } from '../../core/co_governor.js';
import { RenderPulse } from '../../core/co_render-pulse.js';
import { PS, invalidate } from './fp_state.js';
import { applyPreset, setSubDiv, subDiv } from './fp_temporal.js';
import { isAuto, isUncapped, screenRate, setScreenHz, setUncapped, toggleAuto } from './fp_screen.js';

export function litOf(act) {
  if (!act) return false;
  if (act === 'adapt') return PulseAdapt.isOn;
  if (act === 'm1')    return AutoM1.isOn;
  if (act === 'even')  return Red.isOn && Red.even;
  if (act === 'all')   return PS.mode === 'fixed' && PS.allOn;
  if (act === 'hzAuto') return isAuto();
  if (act === 'hzInf')       return isUncapped();
  if (act.startsWith('hz'))  return !isAuto() && !isUncapped() && screenRate() === Number(act.slice(2));
  if (act.startsWith('sub')) return subDiv() === Number(act.slice(3));
  if (act.startsWith('ord')) return Partial.order === Number(act.slice(3));
  if (/^a\d+$/.test(act))    return AlphaPlay.raw === Number(act.slice(1));
  if (act.startsWith('red')) return Red.isOn && !Red.even && Red.spacing === Number(act.slice(3));
  return false;
}

export function executeAction(act) {
  if (!act) return;
  if (act === 'hzAuto') { toggleAuto(); invalidate(); return; }
  if (act === 'adapt')  { AutoM1.disable(); Red.disable(); PulseAdapt.toggle(); invalidate(); return; }
  if (act === 'm1')     { PulseAdapt.disable(); Red.disable(); AutoM1.toggle(); invalidate(); return; }
  if (act === 'even')   {
    PulseAdapt.disable(); AutoM1.disable();
    if (!Red.isOn || !Red.even) Red.enable(1);
    Red.setEven(true); invalidate(); return;
  }
  if (act.startsWith('red')) {
    PulseAdapt.disable(); AutoM1.disable();
    Red.enable(Number(act.slice(3))); Red.setEven(false); invalidate(); return;
  }
  if (act === 'hzInf') { setUncapped(); invalidate(); return; }
  if (act.startsWith('hz')) {
    // → fp_actions.md#hz
    // EVERY KEY IS PRESSABLE. This used to `if (isOverReal(v)) return;` — a
    // silent refusal, with no feedback, on the exact keys worth pressing. Over-
    // panel is now a state you can enter and read, not a state you are kept out
    // of. The header shows ask-vs-real whenever they differ.
    setScreenHz(Number(act.slice(2))); invalidate(); return;
  }
  if (act.startsWith('sub'))     { setSubDiv(Number(act.slice(3))); return; }
  // → fp_actions.md#order
  // ONE WRITE, THROUGH THE DECLARED KNOB. The Piano never reaches into Partial
  // and sets a field; the renderer never imports the Piano. The knob is the
  // only thing both of them touch.
  if (act.startsWith('ord'))     { ManualOverrides.set('partialOrder', Number(act.slice(3))); invalidate(); return; }
  if (/^a\d+$/.test(act))        { AlphaPlay.set(Number(act.slice(1))); invalidate(); return; }
  if (act === 'all')             { PulseAdapt.disable(); AutoM1.disable(); applyPreset(screenRate(), 'fixed'); return; }
  if (act.startsWith('fixed'))   { PulseAdapt.disable(); AutoM1.disable(); applyPreset(RenderPulse.slots / Number(act.slice(5)), 'fixed'); return; }
}

// → fp_actions.md#fillfromdrag
// THE TRACK IS THE WHOLE LEGAL RANGE, 1..fillMax, and fillMax moves with the
// region count. A track that kept a fixed scale would let the handle sit past
// the cap and read a value the renderer clamps away — the drawn position and
// the live value must be the same number or the slider is a decoration.
export function setFillFromDrag(rect, px) {
  const max = Partial.fillMax;
  const t = Math.max(0, Math.min(1, (px - rect.trackX) / Math.max(1, rect.trackW)));
  ManualOverrides.set('partialFill', 1 + Math.round(t * (max - 1)));
  invalidate();
}

// → fp_actions.md#alphafromtap
// THE WHOLE TRACK IS 1..255 and the low end is where the interesting values
// live, so the map is squared: half the travel reaches 64, not 128. A linear
// track would spend 75% of its width on differences the eye cannot separate.
export function setAlphaFromDrag(rect, px) {
  const t = Math.max(0, Math.min(1, (px - rect.x) / rect.w));
  AlphaPlay.set(1 + Math.round(t * t * 254));
  invalidate();
}

export function alphaT() {
  return Math.sqrt(Math.max(0, (AlphaPlay.raw - 1) / 254));
}

export function setCheckupFromTap(rect, px) {
  const t = Math.max(0, Math.min(1, (px - rect.x) / rect.w));
  PulseCheckup.setHz(Math.round(1 + t * (RenderPulse.slots - 1)));
  invalidate();
}
