// → gv_cache.md#file
// @role: CacheGov — how much spare frame time FutureCache may spend precomputing. A budget, not a skip gate

import { ManualOverrides } from './gv_overrides.js';
// → gv_cache.md#cachegov
export const CacheGov = {
  get enabled() {
    return ManualOverrides.get('cacheEnabled', 1) !== 0;
  },

  AUTO_MIN: 1,
  AUTO_MAX: 4096,
  _autoTarget: 1000,

  reportFill(budgetLimited) {
    // → gv_cache.md#reportfill
    if (ManualOverrides.isManual('cacheTargetAhead')) return;
    if (budgetLimited) {
      this._autoTarget = Math.max(this.AUTO_MIN, Math.floor(this._autoTarget / 2));
    } else {
      this._autoTarget = Math.min(this.AUTO_MAX, this._autoTarget + 16);
    }
  },

  get targetAhead() {
    if (ManualOverrides.isManual('cacheTargetAhead')) {
      return ManualOverrides.get('cacheTargetAhead', this._autoTarget);
    }
    return this._autoTarget;
  },

  get msBudget() {
    return ManualOverrides.get('cacheMsBudget', 2.0);
  },

  get label() {
    const manual = ManualOverrides.isManual('cacheEnabled')
      || ManualOverrides.isManual('cacheTargetAhead')
      || ManualOverrides.isManual('cacheMsBudget');
    return manual ? 'MANUAL' : 'AUTO';
  }
};
