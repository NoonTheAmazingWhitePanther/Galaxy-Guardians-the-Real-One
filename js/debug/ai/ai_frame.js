// → ai_frame.md#file
// @role: where the console sits, how big it is, and remembering — position and size are user preferences like every other change. THE CENTRE IS THE CENTRE: the middle of the slab is the middle of the screen, not a bottom pin

const LS_FRAME = 'gg-ai-console-frame';

const MIN_W = 260, MIN_H = 200;

const _vw = () => Math.max(320, window.innerWidth  || 360);
const _vh = () => Math.max(320, window.innerHeight || 640);

export const frame = {

  _fr: null,           // → ai_frame.md#frame

  _frameLoad() {
    try {
      const o = JSON.parse(localStorage.getItem(LS_FRAME) || 'null');
      if (o && Number.isFinite(o.fx) && Number.isFinite(o.fy)) return o;
    } catch (_) {}
    return null;
  },

  _frameSave() {
    if (!this._fr) return;
    try { localStorage.setItem(LS_FRAME, JSON.stringify(this._fr)); } catch (_) {}
  },

  _frameApply() {
    const r = this._root, f = this._fr;
    if (!r || !f) return;
    const vw = _vw(), vh = _vh();
    const w = Math.max(MIN_W, Math.min(f.w, vw - 8));
    const h = Math.max(MIN_H, Math.min(f.h, vh - 8));
    // → ai_frame.md#frameapply
    let left = f.fx * vw - w / 2;
    let top  = f.fy * vh - h / 2;
    left = Math.max(4, Math.min(left, vw - w - 4));
    top  = Math.max(4, Math.min(top,  vh - h - 4));
    r.style.left = `${Math.round(left)}px`;
    r.style.top = `${Math.round(top)}px`;
    r.style.width = `${Math.round(w)}px`;
    r.style.height = `${Math.round(h)}px`;
    r.style.right = 'auto';
    r.style.bottom = 'auto';
    r.style.transform = 'none';
    r.style.maxHeight = 'none';
  },

  _frameInit(dragEl, grip) {
    const vw = _vw(), vh = _vh();
    this._fr = this._frameLoad() || {
      fx: 0.5, fy: 0.5,
      w: Math.min(560, vw - 24),
      h: Math.min(Math.round(vh * 0.62), vh - 24),
    };
    this._frameApply();

    // → ai_frame.md#frameinit
    let dx = 0, dy = 0, dragging = false;
    const down = (e) => {
      // → ai_frame.md#down
      if (e.target.closest?.('b,button,input,textarea,select')) return;
      dragging = true;
      const r = this._root.getBoundingClientRect();
      dx = e.clientX - r.left; dy = e.clientY - r.top;
      dragEl.setPointerCapture?.(e.pointerId);
      e.preventDefault(); e.stopPropagation();
    };
    const move = (e) => {
      if (!dragging) return;
      const r = this._root.getBoundingClientRect();
      const left = e.clientX - dx, top = e.clientY - dy;
      this._fr.fx = (left + r.width / 2) / _vw();
      this._fr.fy = (top + r.height / 2) / _vh();
      this._frameApply();
      e.preventDefault();
    };
    const up = () => { if (dragging) { dragging = false; this._frameSave(); } };
    dragEl.addEventListener('pointerdown', down);
    dragEl.addEventListener('pointermove', move);
    dragEl.addEventListener('pointerup', up);
    dragEl.addEventListener('pointercancel', up);

    let sx = 0, sy = 0, sw = 0, sh = 0, sizing = false;
    grip.addEventListener('pointerdown', (e) => {
      sizing = true;
      const r = this._root.getBoundingClientRect();
      sx = e.clientX; sy = e.clientY; sw = r.width; sh = r.height;
      grip.setPointerCapture?.(e.pointerId);
      e.preventDefault(); e.stopPropagation();
    });
    grip.addEventListener('pointermove', (e) => {
      if (!sizing) return;
      const r = this._root.getBoundingClientRect();
      this._fr.w = Math.max(MIN_W, sw + (e.clientX - sx));
      this._fr.h = Math.max(MIN_H, sh + (e.clientY - sy));
      this._fr.fx = (r.left + this._fr.w / 2) / _vw();
      this._fr.fy = (r.top + this._fr.h / 2) / _vh();
      this._frameApply();
      e.preventDefault();
    });
    const sizeUp = () => { if (sizing) { sizing = false; this._frameSave(); } };
    grip.addEventListener('pointerup', sizeUp);
    grip.addEventListener('pointercancel', sizeUp);

    window.addEventListener('resize', () => { if (this.isOpen) this._frameApply(); });
  },

  cmd_frame(a) {
    const sub = (a?.[0] || '').toLowerCase();
    if (sub === 'reset') {
      try { localStorage.removeItem(LS_FRAME); } catch (_) {}
      this._fr = { fx: 0.5, fy: 0.5,
                   w: Math.min(560, _vw() - 24),
                   h: Math.min(Math.round(_vh() * 0.62), _vh() - 24) };
      this._frameApply(); this._frameSave();
      return this._say('frame reset \u2014 centred, default size', 'good');
    }
    const f = this._fr || {};
    this._report('FRAME', [
      `centre   ${(f.fx ?? 0.5).toFixed(3)} \u00d7 ${(f.fy ?? 0.5).toFixed(3)} of the viewport`,
      `size     ${Math.round(f.w || 0)} \u00d7 ${Math.round(f.h || 0)} px`,
      `viewport ${_vw()} \u00d7 ${_vh()}`,
      '',
      'Position is stored as a FRACTION of the viewport so it survives a',
      'rotation; size is stored in pixels because a resize is an absolute',
      'judgement about how much text you want to see. Both are clamped on',
      'restore, so a saved value can never orphan the console off-screen.',
      '',
      '`frame reset` puts it back in the middle.',
    ].join('\n'));
  },
};

export default frame;
