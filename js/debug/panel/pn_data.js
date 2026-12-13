// → pn_data.md#file
// @role: getData and _resolveValue — reading a value out of a path or a literal

import { DEBUG_STATE } from '../de_state.js';
// → pn_data.md#data
import { resolveVariable } from '../../core/co_governor.js';
export const DATA = class {
  getData() {
    if (this._summaryVariable) return this._summaryVariable.get();
    return {};
  }

  _resolveValue(pathOrValue, data) {
    if (typeof pathOrValue !== 'string') return pathOrValue ?? '';

    // → pn_data.md#resolvevalue
    if (pathOrValue.startsWith('data.')) {
      let obj = data;
      for (const seg of pathOrValue.slice(5).split('.')) {
        if (obj == null) return '';
        obj = obj[seg];
      }
      return obj ?? '';
    }

    if (pathOrValue.includes('.')) {
      const variable = resolveVariable(pathOrValue);
      if (!variable) return '';
      const val = variable.get();
      return val ?? '';
    }
    if (data && typeof data === 'object' && pathOrValue in data) return data[pathOrValue] ?? '';
    return pathOrValue;
  }
}.prototype;
