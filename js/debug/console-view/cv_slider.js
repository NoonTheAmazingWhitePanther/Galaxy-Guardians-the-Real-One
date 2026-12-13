// → cv_slider.md#file
// @role: the slider — open, animate, commit, paint. A part of ConsoleView, assembled by the barrel
import { SliderAtlas } from '../de_slider-atlas.js';

export const slider = {
  _toggleSlider(rec) {
    if (rec.sliderEl) {                        // → cv_slider.md#toggleslider
      const hide = rec.sliderEl.style.display !== 'none';
      rec.sliderEl.style.display = hide ? 'none' : 'block';
      if (!hide) this._syncSlider(rec);
      return;
    }
    const gv = rec.gov.value;
    let min = Number.isFinite(rec.gov.min) ? rec.gov.min : 0;
    let max = Number.isFinite(rec.gov.max) ? rec.gov.max : (Number.isFinite(gv) && gv !== 0 ? Math.abs(gv) * 4 : 1);
    if (max <= min) max = min + 1;
    const step = rec.step || 0.01;
    rec.sl = { min, max, span: max - min, step,
               dp: (step < 1) ? (String(step).split('.')[1] || '').length : 0,
               frac: 0, target: 0, anim: 0, dragging: false };

    const sl = document.createElement('div');
    sl.className = 'cslider';
    sl.innerHTML = '<div class="cdesc"></div><div class="track"><div class="sfill"></div><div class="thumb"></div></div>';
    const _d = sl.querySelector('.cdesc');
    if (!this._fillDesc(_d, rec)) _d.classList.add('none');
    rec.el.after(sl);
    rec.sliderEl = sl;
    rec.slFill   = sl.querySelector('.sfill');
    rec.slThumb  = sl.querySelector('.thumb');

    const atlas = SliderAtlas.horizontal();
    const trackEl0 = sl.querySelector('.track');
    if (atlas && atlas.url) {
      trackEl0.style.backgroundImage = `url(${atlas.url})`;
      trackEl0.style.backgroundPosition = 'center';
      trackEl0.style.backgroundSize = `100% ${atlas.LINE_H}px`;
      rec.slThumb.style.backgroundImage = `url(${atlas.url})`;
      rec.slThumb.style.backgroundSize = `${atlas.TRACK}px ${atlas.atlasH}px`;
      rec.slThumb.style.width = `${atlas.KNOB_W}px`;
      rec.slThumb.style.height = `${atlas.KNOB_H}px`;
      rec.slThumb.style.margin = `-${atlas.KNOB_H / 2}px 0 0 -${atlas.KNOB_W / 2}px`;
      rec._atlas = atlas;
    }

    const track = sl.querySelector('.track');
    const setTarget = (clientX) => {
      const r = track.getBoundingClientRect();
      const z = this._scale || 1;                // → cv_slider.md#z
      rec.sl.target = Math.max(0, Math.min(1, (clientX - r.left) / (r.width || 1)));
      this._animSlider(rec);
    };
    track.addEventListener('pointerdown', (e) => {
      rec.sl.dragging = true;
      try { track.setPointerCapture(e.pointerId); } catch (_) {}
      setTarget(e.clientX);
      e.stopPropagation(); e.preventDefault();
    });
    track.addEventListener('pointermove', (e) => { if (rec.sl.dragging) setTarget(e.clientX); });
    const drop = () => { rec.sl.dragging = false; };
    track.addEventListener('pointerup', drop);
    track.addEventListener('pointercancel', drop);

    this._syncSlider(rec);
  },

  _syncSlider(rec) {
    const v = rec.gov.value;
    if (Number.isFinite(v)) {
      rec.sl.frac = rec.sl.target = Math.max(0, Math.min(1, (v - rec.sl.min) / rec.sl.span));
    }
    this._paintSlider(rec);
  },

  _animSlider(rec) {
    if (rec.sl.anim) return;                     // → cv_slider.md#animslider
    const tick = () => {
      const d = rec.sl.target - rec.sl.frac;
      if (Math.abs(d) < 0.0015 && !rec.sl.dragging) {
        rec.sl.frac = rec.sl.target;
        rec.sl.anim = 0;
        this._commitSlider(rec);
        return;
      }
      rec.sl.frac += d * 0.28;                   // → cv_slider.md#tick
      this._commitSlider(rec);
      rec.sl.anim = requestAnimationFrame(tick);
    };
    rec.sl.anim = requestAnimationFrame(tick);
  },

  _commitSlider(rec) {
    const { min, span, step, dp } = rec.sl;
    let v = min + rec.sl.frac * span;
    v = Math.round(v / step) * step;
    v = +v.toFixed(Math.min(6, dp + 2));
    rec.variable.set(v);
    this._paintSlider(rec);
    this._paintRow(rec);
  },

  _paintSlider(rec) {
    const frac = rec.sl.frac;
    // → cv_slider.md#paintslider
    const a = rec._atlas;
    if (a) {
      const track = rec.sliderEl.querySelector('.track');
      const tw = track ? track.clientWidth : a.TRACK;
      const i = a.frameIndex(frac);
      rec.slThumb.style.backgroundPosition = `-0px -${a.frameOffsetY(i)}px`;
      const half = a.KNOB_W / 2;
      const x = half + frac * (tw - a.KNOB_W);
      rec.slThumb.style.transform = `translateX(${x}px)`;
      if (rec.slFill) rec.slFill.style.transform = `scaleX(${frac})`;
      return;
    }
    const pct = (frac * 100).toFixed(2) + '%';
    if (rec.slFill) rec.slFill.style.width = pct;
    if (rec.slThumb) rec.slThumb.style.left = pct;
  },

  _tune(rec, dir) {
    if (dir === 0) rec.gov.idle();           // → cv_slider.md#tune
    else if (dir > 0) rec.gov.multiply();
    else rec.gov.divide();
    this._paintRow(rec);
    this._captureBaseline();
  },

  // → cv_slider.md#slider

  _captureBaseline() {
    this._masterVal = 1.0;
    this._baseline = this._rows.map(r => (Number.isFinite(r.gov.value) ? r.gov.value : 0));
    this._paintMaster();
  },

  _reskinSliders() {
    const atlas = SliderAtlas.horizontal();
    if (!atlas || !atlas.url) return;
    for (const rec of this._rows) {
      if (!rec.sliderEl || !rec.slThumb) continue;
      const track = rec.sliderEl.querySelector('.track');
      if (track) track.style.backgroundImage = `url(${atlas.url})`;
      rec.slThumb.style.backgroundImage = `url(${atlas.url})`;
      rec.slThumb.style.backgroundSize = `${atlas.TRACK}px ${atlas.atlasH}px`;
      rec._atlas = atlas;
      this._paintSlider(rec);
    }
  },
};
