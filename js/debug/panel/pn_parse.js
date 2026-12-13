// → pn_parse.md#file
// @role: _parseLines — the panel JSON row spec becomes live control objects

import { resolveVariable, Governor } from '../../core/co_governor.js';
import { ControlType } from '../de_controls.js';
import { ALLOW_INLINE_NUDGE } from './pn_flags.js';
export const PARSE = class {
  _parseLines(lines) {
    for (const line of lines) {
      if (line.type === 'buttons') {
        // → pn_parse.md#parselines
        const _labels = line.buttons || ['✕', '=', '÷'];
        if (!ALLOW_INLINE_NUDGE && _labels.length === 3 && _labels[1] === '=') continue;

        const variable = resolveVariable(line.variable);
        if (!variable) {
          console.warn(`[Panel ${this.id}] Variable not found: ${line.variable}`);
          continue;
        }
        const governor = new Governor(variable, line.governor || {});
        this._controls.push({
          type: ControlType.BUTTON,
          config: line,
          labels: _labels,
          governor,
          variable,
          state: { hoverIdx: -1, pressIdx: -1 }
        });
      } else if (line.type === 'resetButton') {
        const variable = resolveVariable(line.variable);
        this._controls.push({
          type:           ControlType.RESET_BUTTON,
          config:         line,
          variable,
          governor:       null,
          state:          { hoverIdx: -1, pressIdx: -1 }
        });
      } else if (line.type === 'profileButtons') {
        const isBaseSelector = !!line.isBaseSelector;
        const baseVar = isBaseSelector ? resolveVariable(line.variable) : null;
        const selectedIdx = isBaseSelector
          ? line.buttons.findIndex(b => Number(b.label) === baseVar?.get())
          : this._getActiveProfileIdx(line);

        this._controls.push({
          type:             ControlType.WIDE_BUTTON,
          config:           line,
          labels:           line.buttons.map(b => b.label),
          isProfileButtons: !isBaseSelector,
          isBaseSelector,
          baseVar,
          variable:         { get: () => null, set: () => {} },
          governor:         null,
          state:            { hoverIdx: -1, pressIdx: -1, selectedIdx }
        });
      } else if (line.type === 'knob') {
        const variable = resolveVariable(line.variable);
        if (!variable) continue;
        this._controls.push({
          type: ControlType.KNOB,
          config: line,
          min: line.min,
          max: line.max,
          step: line.step ?? 1,
          variable,
          state: { hover: false, dragging: false, dragStartY: 0, dragStartValue: 0, value: variable.get() }
        });
      } else if (line.type === 'dropdown') {
        const variable = resolveVariable(line.variable);
        if (!variable) continue;
        this._controls.push({
          type: ControlType.DROPDOWN,
          config: line,
          options: line.options || [],
          variable,
          state: { hover: false, open: false, hoverIdx: -1, value: variable.get() }
        });
      } else if (line.type === 'checkbox') {
        const variable = resolveVariable(line.variable);
        if (!variable) continue;
        this._controls.push({
          type: ControlType.CHECKBOX,
          config: line,
          variable,
          state: { hover: false, value: variable.get() }
        });
      } else if (line.type === 'toggle') {
        const variable = resolveVariable(line.variable);
        if (!variable) continue;
        this._controls.push({
          type: ControlType.CHECKBOX,
          config: line,
          variable,
          numeric: true,
          onValue: line.onValue ?? 1,
          offValue: line.offValue ?? 0,
          state: { hover: false, value: variable.get() }
        });
      } else if (line.type === 'color') {
        const variable = resolveVariable(line.variable);
        if (!variable) continue;
        this._controls.push({
          type: ControlType.COLOR_PICKER,
          config: line,
          palette: line.palette,
          variable,
          state: { hover: false, open: false, hoverIdx: -1, value: variable.get() }
        });
      }
    }
  }
}.prototype;
