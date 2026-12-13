// → pn_refresh.md#file
// @role: the per-widget refresh clock — isDue is a pure check, markRendered is the only thing that advances it
export const REFRESH = class {
  cycleRefreshRate() {
    this.currentRateIdx = (this.currentRateIdx + 1) % this.refreshRates.length;
    this.refreshRate = this.refreshRates[this.currentRateIdx];
    return this.refreshRate;
  }

  // → pn_refresh.md#refresh
  isDue(now) {
    const rate = this.refreshRate || 100;
    return (now - this._lastRender) >= rate;
  }

  markRendered(now) {
    this._lastRender = now;
  }

  shouldRender(now) {
    return this.isDue(now);
  }
}.prototype;
