// → de_stats.md#file
// @role: engine telemetry as rolling ring buffers — a live number AND a short history. LAZY: a metric's buffer is allocated on first push, so nothing nobody feeds costs anything

const CAP = 180;    // → de_stats.md#cap

class Ring {
  constructor(cap = CAP) {
    this.buf = new Float32Array(cap);
    this.cap = cap;
    this.head = 0;       // → de_stats.md#constructor
    this.len = 0;
  }
  push(v) {
    if (!Number.isFinite(v)) return;
    this.buf[this.head] = v;
    this.head = (this.head + 1) % this.cap;
    if (this.len < this.cap) this.len++;
  }
  get cur() { return this.len ? this.buf[(this.head - 1 + this.cap) % this.cap] : 0; }
  // → de_stats.md#ring
  series() {
    const out = new Array(this.len);
    const start = (this.head - this.len + this.cap) % this.cap;
    for (let i = 0; i < this.len; i++) out[i] = this.buf[(start + i) % this.cap];
    return out;
  }
  summary() {
    if (!this.len) return { cur: 0, min: 0, max: 0, avg: 0 };
    let mn = Infinity, mx = -Infinity, sum = 0;
    const start = (this.head - this.len + this.cap) % this.cap;
    for (let i = 0; i < this.len; i++) {
      const v = this.buf[(start + i) % this.cap];
      if (v < mn) mn = v;
      if (v > mx) mx = v;
      sum += v;
    }
    return { cur: this.cur, min: mn, max: mx, avg: sum / this.len };
  }
}

export const Stats = {
  _rings: new Map(),         // → de_stats.md#stats
  _lastTick: 0,

  ring(name) {
    let r = this._rings.get(name);
    if (!r) { r = new Ring(); this._rings.set(name, r); }
    return r;
  },

  push(name, value) { this.ring(name).push(value); },

  tick(now) {
    if (this._lastTick) {
      const ms = now - this._lastTick;
      // → de_stats.md#tick
      if (ms > 0 && ms < 1000) {
        this.push('frameMs', ms);
        this.push('fps', 1000 / ms);
      }
    }
    this._lastTick = now;
  },

  series(name) { return this._rings.has(name) ? this._rings.get(name).series() : []; },

  summary(name) {
    return this._rings.has(name) ? this._rings.get(name).summary()
                                 : { cur: 0, min: 0, max: 0, avg: 0 };
  },

  get debugInfo() {
    const f = this.summary('fps');
    const m = this.summary('frameMs');
    const r1 = (x) => Math.round(x);
    return {
      fps: r1(f.cur), fpsAvg: r1(f.avg), fpsMin: r1(f.min), fpsMax: r1(f.max),
      frameMs: f.cur ? m.cur : 0, frameMsAvg: m.avg, frameMsMin: m.min, frameMsMax: m.max,
      tracked: this._rings.size,
    };
  },

  drawSparkline(ctx, x, y, w, h, series, opts = {}) {
    const n = series.length;
    if (n < 2) return;
    let mn = opts.min, mx = opts.max;
    if (mn == null || mx == null) {
      mn = Infinity; mx = -Infinity;
      for (const v of series) { if (v < mn) mn = v; if (v > mx) mx = v; }
    }
    const span = (mx - mn) || 1;
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const px = x + (i / (n - 1)) * w;
      const py = y + h - ((series[i] - mn) / span) * h;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = opts.color || 'rgba(120,220,255,0.9)';
    ctx.lineWidth = opts.lineWidth || 1;
    ctx.stroke();
    ctx.restore();
  },
};

export default Stats;
