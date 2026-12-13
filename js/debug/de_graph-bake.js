// → de_graph-bake.md#file
// @role: GRAPHBAKE — a graph's animation harvested once into a strip atlas, playback one drawImage per frame. Lazy on purpose: the atlas fills in QueOps ms-slices rather than stalling for four seconds of animation

import { ManualOverrides, ScreenGov } from '../core/co_governor.js';
import { QueOps } from '../core/co_que-ops.js';
import { AtlasLedger } from '../core/co_atlas-ledger.js';

const FRAME_CHOICES = [30, 60, 120];
const DIV_CHOICES = [1, 2, 3, 4];

function _makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

// → de_graph-bake.md#bake
class Bake {
  constructor() {
    this._sig      = '';
    this._atlas    = null;    // → de_graph-bake.md#constructor
    this.frames    = 0;
    this.baked     = 0;
    this.px        = 0;
    this.mode      = 'idle';
    this.capped    = 0;
    this.atlasMB   = 0;
    this._queued   = false;
    this._t0       = 0;
  }

  get ready()   { return this.mode === 'ready'; }
  get progress(){ return this.frames ? this.baked / this.frames : 0; }

  get seconds() {
    return +(this.frames / Math.max(1, ScreenGov.effectiveHz)).toFixed(2);
  }

  ensure(panel, drawFrame) {
    // → de_graph-bake.md#ensure
    // THE BAKE LAW: frames are the effective rate. graphBakeFrames and
    // graphBakeFps are retired — one clock, and it is the screen's.
    const frames = ScreenGov.bakeFrames;
    const dpr = (window.Accumulator?.dpr) || (window.devicePixelRatio) || 2;
    const shortSide = Math.max(48, Math.min(panel.w || 160, panel.h || 120));
    const autoPx = Math.max(64, Math.min(384, Math.round((shortSide * dpr) / 32) * 32));
    const px = Math.max(48, Math.min(512, (ManualOverrides.get('graphBakeResPx', 0) | 0) || autoPx));

    const capMB = Math.max(2, ManualOverrides.get('graphBakeCapMB', 16));
    const fitPx = Math.floor(Math.sqrt((capMB * 1048576) / (4 * frames)));
    const finalPx = Math.max(16, Math.min(px, fitPx));
    this.capped = finalPx < px ? 1 : 0;

    const sig = `${frames}x${finalPx}`;
    if (sig === this._sig && this._atlas) return;
    this._sig    = sig;
    this.frames  = frames;
    this.px      = finalPx;
    this.baked   = 0;
    this.mode    = 'baking';
    this.atlasMB = +((frames * finalPx * finalPx * 4) / 1048576).toFixed(1);
    AtlasLedger.declare('graphBake', frames * finalPx * finalPx * 4, { frames, px: finalPx });
    const stripW = finalPx * frames, stripH = finalPx;
    if (!this._atlas || this._atlas.width !== stripW || this._atlas.height !== stripH) {
      this._atlas = _makeCanvas(stripW, stripH);
    } else {
      this._atlas.getContext('2d').clearRect(0, 0, stripW, stripH);
    }
    this._drawFrame = drawFrame;
    this._queue();
  }

  _queue() {
    if (this._queued) return;
    if (this.baked >= this.frames) {
      this.mode = 'ready';
      this._t0 = performance.now();
      return;
    }
    this._queued = true;
    QueOps.add({
      subject: 'rendering', priority: 2, cost: 2,
      fn: () => {
        this._queued = false;
        const per = Math.max(1, ManualOverrides.get('graphBakePerOp', 3) | 0);
        for (let k = 0; k < per && this.baked < this.frames; k++) {
          this._bakeOne(this.baked++);
        }
        this._queue();
      },
    });
  }

  _bakeOne(i) {
    const px = this.px;
    const g = this._atlas.getContext('2d');
    g.save();
    g.translate(i * px, 0);
    g.beginPath(); g.rect(0, 0, px, px); g.clip();
    const t = this.frames > 1 ? i / (this.frames - 1) : 0;
    try { this._drawFrame?.(g, px, px, t); } catch (_) {}
    g.restore();
  }

  get frameIndex() {
    if (this.mode !== 'ready' || !this.frames) return -1;
    const fps = Math.max(1, ManualOverrides.get('graphBakeFps', 30) | 0);
    return Math.floor(((performance.now() - this._t0) / 1000) * fps) % this.frames;
  }

  play(ctx, x, y, w, h) {
    if (this.mode !== 'ready' || !this._atlas) return false;
    const fps = Math.max(1, ManualOverrides.get('graphBakeFps', 30) | 0);
    const elapsed = (performance.now() - this._t0) / 1000;
    const frame = Math.floor(elapsed * fps) % this.frames;
    const px = this.px;
    const scale = Math.max(0.25, ManualOverrides.get('graphBakeAtlasScale', 1));
    // → de_graph-bake.md#play
    const dw = w * scale, dh = h * scale;
    const dx = x + (w - dw) / 2, dy = y + (h - dh) / 2;
    ctx.drawImage(this._atlas, frame * px, 0, px, px, dx, dy, dw, dh);
    return true;
  }

  drawVeil(ctx, x, y, w, h) {
    ctx.save();
    ctx.fillStyle = 'rgba(8,12,22,0.55)';
    ctx.fillRect(x, y, w, h);
    const cx = x + w / 2, cy = y + h / 2;
    const r = Math.min(w, h) * 0.28;
    ctx.strokeStyle = 'rgba(120,180,255,0.25)';
    ctx.lineWidth = Math.max(2, r * 0.14);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(150,220,255,0.9)';
    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * this.progress);
    ctx.stroke();
    ctx.fillStyle = 'rgba(200,224,252,0.9)';
    ctx.font = `${Math.max(8, Math.min(12, h * 0.12))}px system-ui, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.fillText('Loading…', cx, cy + r + 3);
    ctx.restore();
  }
}

export const GraphBake = {
  FRAME_CHOICES,

  // → de_graph-bake.md#graphbake
  get on() { return ManualOverrides.get('graphBakeOn', 0) >= 0.5; },

  ensure(panel, drawFrame) {
    if (!this.on) { panel._bake = null; return null; }
    if (!panel._bake) panel._bake = new Bake();
    panel._bake.ensure(panel, drawFrame);
    return panel._bake;
  },

  // → de_graph-bake.md#cycleframes
  // The frames button now declares bakeFrameDiv, the one divisor every baked
  // animation reads. Fewer frames is a declaration, never an adaptation.
  cycleFrames() {
    const cur = Math.max(1, ManualOverrides.get('bakeFrameDiv', 1) | 0);
    const next = DIV_CHOICES[(DIV_CHOICES.indexOf(cur) + 1) % DIV_CHOICES.length];
    ManualOverrides.set('bakeFrameDiv', next);
    return ScreenGov.bakeFrames;
  },

  secondsFor(frames) {
    const f = frames ?? ScreenGov.bakeFrames;
    return +(f / Math.max(1, ScreenGov.effectiveHz)).toFixed(2);
  },
};

if (typeof window !== 'undefined') window.GraphBake = GraphBake;

export default GraphBake;
