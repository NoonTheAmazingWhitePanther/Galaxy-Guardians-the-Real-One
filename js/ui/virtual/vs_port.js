// → vs_port.md#file
// @role: THE VIRTUAL SCREEN PORT — up to three preview windows showing the last
// render at a size it was not drawn for. Same claim contract as PianoPort and
// FlowPort; one contract in this project, not three.
//
// UNTOUCHABLE ON PURPOSE. `pointer-events:none`, no hit-test, no state it can
// write. A preview that could be interacted with is a second live surface, and
// then the question "which one is the real screen" has two answers. It has one.
//
// ru_01. It copies the canvas that was already drawn; it does not cause a draw.
// It repaints at VS_HZ, not at frame rate, and it is probed by the loop as
// `debug.virtualScreen` so its cost appears in the Flow graph like everything
// else. Three preview windows are not free and the graph will say how much.

// → vs_port.md#constants
// IMPORTED, NOT DECLARED. These moved to ./vs_constants.js — ru_08, one
// producer. Imported so this file's own reads still bind, re-exported so
// every existing import of this file keeps working.
import { VS_HZ, SECTIONS } from './vs_constants.js';
export { VS_HZ, SECTIONS };

import { VirtualScreen } from './vs_model.js';
import { DEBUG_STATE } from '../../debug/de_state.js';


export const sectionById = (id) => SECTIONS.find(s => s.id === id) || null;

const _hosts = new Map();
const _cfg = new Map([
  ['v1', { preset: 'poco',       mode: 'auto' }],
  ['v2', { preset: 'land-16-9',  mode: 'auto' }],
  ['v3', { preset: 'watch',      mode: 'auto' }],
]);
let _lastAt = 0;
let _src = null;   // the canvas the app actually drew

