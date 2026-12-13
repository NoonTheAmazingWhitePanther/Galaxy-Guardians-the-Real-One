// → de_fps-counter.md#file
// @role: THREE COUNTS, NOT ONE — vsync callbacks, paints actually delivered, and the virtual extrapolation. paint() is called from the draw block, so paintFps is measured where vsyncFps is only availability

const RING = 120;  // → de_fps-counter.md#ring
                  // → de_fps-counter.md#fpscounter

export const FpsCounter = {
  vsyncFps:       0,
  paintFps:       0,
  virtualFps:     0,
  avgVsync:       0,
  avgPaint:       0,
  avgVirtual:     0,
  minVsync:       Infinity,
  maxVsync:       0,
  frameSkip:      0,
  skipBase:       60,
  totalFrames:    0,
  totalPaints:    0,

  _ring:          new Float32Array(RING),
  _ringP:         new Float32Array(RING),
  _ringV:         new Float32Array(RING),
  _ringIdx:       0,
  _ringFull:      false,
  _frameCount:    0,
  _paintCount:    0,
  _lastTime:      0,
  _initialized:   false,

  // THE ONLY HONEST PAINT SIGNAL. Called from the draw block after the frame
  // has actually been composited, never from the rAF callback — a callback
  // that decides to skip is still a callback, and counting it is how
  // "real fps" came to read 60 while the screen was being served 15.
  paint() {
    this._paintCount++;
    this.totalPaints++;
  },

  tick(now, frameSkip, base = 60) {
    if (!this._initialized) {
      this._lastTime    = now;
      this._initialized = true;
    }

    this.frameSkip = frameSkip;
    this.skipBase  = base;
    this.totalFrames++;
    this._frameCount++;

    const elapsed = now - this._lastTime;

    // → de_fps-counter.md#tick
    if (elapsed >= 1000) {
      const vsync   = (this._frameCount * 1000) / elapsed;
      const painted = (this._paintCount * 1000) / elapsed;
      const denom   = Math.max(1, base - frameSkip);
      const virtual = vsync * base / denom;

      this.vsyncFps   = +vsync.toFixed(1);
      this.paintFps   = +painted.toFixed(1);
      this.virtualFps = +virtual.toFixed(1);

      if (vsync < this.minVsync) this.minVsync = +vsync.toFixed(1);
      if (vsync > this.maxVsync) this.maxVsync = +vsync.toFixed(1);

      this._ring[this._ringIdx]  = vsync;
      this._ringP[this._ringIdx] = painted;
      this._ringV[this._ringIdx] = virtual;
      this._ringIdx = (this._ringIdx + 1) % RING;
      if (this._ringIdx === 0) this._ringFull = true;

      const len = this._ringFull ? RING : this._ringIdx;
      let sumR = 0, sumP = 0, sumV = 0;
      for (let i = 0; i < len; i++) { sumR += this._ring[i]; sumP += this._ringP[i]; sumV += this._ringV[i]; }
      this.avgVsync   = +(sumR / len).toFixed(1);
      this.avgPaint   = +(sumP / len).toFixed(1);
      this.avgVirtual = +(sumV / len).toFixed(1);

      this._frameCount = 0;
      this._paintCount = 0;
      this._lastTime   = now;
    }
  },

  reset() {
    this.vsyncFps    = 0;
    this.paintFps    = 0;
    this.virtualFps  = 0;
    this.avgVsync    = 0;
    this.avgPaint    = 0;
    this.avgVirtual  = 0;
    this.minVsync    = Infinity;
    this.maxVsync    = 0;
    this._frameCount = 0;
    this._paintCount = 0;
    this._ringIdx    = 0;
    this._ringFull   = false;
    this._initialized = false;
  },

  get debugInfo() {
    return {
      vsync:       this.vsyncFps,
      paint:       this.paintFps,
      virtual:     this.virtualFps,
      avgVsync:    this.avgVsync,
      avgPaint:    this.avgPaint,
      avgVirtual:  this.avgVirtual,
      min:         this.minVsync === Infinity ? 0 : this.minVsync,
      max:         this.maxVsync,
      frameSkip:   this.frameSkip,
      skipBase:    this.skipBase,
      totalFrames: this.totalFrames,
      totalPaints: this.totalPaints,
      paintFraction: `${this.paintFps}/${this.vsyncFps}`,
      // → de_fps-counter.md#debuginfo
      skipFraction:   `${this.frameSkip}/${this.skipBase}`,
      renderedFraction: `${Math.max(0, this.skipBase - this.frameSkip)}/${this.skipBase}`,
      skipLabel:   this.frameSkip === 0 ? 'FULL' : `${this.frameSkip}/${this.skipBase}`,
    };
  }
};

export default FpsCounter;
