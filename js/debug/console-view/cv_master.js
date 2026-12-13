// → cv_master.md#file
// @role: the master control. A part of ConsoleView, assembled by the barrel

export const master = {
  _masterStepBy(dir) {
    if (dir === 0) { this._captureBaseline(); this._applyMaster(); return; }   // → cv_master.md#masterstepby
    this._masterVal = Math.max(0, Math.min(2, +(this._masterVal + dir * this._masterStep).toFixed(3)));
    this._applyMaster();
  },

  _applyMaster() {
    if (this._baseline) {
      const f = this._masterVal;
      this._rows.forEach((rec, i) => {
        if (rec.isToggle) return;            // → cv_master.md#applymaster
        const base = this._baseline[i];
        if (!Number.isFinite(base)) return;
        const step = rec.step || 0.1;
        let v = Math.round((base * f) / step) * step;
        v = Math.max(rec.gov.min ?? -Infinity, Math.min(rec.gov.max ?? Infinity, v));
        rec.variable.set(Math.round(v * 100) / 100);
        this._paintRow(rec);
      });
    }
    this._paintMaster();
  },

  _paintMaster() {
    const r = this._masterVal;
    this._master.val.innerHTML = r.toFixed(2) + '&#215;';
    this._master.fill.style.height = (Math.min(1, r / 2) * 100).toFixed(1) + '%';
    this._master.el.classList.toggle('warm', r >= 0.75 && r < 1.75);
    this._master.el.classList.toggle('over', r >= 1.75);
  },

  // → cv_master.md#master
};
