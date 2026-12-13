// → pn_summary.md#file
// @role: the five summary accessors, plus which profile set a row drives

import { resolveVariable } from '../../core/co_governor.js';
export const SUMMARY = class {
  get summaryValue() {
    // → pn_summary.md#summaryvalue
    if (this.config.summaryFormat === 'xyz3') {
      const refs = this.config.summaryFormatVars || [];
      const parts = refs.map(path => {
        const ref = resolveVariable(path);
        const v = ref?.get();
        if (typeof v === 'number') return Number.isInteger(v) ? String(v) : v.toFixed(1);
        return String(v ?? '?');
      });
      return parts.join(', ');
    }

    if (!this._summaryVariable) return '?';
    const v = this._summaryVariable.get();
    if (typeof v === 'number') {
      return Number.isInteger(v) ? String(v) : v.toFixed(2);
    }
    return String(v ?? '?');
  }

  get summaryLabel() {
    return this.config.summaryLabel || this.title;
  }

  // → pn_summary.md#summary
  get isManual() {
    return this._controls.some(c => c.governor?.isManual === true);
  }

  get manualLabel() {
    return this.isManual ? 'Man' : 'Auto';
  }

  get summaryExtra() {
    if (!this.config.summaryExtra) return null;
    const ref = resolveVariable(this.config.summaryExtra);
    if (!ref) return null;
    const v = ref.get();
    return v !== undefined && v !== null ? String(v) : null;
  }

  _profilesFor(config) {
    return (config && config.profileTarget === 'trails')
      ? window._TrailProfiles
      : window._GovernorProfiles;
  }

  _getActiveProfileIdx(line) {
    const GP = this._profilesFor(line);
    if (!GP) return -1;
    const active = GP.activeProfile;
    return line.buttons.findIndex(b => b.profile === active);
  }
}.prototype;
