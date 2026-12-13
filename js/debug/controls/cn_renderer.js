// → cn_renderer.md#file
// @role: ControlRenderer — the switch. The ONE place that knows which type maps to which control, so a new control is one line here

import { ControlType } from './cn_type.js';
import { ButtonControl } from './cn_button.js';
import { WideButtonControl } from './cn_wide-button.js';
import { ResetButtonControl } from './cn_reset-button.js';
import { SliderControl } from './cn_slider.js';
import { KnobControl } from './cn_knob.js';
import { DropdownControl } from './cn_dropdown.js';
import { CheckboxControl } from './cn_checkbox.js';
import { ColorPickerControl } from './cn_color.js';
// → cn_renderer.md#controlrenderer
export const ControlRenderer = {
  render(ctx, control, x, y, w, h, state) {
    switch (control.type) {
      case ControlType.BUTTON:       ButtonControl.render(ctx, control, x, y, w, h, state); break;
      case ControlType.WIDE_BUTTON:  WideButtonControl.render(ctx, control, x, y, w, h, state); break;
      case ControlType.RESET_BUTTON: ResetButtonControl.render(ctx, control, x, y, w, h, state); break;
      case ControlType.SLIDER:       SliderControl.render(ctx, control, x, y, w, h, state); break;
      case ControlType.KNOB:         KnobControl.render(ctx, control, x, y, w, h, state); break;
      case ControlType.DROPDOWN:     DropdownControl.render(ctx, control, x, y, w, h, state); break;
      case ControlType.CHECKBOX:     CheckboxControl.render(ctx, control, x, y, w, h, state); break;
      case ControlType.COLOR_PICKER: ColorPickerControl.render(ctx, control, x, y, w, h, state); break;
      default: console.warn('[ControlRenderer] Unknown control type:', control.type);
    }
  },

  hitTest(control, x, y, bounds) {
    switch (control.type) {
      case ControlType.BUTTON:       return ButtonControl.hitTest(control, x, y, bounds);
      case ControlType.WIDE_BUTTON:  return WideButtonControl.hitTest(control, x, y, bounds);
      case ControlType.RESET_BUTTON: return ResetButtonControl.hitTest(control, x, y, bounds);
      case ControlType.SLIDER:       return SliderControl.hitTest(control, x, y, bounds);
      case ControlType.KNOB:         return KnobControl.hitTest(control, x, y, bounds);
      case ControlType.DROPDOWN:     return DropdownControl.hitTest(control, x, y, bounds);
      case ControlType.CHECKBOX:     return CheckboxControl.hitTest(control, x, y, bounds);
      case ControlType.COLOR_PICKER: return ColorPickerControl.hitTest(control, x, y, bounds);
      default: return null;
    }
  },

  getBounds(control, x, y, w) {
    switch (control.type) {
      case ControlType.BUTTON:       return ButtonControl.getBounds(control, x, y);
      case ControlType.WIDE_BUTTON:  return WideButtonControl.getBounds(control, x, y, w);
      case ControlType.RESET_BUTTON: return ResetButtonControl.getBounds(control, x, y, w);
      case ControlType.SLIDER:       return SliderControl.getBounds(control, x, y, w);
      case ControlType.KNOB:         return KnobControl.getBounds(control, x, y);
      case ControlType.DROPDOWN:     return DropdownControl.getBounds(control, x, y, w);
      case ControlType.CHECKBOX:     return CheckboxControl.getBounds(control, x, y);
      case ControlType.COLOR_PICKER: return ColorPickerControl.getBounds(control, x, y);
      default: return { x, y, w: 0, h: 0 };
    }
  }
};
