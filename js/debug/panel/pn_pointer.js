// → pn_pointer.md#file
// @role: pointer down/move/up and the slider write — the two-gesture surface

import { ControlRenderer, ControlType } from '../de_controls.js';
export const POINTER = class {
  handlePointerDown(x, y, layout) {
    this._dataDirty = true;    // → pn_pointer.md#handlepointerdown
    const hit = this.hitTest(x, y, layout);
    if (!hit) return false;

    this._chromeDirty = true;

    if (hit.type === 'sectionHeader') {
      this.toggleSection(hit.key);
      return true;
    }

    if (hit.type === 'button') {
      const ctrl = hit.control;
      ctrl.state.pressIdx = hit.btnIdx;

      if (ctrl.type === ControlType.RESET_BUTTON) {
        if (ctrl.variable?.set) ctrl.variable.set(0);
        console.log(`[Panel] Reset ${ctrl.config?.text || 'value'} → 0`);
        this._onManualChange();
      } else if (ctrl.isBaseSelector) {
        const btn = ctrl.config.buttons[hit.btnIdx];
        if (btn && ctrl.baseVar) {
          const newBase = Number(btn.label);
          ctrl.baseVar.set(newBase);
          ctrl.state.selectedIdx = hit.btnIdx;
          const clampKey = ctrl.config.clampVariable || 'renderFrameSkip';
          const ManualOverridesRef = window._ManualOverrides;
          if (ManualOverridesRef) {
            const current = ManualOverridesRef[clampKey]?.value ?? 0;
            if (current > newBase) {
              ManualOverridesRef.set(clampKey, newBase);
            }
          }
          this._onManualChange();
        }
      } else if (ctrl.isProfileButtons) {
        const btn = ctrl.config.buttons[hit.btnIdx];
        if (btn) {
          const GP = this._profilesFor(ctrl.config);
          if (GP) {
            if (btn.profile === null) GP.resetAll();
            else GP.applyProfile(btn.profile);
            ctrl.state.selectedIdx = hit.btnIdx;
          }
        }
      } else {
        if (hit.btnIdx === 0) { ctrl.governor.multiply(); this._onManualChange(); }
        else if (hit.btnIdx === 1) ctrl.governor.idle();
        else if (hit.btnIdx === 2) { ctrl.governor.divide(); this._onManualChange(); }
      }
      return true;
    }

    if (hit.type === 'slider') {
      const ctrl = hit.control;
      ctrl.state.dragging = true;
      this._updateSlider(ctrl, hit.frac);
      return true;
    }

    if (hit.type === 'knob') {
      const ctrl = hit.control;
      ctrl.state.dragging = true;
      ctrl.state.dragStartY = y;
      ctrl.state.dragStartValue = ctrl.variable.get();
      return true;
    }

    if (hit.type === 'dropdown') {
      const ctrl = hit.control;
      if (hit.hitType === 'button') ctrl.state.open = !ctrl.state.open;
      else if (hit.hitType === 'option') {
        const opt = ctrl.config.options[hit.idx];
        const value = typeof opt === 'object' ? opt.value : opt;
        ctrl.variable.set(value);
        ctrl.state.value = value;
        ctrl.state.open = false;
        this._onManualChange();
      }
      return true;
    }

    if (hit.type === 'checkbox') {
      const ctrl = hit.control;
      let newValue;
      if (ctrl.numeric) {
        const cur  = ctrl.variable.get();
        const isOn = (cur === true || Number(cur) >= 0.5);
        newValue   = isOn ? ctrl.offValue : ctrl.onValue;
      } else {
        newValue = !ctrl.variable.get();
      }
      ctrl.variable.set(newValue);
      ctrl.state.value = newValue;
      this._onManualChange();
      return true;
    }

    if (hit.type === 'color') {
      const ctrl = hit.control;
      if (hit.hitType === 'swatch') ctrl.state.open = !ctrl.state.open;
      else if (hit.hitType === 'color') {
        const palette = ctrl.config.palette || ['#ffffff', '#000000', '#ff0000'];
        const color = palette[hit.idx];
        ctrl.variable.set(color);
        ctrl.state.value = color;
        ctrl.state.open = false;
        this._onManualChange();
      }
      return true;
    }

    return false;
  }

  handlePointerMove(x, y, layout) {
    this._dataDirty = true;    // → pn_pointer.md#handlepointermove
    let changed = false;
    const scrollY = layout.scrollOffset ?? 0;
    const lx = x - this.x;
    const ly = (y - this.y) + scrollY;
    for (const ctrl of layout.controls) {
      if (ctrl.type === ControlType.BUTTON) {
        const hit = ControlRenderer.hitTest(ctrl, lx, ly, ctrl.bounds);
        if (ctrl.state.hoverIdx !== (hit ? hit.btnIdx : -1)) {
          ctrl.state.hoverIdx = hit ? hit.btnIdx : -1;
          changed = true;
        }
      } else if (ctrl.type === ControlType.DROPDOWN) {
        const hit = ControlRenderer.hitTest(ctrl, lx, ly, ctrl.bounds);
        const newHover = !!hit;
        const newIdx = hit?.type === 'option' ? hit.idx : -1;
        if (ctrl.state.hover !== newHover || ctrl.state.hoverIdx !== newIdx) {
          ctrl.state.hover = newHover;
          ctrl.state.hoverIdx = newIdx;
          changed = true;
        }
      } else if (ctrl.type === ControlType.COLOR_PICKER) {
        const hit = ControlRenderer.hitTest(ctrl, lx, ly, ctrl.bounds);
        const newHover = !!hit;
        const newIdx = hit?.type === 'color' ? hit.idx : -1;
        if (ctrl.state.hover !== newHover || ctrl.state.hoverIdx !== newIdx) {
          ctrl.state.hover = newHover;
          ctrl.state.hoverIdx = newIdx;
          changed = true;
        }
      } else {
        const hit = ControlRenderer.hitTest(ctrl, lx, ly, ctrl.bounds);
        if (ctrl.state.hover !== !!hit) {
          ctrl.state.hover = !!hit;
          changed = true;
        }
      }
    }

    if (changed) this._chromeDirty = true;

    for (const ctrl of layout.controls) {
      if (ctrl.type === ControlType.SLIDER && ctrl.state.dragging) {
        const frac = (x - this.x - ctrl.bounds.x) / ctrl.bounds.w;
        this._updateSlider(ctrl, Math.max(0, Math.min(1, frac)));
        this._chromeDirty = true;
        return true;
      }
      if (ctrl.type === ControlType.KNOB && ctrl.state.dragging) {
        const dy = ctrl.state.dragStartY - y;
        const range = ctrl.config.max - ctrl.config.min;
        const step = ctrl.config.step || 1;
        const delta = (dy / 100) * range;
        const newValue = ctrl.state.dragStartValue + delta;
        const snapped = Math.round(newValue / step) * step;
        ctrl.variable.set(Math.max(ctrl.config.min, Math.min(ctrl.config.max, snapped)));
        this._onManualChange();
        this._chromeDirty = true;
        return true;
      }
    }

    return false;
  }

  handlePointerUp(x, y, layout) {
    this._dataDirty = true;    // → pn_pointer.md#handlepointerup
    for (const ctrl of layout.controls) {
      if (ctrl.type === ControlType.BUTTON) ctrl.state.pressIdx = -1;
      else ctrl.state.dragging = false;
    }
    this._chromeDirty = true;
    return false;
  }

  _updateSlider(ctrl, frac) {
    const { min, max, step } = ctrl.config;
    const raw = min + frac * (max - min);
    const snapped = Math.round(raw / step) * step;
    ctrl.variable.set(Math.max(min, Math.min(max, snapped)));
    this._onManualChange();
  }
}.prototype;
