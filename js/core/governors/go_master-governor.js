// → go_master-governor.md#file
// @role: THE GLOBAL MASTER — the master channel in the DJ metaphor. Scales every per-panel master together while maintaining their ratios

export const MasterGovernor = {
  _panels: [],             // → go_master-governor.md#mastergovernor
  _baselines: new Map(),
  _value: 1.0,

register(panel) {
    this._panels.push(panel);
    this._baselines.set(panel.id, panel.panelMasterValue ?? 1.0);
    console.log(`[MasterGovernor] Registered panel: ${panel.id}`);
  },

  unregister(panelId) {
    this._panels = this._panels.filter(p => p.id !== panelId);
    this._baselines.delete(panelId);
  },

  lockRatios() {
    for (const panel of this._panels) {
      this._baselines.set(panel.id, panel.panelMasterValue ?? 1.0);
    }
    console.log(`[MasterGovernor] Ratios locked at value=${this._value.toFixed(2)}`);
  },

  setValue(v) {
    this._value = Math.max(0.0, Math.min(2.0, v));

    for (const panel of this._panels) {
      const baseline = this._baselines.get(panel.id) ?? 1.0;
      panel.panelMasterValue = baseline * this._value;
    }
  },

  reset() {
    this.setValue(1.0);
    console.log(`[MasterGovernor] Reset to 1.0x`);
  },

  get value() {
    return this._value;
  },

  get label() {
    return `${this._value.toFixed(2)}x`;
  },

  get pressure() {
    return this._value / 2.0;
  },

  get debugInfo() {
    const panels = {};
    for (const panel of this._panels) {
      const baseline = this._baselines.get(panel.id) ?? 1.0;
      panels[panel.id] = {
        baseline,
        current: panel.panelMasterValue,
        scaled: (panel.panelMasterValue).toFixed(2)
      };
    }
    return {
      value: this._value,      label: this.label,
      panels
    };
  },

  clear() {
    this._panels = [];
    this._baselines.clear();
    this._value = 1.0;
  }
};

export default MasterGovernor;