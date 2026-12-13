// → go_gui-governor.md#file
// @role: reserve the frame budget for the interface — while tuning, physics is just heat. This starves the simulation so the time goes to GUI and input instead
import { ManualOverrides } from '../co_governor.js';

const CANVAS_EVERY_HALT = 6;    // → go_gui-governor.md#canvas-every-halt

export const GuiGovernor = {
  MODES: ['OFF', 'SLOW', 'PAUSE', 'HALT'],
  _cf: 0,

  get mode()       { return Math.max(0, Math.min(3, Math.round(ManualOverrides.get('guiGovMode', 0)))); },
  get slowFactor() { return Math.max(0.02, Math.min(1, ManualOverrides.get('guiGovSlowFactor', 0.15))); },

  // → go_gui-governor.md#guigovernor
  get simRate() { const m = this.mode; return m === 0 ? 1 : m === 1 ? this.slowFactor : 0; },
  get paused()  { return this.mode >= 2; },

  shouldRenderCanvas() {
    if (this.mode !== 3) return true;
    this._cf++;
    return (this._cf % CANVAS_EVERY_HALT) === 0;
  },

  get label() { return this.MODES[this.mode]; },

  get debugInfo() {
    const m = this.mode;
    return {
      mode: this.label,
      sim:  m === 0 ? 'live' : m === 1 ? `slow ${Math.round(this.slowFactor * 100)}%` : 'held',
      gui:  m === 3 ? 'focus · canvas ~10fps' : 'full speed',
      work: m === 0 ? 'running' : m === 1 ? 'working (slow)' : 'held · gui live',
    };
  },
};

export default GuiGovernor;
