// → re_pixel-verse.md#file
// @role: THE PIXEL VERSE — a buffer this engine owns and uploads once per frame, PS1-style. THE ONE RULE: never getImageData, because a readback stalls the pipeline for tens of milliseconds on a phone

export const makeLut = (fn) => {
  const t = new Uint8ClampedArray(256);
  for (let i = 0; i < 256; i++) t[i] = fn(i);
  return t;
};

export class PixelVerse {
  // → re_pixel-verse.md#pixelverse
  constructor(w, h) {
    this.w = w | 0;
    this.h = h | 0;
    // → re_pixel-verse.md#constructor
    this.imageData = new ImageData(this.w, this.h);
    this.bytes = this.imageData.data;
    this.px = new Uint32Array(this.bytes.buffer);
    this._resetDirty();
  }

  _resetDirty() { this._dx0 = this.w; this._dy0 = this.h; this._dx1 = -1; this._dy1 = -1; }
  get isDirty() { return this._dx1 >= this._dx0 && this._dy1 >= this._dy0; }

  markDirty(x, y, w, h) {
    const x0 = Math.max(0, x | 0), y0 = Math.max(0, y | 0);
    const x1 = Math.min(this.w - 1, (x + w - 1) | 0), y1 = Math.min(this.h - 1, (y + h - 1) | 0);
    if (x1 < x0 || y1 < y0) return;
    if (x0 < this._dx0) this._dx0 = x0;
    if (y0 < this._dy0) this._dy0 = y0;
    if (x1 > this._dx1) this._dx1 = x1;
    if (y1 > this._dy1) this._dy1 = y1;
  }

  markAllDirty() { this._dx0 = 0; this._dy0 = 0; this._dx1 = this.w - 1; this._dy1 = this.h - 1; }

  clear(packed = 0) {
    this.px.fill(packed);
    this.markAllDirty();
  }

  clearRect(x, y, w, h, packed = 0) {
    const x0 = Math.max(0, x | 0), y0 = Math.max(0, y | 0);
    const x1 = Math.min(this.w, (x + w) | 0), y1 = Math.min(this.h, (y + h) | 0);
    if (x1 <= x0 || y1 <= y0) return;
    for (let r = y0; r < y1; r++) this.px.fill(packed, r * this.w + x0, r * this.w + x1);
    this.markDirty(x0, y0, x1 - x0, y1 - y0);
  }

  static pack(r, g, b, a = 255) { return ((a << 24) | (b << 16) | (g << 8) | r) >>> 0; }

  stamp(sprite, dx, dy) {
    const { w: sw, h: sh, px: spx } = sprite;
    let x0 = dx | 0, y0 = dy | 0;
    // → re_pixel-verse.md#stamp
    const cx0 = Math.max(0, x0), cy0 = Math.max(0, y0);
    const cx1 = Math.min(this.w, x0 + sw), cy1 = Math.min(this.h, y0 + sh);
    if (cx1 <= cx0 || cy1 <= cy0) return false;
    const cw = cx1 - cx0;
    for (let r = cy0; r < cy1; r++) {
      const sRow = (r - y0) * sw + (cx0 - x0);
      this.px.set(spx.subarray(sRow, sRow + cw), r * this.w + cx0);
    }
    this.markDirty(cx0, cy0, cw, cy1 - cy0);
    return true;
  }

  blend(sprite, dx, dy) {
    const { w: sw, h: sh, px: spx } = sprite;
    const sBytes = new Uint8ClampedArray(spx.buffer);
    const x0 = dx | 0, y0 = dy | 0;
    const cx0 = Math.max(0, x0), cy0 = Math.max(0, y0);
    const cx1 = Math.min(this.w, x0 + sw), cy1 = Math.min(this.h, y0 + sh);
    if (cx1 <= cx0 || cy1 <= cy0) return false;
    const d = this.bytes;
    for (let r = cy0; r < cy1; r++) {
      let di = (r * this.w + cx0) * 4;
      let si = ((r - y0) * sw + (cx0 - x0)) * 4;
      for (let c = cx0; c < cx1; c++, di += 4, si += 4) {
        const a = sBytes[si + 3];
        if (a === 0) continue;                     // → re_pixel-verse.md#blend
        if (a === 255) {
          d[di] = sBytes[si]; d[di + 1] = sBytes[si + 1];
          d[di + 2] = sBytes[si + 2]; d[di + 3] = 255;
          continue;
        }
        const ia = 255 - a;
        d[di]     = (sBytes[si]     * a + d[di]     * ia) / 255;
        d[di + 1] = (sBytes[si + 1] * a + d[di + 1] * ia) / 255;
        d[di + 2] = (sBytes[si + 2] * a + d[di + 2] * ia) / 255;
        d[di + 3] = a + d[di + 3] * ia / 255;
      }
    }
    this.markDirty(cx0, cy0, cx1 - cx0, cy1 - cy0);
    return true;
  }

  move(sx, sy, w, h, dx, dy) {
    const down = dy > sy;
    for (let i = 0; i < h; i++) {
      const r = down ? h - 1 - i : i;
      const sr = sy + r, dr = dy + r;
      if (sr < 0 || sr >= this.h || dr < 0 || dr >= this.h) continue;
      const s0 = sr * this.w + sx;
      this.px.copyWithin(dr * this.w + dx, s0, s0 + w);
    }
    this.markDirty(sx, sy, w, h);
    this.markDirty(dx, dy, w, h);
  }

  applyLut(lut, channel, x = 0, y = 0, w = this.w, h = this.h) {
    const x0 = Math.max(0, x | 0), y0 = Math.max(0, y | 0);
    const x1 = Math.min(this.w, (x + w) | 0), y1 = Math.min(this.h, (y + h) | 0);
    if (x1 <= x0 || y1 <= y0) return;
    const d = this.bytes;
    for (let r = y0; r < y1; r++) {
      let i = (r * this.w + x0) * 4 + channel;
      for (let c = x0; c < x1; c++, i += 4) d[i] = lut[d[i]];
    }
    this.markDirty(x0, y0, x1 - x0, y1 - y0);
  }

  present(ctx, ox = 0, oy = 0) {
    if (!this.isDirty) return 0;
    const dw = this._dx1 - this._dx0 + 1, dh = this._dy1 - this._dy0 + 1;
    ctx.putImageData(this.imageData, ox, oy, this._dx0, this._dy0, dw, dh);
    this._resetDirty();
    return dw * dh;
  }

  bench(ctx, iterations = 30) {
    const t0 = performance.now();
    for (let i = 0; i < iterations; i++) { this.markAllDirty(); this.present(ctx); }
    const full = (performance.now() - t0) / iterations;
    const qw = this.w >> 1, qh = this.h >> 1;
    const t1 = performance.now();
    for (let i = 0; i < iterations; i++) { this.markDirty(0, 0, qw, qh); this.present(ctx); }
    const quarter = (performance.now() - t1) / iterations;
    return {
      fullMs: +full.toFixed(3),
      quarterMs: +quarter.toFixed(3),
      pixels: this.w * this.h,
      // → re_pixel-verse.md#bench
      scalesWithArea: quarter < full * 0.6,
      verdict: full < 4 ? 'affordable at 60fps'
             : full < 10 ? 'affordable at 30fps; needs dirty rects for 60'
             : 'upload-bound — dirty rects are mandatory, full-frame is out',
    };
  }
}

export default PixelVerse;