export const VirtualPort = {
  SECTIONS, sectionById, VS_HZ, MAX_VIEWS: VirtualScreen.MAX_VIEWS,

  // → vs_port.md#source
  // THE LAST RENDER, HANDED IN. This module never reaches for a canvas by id —
  // that would be a second opinion about which canvas is the screen, and the
  // loop already has one (ru_08).
  setSource(canvas) { _src = canvas || null; },
  get source() { return _src; },

  config(id, patch) {
    const c = _cfg.get(id);
    if (!c) return null;
    if (patch?.preset && VirtualScreen.presetById(patch.preset)) c.preset = patch.preset;
    if (patch?.mode && ['auto', 'scale', 'crop', 'stripe'].includes(patch.mode)) c.mode = patch.mode;
    return { ...c };
  },
  get configs() { return Object.fromEntries([..._cfg].map(([k, v]) => [k, { ...v }])); },

  claim(canvas, cssW, cssH, sectionId) {
    if (!canvas || !sectionById(sectionId)) return false;
    const prev = _hosts.get(canvas);
    if (prev && prev.cssW === cssW && prev.cssH === cssH && prev.id === sectionId) return true;
    let ctx = null;
    try { ctx = canvas.getContext('2d'); } catch (_) { return false; }
    if (!ctx) return false;
    const dpr = DEBUG_STATE.dpr || 1;
    const bw = Math.max(1, Math.round(cssW * dpr));
    const bh = Math.max(1, Math.round(cssH * dpr));
    if (canvas.width !== bw) canvas.width = bw;
    if (canvas.height !== bh) canvas.height = bh;
    _hosts.set(canvas, { canvas, ctx, cssW, cssH, id: sectionId });
    return true;
  },

  release(canvas) { if (canvas) return _hosts.delete(canvas); _hosts.clear(); return true; },
  get hosted() { return _hosts.size; },

  render(now) {
    if (!_hosts.size || !_src) return false;
    const t = Number.isFinite(now) ? now : (typeof performance !== 'undefined' ? performance.now() : Date.now());
    if (t - _lastAt < 1000 / VS_HZ) return true;
    _lastAt = t;
    for (const h of [..._hosts.values()]) {
      if (!h.canvas.isConnected) { _hosts.delete(h.canvas); continue; }
      try { this._paint(h); }
      catch (err) { console.error('[VirtualPort] paint failed:', err?.stack || err); _hosts.delete(h.canvas); }
    }
    return true;
  },

  // → vs_port.md#paint
  _paint(h) {
    const dpr = DEBUG_STATE.dpr || 1;
    const g = h.ctx;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, h.cssW, h.cssH);

    const cfg = _cfg.get(h.id);
    const pre = VirtualScreen.presetById(cfg.preset);
    if (!pre) return;

    // THE VIRTUAL SCREEN IS DRAWN INSIDE THE WINDOW AT ITS OWN ASPECT, then the
    // source is fitted INTO that. Two nested fits, and conflating them is the
    // easy mistake: the window shows a phone-shaped rectangle, and the question
    // being previewed is what the layout does INSIDE that rectangle.
    const wk = Math.min((h.cssW - 8) / pre.w, (h.cssH - 20) / pre.h);
    const vw = Math.round(pre.w * wk), vh = Math.round(pre.h * wk);
    const vx = Math.round((h.cssW - vw) / 2), vy = 16 + Math.round((h.cssH - 20 - vh) / 2);

    g.fillStyle = 'rgba(6,9,16,0.9)';
    g.fillRect(0, 0, h.cssW, h.cssH);

    const p = VirtualScreen.plan(_src.width, _src.height, pre.w, pre.h, cfg.mode);

    g.save();
    g.beginPath(); g.rect(vx, vy, vw, vh); g.clip();
    g.imageSmoothingEnabled = p.kind !== 'stripe';

    try {
      if (p.kind === 'stripe') {
        // NO RESAMPLING. Every stripe is drawn at its own scale-to-window ratio
        // but at 1:1 in virtual pixels — the gaps carry the stretch, not the
        // pixels. Gaps are edge-extended by widening the draw by one source
        // pixel, which is what makes a one-pixel seam invisible.
        for (const c of p.cols) {
          for (const r of p.rows) {
            g.drawImage(_src, c.sx, r.sy, c.sw, r.sh,
              vx + c.dx * wk, vy + r.dy * wk,
              Math.ceil((c.sw + 1) * wk), Math.ceil((r.sh + 1) * wk));
          }
        }
      } else {
        g.drawImage(_src, p.sx, p.sy, p.sw, p.sh,
          vx + p.dx * wk, vy + p.dy * wk, (p.sw) * wk * p.scale, (p.sh) * wk * p.scale);
      }
    } catch (_) { /* a tainted or zero-size source is not a crash */ }
    g.restore();

    g.strokeStyle = 'rgba(160,200,255,0.5)';
    g.lineWidth = 1;
    g.strokeRect(vx - 0.5, vy - 0.5, vw + 1, vh + 1);

    // THE LABEL STATES WHAT IS BEING SHOWN AND WHAT IT COST. A preview that does
    // not say it cropped 40% is a preview that lies by omission.
    g.font = '9px ui-monospace,monospace';
    g.textBaseline = 'top';
    g.fillStyle = 'rgba(255,255,255,0.75)';
    g.fillText(`${pre.name} ${pre.w}\u00d7${pre.h}`, 4, 3);
    g.fillStyle = p.kind === 'crop' ? '#ffd77f' : p.caveat ? '#ffd77f' : '#a8ff9f';
    const right = p.kind === 'crop' ? `CROP \u2212${p.lostPct}%`
                : p.kind === 'stripe' ? `FIT ${p.seams} seams${p.worstGap > 3 ? ' \u26a0' : ''}`
                : p.letterboxed ? 'BARS' : 'SCALE';
    g.fillText(right, h.cssW - 4 - g.measureText(right).width, 3);
  },

  get debugInfo() {
    return { hosted: _hosts.size, hz: VS_HZ, hasSource: !!_src, configs: this.configs };
  },
};

if (typeof window !== 'undefined') window._VirtualPort = VirtualPort;
export default VirtualPort;
