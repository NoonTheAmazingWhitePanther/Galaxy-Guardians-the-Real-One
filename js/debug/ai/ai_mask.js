// → ai_mask.md#file
// @role: THE RESKIP READING — ADAPT, M1 and RED shipped reachable only from the piano footer, so a thumb could drive them and a recipe could not. The same fault as queOpsPostLane in a different costume
import { RenderPulse } from '../../core/co_render-pulse.js';
import { PulseAdapt } from '../../core/render-pulse/rp_adapt.js';
import { AutoM1 } from '../../core/render-pulse/rp_auto-m1.js';
import { Red } from '../../core/render-pulse/rp_red.js';
import { _n, _f } from './ai_util.js';

// → ai_mask.md#method
function _method() {
  if (PulseAdapt.isOn) return 'ADAPT';
  if (AutoM1.isOn)     return 'M1';
  return 'HAND';
}

export const mask = {
  cmd_mask(a) {
    const sub = String(a[0] || '').toLowerCase();

    // → ai_mask.md#cmd-mask
    if (sub) {
      if (sub === 'off') {
        PulseAdapt.disable(); AutoM1.disable(); Red.disable();
        RenderPulse.allKeysOn();
        this._say('mask \u2192 OFF \u00b7 60/60 \u00b7 no controller', 'good');
        return this._maskRead('after off');
      }
      if (sub === 'all') {
        PulseAdapt.disable(); AutoM1.disable();
        RenderPulse.allKeysOn();
        return this._maskRead('after all');
      }
      if (sub === 'nth') {
        const n = Math.max(1, Math.min(60, _n(a[1], 2) | 0));
        PulseAdapt.disable(); AutoM1.disable();
        RenderPulse.everyNth(n);
        return this._maskRead(`after nth ${n}`);
      }
      if (sub === 'adapt') {
        AutoM1.disable(); PulseAdapt.enable();
        return this._maskRead('after adapt');
      }
      if (sub === 'm1') {
        PulseAdapt.disable(); AutoM1.enable();
        return this._maskRead('after m1');
      }
      if (sub === 'red') {
        const sp = Math.max(1, Math.min(4, _n(a[1], 1) | 0));
        Red.enable(sp);
        return this._maskRead(`after red ${sp}`);
      }
      return this._say(
        'usage: mask [off|all|nth <n>|adapt|m1|red <1-4>]  \u2014 no argument reads it',
        'bad');
    }

    return this._maskRead('read');
  },

  // → ai_mask.md#mask
  _maskRead(why) {
    let keysOn = 60, hz = 60, missed = 0, rev = 0;
    try {
      keysOn = RenderPulse.keysOn;
      hz     = RenderPulse.hz;
      missed = RenderPulse.beatsMissed;
      rev    = RenderPulse.maskRev;
    } catch (e) {
      return this._say('! render pulse unreachable: ' + (e?.message || e), 'bad');
    }

    const skipPct = (60 - keysOn) / 60 * 100;
    const askFps  = hz * keysOn / 60;

    const rows = [
      `why      ${why}`,
      `method   ${_method()}${Red.isOn ? ` + RED\u00b7${Red.spacing}` : ''}`,
      `keys     ${keysOn}/60`,
      `RESKIP   ${_f(skipPct, 1)}%  \u2190 the number this run exists to declare`,
      `asking   ${_f(askFps, 1)} fps  (pulse ${hz}Hz \u00d7 ${keysOn}/60)`,
      `missed   ${missed} beats consumed by the last painted frame`,
      `maskRev  ${rev} real mask writes since boot`,
    ];

    if (PulseAdapt.isOn) {
      const s = PulseAdapt.lastSample;
      rows.push(`ADAPT    stride ${PulseAdapt.stride} \u00b7 window ${PulseAdapt.window}`
              + (s ? ` \u00b7 last ${JSON.stringify(s)}` : ' \u00b7 no phase closed yet'));
    }
    if (AutoM1.isOn) {
      const s = AutoM1.lastSample;
      rows.push(`M1       ceiling ${AutoM1.ceiling}`
              + (s ? ` \u00b7 last ${JSON.stringify(s)}` : ' \u00b7 no phase closed yet'));
    }
    if (Red.isOn) {
      let d = null; try { d = Red.debugInfo; } catch (_) {}
      rows.push(`RED      holds ${Red.held} \u00b7 churn ${Red.churn}`
              + (d ? ` \u00b7 released ${d.released}` : ''));
      // → ai_mask.md#maskread
      if (d && d.released > 3) {
        rows.push('         \u26a0 released > 3 \u2014 RED is fighting a method, not assisting one');
      }
    }

    if ((PulseAdapt.isOn && !PulseAdapt.lastSample) || (AutoM1.isOn && !AutoM1.lastSample)) {
      rows.push('');
      rows.push('NOT SETTLED \u2014 no phase has closed. This is the STARTING mask,');
      rows.push('not what the controller converges to. Measure, then read again.');
    }

    this._report('MASK', rows.join('\n'));
  },
};

export default mask;
