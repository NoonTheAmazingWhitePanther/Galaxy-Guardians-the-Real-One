// → ai_power.md#file
// @role: THE BATTERY READING — a verb and not a line in `sim`, because battery is not a sample but a DIFFERENCE between two moments. getBattery reports whole percent, so a short window reads the same number twice and calls the app free
import { ManualOverrides } from '../../core/co_governor.js';
import { RenderPulse } from '../../core/co_render-pulse.js';
import { state } from '../../core/co_state.js';
import { _f } from './ai_util.js';

// → ai_power.md#anchor
let _anchor = null;

export const power = {
  async cmd_power(a) {
    const sub = String(a[0] || '').toLowerCase();
    if (sub === 'reset') { _anchor = null; return this._say('power anchor cleared', 'good'); }

    // → ai_power.md#cmd-power
    const nav = (typeof navigator !== 'undefined') ? navigator : {};
    const dpr = (typeof devicePixelRatio !== 'undefined') ? devicePixelRatio : 1;
    const rows = [
      `cores    ${nav.hardwareConcurrency || 'UNKNOWN'}`,
      `memory   ${nav.deviceMemory ? '~' + nav.deviceMemory + ' GB' : 'UNKNOWN'}`,
      `dpr      ${_f(dpr, 2)}`,
      `screen   ${(typeof innerWidth !== 'undefined' ? innerWidth : 0) | 0}\u00d7${(typeof innerHeight !== 'undefined' ? innerHeight : 0) | 0} css`,
      `pulse    ${(() => { try { return RenderPulse.hz + 'Hz \u00b7 ' + RenderPulse.keysOn + '/60 keys'; } catch (_) { return 'UNKNOWN'; } })()}`,
      `scale    renderScale ${ManualOverrides.get('renderScale', '(auto)')}`,
      `bodies   ${state?.bodies?.length ?? '?'}`,
    ];

    let b = null;
    try { if (typeof nav.getBattery === 'function') b = await nav.getBattery(); } catch (_) {}

    if (!b) {
      rows.push('');
      rows.push('battery  UNKNOWN \u2014 no getBattery() in this browser or context.');
      rows.push('         Firefox and Safari removed it; Chrome needs a secure');
      rows.push('         context. THE RUN IS STILL VALID; only the power line');
      rows.push('         of the declaration is missing, and it says so.');
      return this._report('POWER', rows.join('\n'));
    }

    const now   = (typeof performance !== 'undefined') ? performance.now() : Date.now();
    const level = b.level;                       // → ai_power.md#level
    const chg   = !!b.charging;

    rows.push('');
    rows.push(`battery  ${_f(level * 100, 0)}%  ${chg ? 'CHARGING' : 'on battery'}`);

    if (!_anchor) {
      _anchor = { at: now, level, charging: chg };
      rows.push('');
      rows.push('ANCHOR SET. This is T0. Run the work, then call `power` again;');
      rows.push('the second call is the one that carries a rate.');
      return this._report('POWER', rows.join('\n'));
    }

    const mins  = (now - _anchor.at) / 60000;
    const drop  = (_anchor.level - level) * 100;       // → ai_power.md#drop
    rows.push(`span     ${_f(mins, 1)} min since the anchor`);
    rows.push(`spent    ${_f(drop, 0)} percentage points`);

    if (chg || _anchor.charging) {
      rows.push('');
      rows.push('verdict  UNKNOWN \u2014 the device was on a charger for part or all');
      rows.push('         of this run. A charging battery both refills itself and');
      rows.push('         sits against the SoC as a heat source, so neither the');
      rows.push('         power line NOR the ms beside it describe the device you');
      rows.push('         are declaring for. Unplug, cool, run again.');
      return this._report('POWER', rows.join('\n'));
    }

    if (mins < 10) {
      rows.push('');
      rows.push(`verdict  UNKNOWN \u2014 ${_f(mins, 1)} min is too short a span. Level is`);
      rows.push('         reported in WHOLE PERCENT, so a run under ten minutes');
      rows.push('         divides a rounding step by a small number and calls the');
      rows.push('         result a rate. THE CHECK is long for exactly this reason.');
      return this._report('POWER', rows.join('\n'));
    }

    if (drop <= 0) {
      rows.push('');
      rows.push('verdict  UNKNOWN \u2014 level did not fall across the span. Either the');
      rows.push('         run sat inside one rounding step, or something charged it.');
      return this._report('POWER', rows.join('\n'));
    }

    const perHour = drop * 60 / mins;
    const hours   = 100 / perHour;
    rows.push('');
    rows.push(`BATTERY NEED  ${_f(perHour, 1)} %/hour at this load and these settings`);
    rows.push(`              \u2248 ${_f(hours, 1)} h from full, on this device`);
    rows.push('');
    rows.push('This is the WHOLE-RUN average and it is not one configuration \u2014');
    rows.push('THE CHECK spends its span across several. Read it as the cost of');
    rows.push('the check itself, and as the ceiling for anything lighter.');

    this._report('POWER', rows.join('\n'));
  },
};

export default power;
