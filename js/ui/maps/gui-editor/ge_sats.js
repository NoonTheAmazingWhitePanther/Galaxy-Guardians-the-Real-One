// → ge_sats.md#file
// @role: the satellite ring and its manual entry. A part of GuiEditor, assembled by the barrel
import { InDroplist } from '../../../input/in_droplist.js';
import { SunSpread } from '../../ui_sun-spread.js';
import { LONG_MS, LS_KEY } from './ge_util.js';
// → ge_sats.md#sats
import { KnobList } from '../ma_knob-list.js';

export const sats = {
  _sats: null,

  _satsKeep: false,

  _openSats(key, c, r, w) {
    this._closeSats(); this._closeDrop(); this._sealSizing();
    const entry = InDroplist.get(w.id);
    const layoutForCount = this._pageLayout();
    // → ge_sats.md#opensats
    const famRoot = entry?.family || (entry?.permanent ? entry.id : null);
    const famEntry = famRoot ? InDroplist.get(famRoot) : null;
    const permanent = !!famEntry?.permanent && this._familyCount(layoutForCount, famRoot) <= 1;
    const { W, H } = this._wh(w);
    const spanW = W * this._cell + (W - 1) * this._gap;
    const spanH = H * this._cell + (H - 1) * this._gap;
    const { x, y } = this._cellPx(c, r);
    const anchor = { x: x + spanW / 2, y: y + spanH / 2 };
    const size = Math.round(this._cell * 0.72);
    const anchorHalf = Math.max(spanW, spanH) / 2;

    const layout = this._pageLayout();
    const obstacles = [];
    for (const [k, o] of Object.entries(layout)) {
      if (k === key) continue;
      const [oc, or] = k.split(',').map(Number);
      const p = this._cellPx(oc, or);
      const oh = this._wh(o);
      const sw = oh.W * this._cell + (oh.W - 1) * this._gap;
      const sh = oh.H * this._cell + (oh.H - 1) * this._gap;
      obstacles.push({ left: p.x, top: p.y, right: p.x + sw, bottom: p.y + sh });
    }

    const sats = [{ id: permanent ? 'lock' : 'remove', family: 'w' }];
    if (entry) sats.push({ id: 'act', family: 'w' });
    if (entry?.kind === 'modes') sats.push({ id: 'cycle', family: 'w' });
    if (entry?.kind === 'modes' && (() => { const q = this._wh(w); return q.W * q.H > 1; })()) sats.push({ id: 'split', family: 'w' });
    if (w.id.startsWith('stat:') || w.id === 'updates' || w.id.startsWith('knob:')) sats.push({ id: 'rate', family: 'w' });
    if (w.id !== 'debug') {
      sats.push({ id: 'ratio', family: 'w' });
      if (this.ratioLock) {
        if (this._anySizeFits(key, w)) sats.push({ id: 'resize', family: 'w' });
      } else {
        if (this._dimHasAlternative(key, w, 'w')) sats.push({ id: 'wsize', family: 'w' });
        if (this._dimHasAlternative(key, w, 'h')) sats.push({ id: 'hsize', family: 'w' });
      }
    }
    if (w.id !== 'debug') sats.push({ id: this._isPinned(key, w) ? 'unpin' : 'pin', family: 'w' });
    sats.push({ id: this._satsKeep ? 'satclose' : 'keep', family: 'w' });
    const placed = SunSpread.place({ w: anchor }, sats, {
      screenW: window.innerWidth, screenH: window.innerHeight,
      size, radius: anchorHalf + this._cell * 0.62, anchorHalf,
      gap: this._gap, obstacles,
    });

    const els = [];
    const GLYPH = { remove: '\ud83d\uddd1', lock: '\ud83d\udd12', split: '\u2194\ufe0f', act: '\u26a1', cycle: '\ud83d\udd01',
                    pin: '\ud83d\udccc', unpin: '\ud83d\udccd', keep: '\ud83e\uddf7', satclose: '\u2715', resize: '\u2922',
                    ratio: this.ratioLock ? '\ud83d\udd17' : '\u26d3', wsize: '\u2194', hsize: '\u2195', rate: '\u23f1' };
    const TITLE = {
      act: 'The TAP act \u2014 toggle / fire, exactly as a plain tap does.',
      cycle: 'The LONG act \u2014 cycle the dialed mode; works even with the pack off.',
      remove: `Remove ${entry?.name || (w.id.startsWith('knob:') ? KnobList.get(w.id.slice(5))?.name : null) || w.id} from this page \u2014 in this page\u2019s state it is not there.`,
      lock: 'The last debug door on this page \u2014 movable, never removable.',
      split: 'Split the pack into its separate mode buttons \u2014 place each anywhere.',
      resize: `Resize \u2014 cycle 1\u00d71 \u2192 2\u00d72 \u2192 4\u00d74 (skips sizes that don\u2019t fit here). Now ${W}\u00d7${H}.`,
      ratio: this.ratioLock ? 'RATIO ON \u2014 sizing keeps the square. Tap to free width and height.'
                            : 'RATIO OFF \u2014 \u2194/\u2195 size each side alone (1\u00d72, 2\u00d77\u2026). Tap to lock the square again.',
      wsize: `Width \u2014 step through every width that fits, wrapping. Now ${W}\u00d7${H}.`,
      hsize: `Height \u2014 step through every height that fits, wrapping. Now ${W}\u00d7${H}.`,
      rate: `Refresh \u2014 this widget updates every ${this.rateOf(w)}ms. Tap to cycle 25\u2192250 (default 100).`,
      pin: 'Pin to ALL pages \u2014 stamp this button at this exact cell on every page (pages where it would overlap are skipped).',
      unpin: 'Un-pin \u2014 remove this button from this cell on every OTHER page (it stays here).',
      keep: 'Keep the ring open \u2014 acts no longer close it, and a tap outside won\u2019t either, until \u2715 closes it.',
      satclose: 'Close the ring.',
    };
    for (const [id, p] of placed) {
      const b = document.createElement('div');
      b.textContent = GLYPH[id];
      b.title = TITLE[id];
      b.style.cssText = `position:absolute;left:${p.cx - p.w / 2}px;top:${p.cy - p.h / 2}px;` +
        `width:${p.w}px;height:${p.h}px;border-radius:50%;display:flex;align-items:center;justify-content:center;` +
        'font-size:15px;background:rgba(10,14,22,0.95);z-index:94;touch-action:none;' +
        `border:1px solid ${id === 'remove' ? 'rgba(255,107,107,0.7)' : id === 'satclose' ? 'rgba(255,107,107,0.7)' : id === 'split' || id === 'cycle' || id === 'resize' || id === 'wsize' || id === 'hsize' || id === 'ratio' || id === 'rate' ? 'rgba(127,216,255,0.7)' : id === 'act' ? 'rgba(127,255,170,0.7)' : id === 'pin' || id === 'unpin' ? 'rgba(190,150,255,0.75)' : id === 'keep' ? 'rgba(255,190,120,0.75)' : 'rgba(255,215,127,0.6)'};` +
        'box-shadow:0 2px 8px rgba(0,0,0,0.5);';
      let manualTimer = null, manualShown = false;
      b.addEventListener('pointerdown', (ev) => {
        ev.stopPropagation(); ev.preventDefault();
        manualShown = false;
        manualTimer = setTimeout(() => { manualTimer = null; manualShown = true; this._showSatManual(GLYPH[id], TITLE[id]); }, LONG_MS);
      });
      b.addEventListener('pointerleave', () => { if (manualTimer) { clearTimeout(manualTimer); manualTimer = null; } });
      b.addEventListener('pointerup', (ev) => {
        ev.stopPropagation();
        if (manualTimer) { clearTimeout(manualTimer); manualTimer = null; }
        if (manualShown) return;
        const reopen = () => { this._closeSats(); if (this._satsKeep) this._openSats(key, c, r, w); else this._render(); };
        if (id === 'remove') {
          this._satsKeep = false;
          this._closeSats();
          const el = this._root.querySelector(`[data-key="${key}"]`);
          el?.classList.add('gg-hidden');
          setTimeout(() => {
            delete layout[key];
            this._save();
            this._render();
          }, el ? 230 : 0);
        } else if (id === 'split') {
          this._satsKeep = false;
          this._split(key, w);
        } else if (id === 'act') {
          InDroplist.dispatch(w.id, 'prime', { strength: 1 });
          reopen();
        } else if (id === 'cycle') {
          InDroplist.cycleMode(w.id);
          reopen();
        } else if (id === 'resize') {
          this._cycleSize(key, w);
          reopen();
        } else if (id === 'ratio') {
          this.ratioLock = !this.ratioLock;
          try { localStorage.setItem(LS_KEY + ':ratio', this.ratioLock ? '1' : '0'); } catch (_) {}
          this._closeSats(); this._openSats(key, c, r, w);
        } else if (id === 'rate') {
          this._cycleRate(key, w);
          b.title = `Refresh \u2014 every ${this.rateOf(w)}ms now.`;
          reopen();
        } else if (id === 'wsize') {
          this._cycleDim(key, w, 'w');
          reopen();
        } else if (id === 'hsize') {
          this._cycleDim(key, w, 'h');
          reopen();
        } else if (id === 'pin') {
          const n = this._pinToAll(key, w);
          b.title = `Pinned to ${n} page${n === 1 ? '' : 's'}.`;
          reopen();
        } else if (id === 'unpin') {
          this._unpinFromAll(key, w);
          reopen();
        } else if (id === 'keep') {
          this._satsKeep = true;
          this._closeSats(); this._openSats(key, c, r, w);
        } else if (id === 'satclose') {
          this._satsKeep = false;
          this._closeSats(); this._render();
        } else {
          b.style.animation = 'gg-pulse 0.35s ease-in-out 1';
          setTimeout(() => { b.style.animation = ''; }, 360);
        }
      });
      this._root.appendChild(b);
      els.push(b);
    }
    this._sats = { key, els };
  },

  _closeSats() {
    if (!this._sats) return;
    for (const el of this._sats.els) el.remove();
    this._sats = null;
    this._closeSatManual();
  },

  _satManual: null,

  _showSatManual(glyph, text) {
    this._closeSatManual();
    if (!text) return;
    const d = document.createElement('div');
    d.style.cssText = 'position:fixed;left:50%;bottom:18vh;transform:translateX(-50%);z-index:96;' +
      'max-width:82vw;padding:10px 14px;border-radius:12px;background:rgba(10,14,22,0.97);' +
      'border:1px solid rgba(127,216,255,0.5);color:#dfe9f5;font:12px/1.45 system-ui;' +
      'box-shadow:0 4px 18px rgba(0,0,0,0.6);pointer-events:none;';
    d.innerHTML = `<span style="font-size:15px;margin-right:8px">${glyph || ''}</span>${text}`;
    document.body.appendChild(d);
    const kill = setTimeout(() => this._closeSatManual(), 6000);
    this._satManual = { el: d, kill };
    // → ge_sats.md#showsatmanual
    const dismiss = () => this._closeSatManual();
    setTimeout(() => document.addEventListener('pointerdown', dismiss, { capture: true, once: true }), 0);
    this._satManual.dismiss = dismiss;
  },

  _closeSatManual() {
    if (!this._satManual) return;
    clearTimeout(this._satManual.kill);
    if (this._satManual.dismiss) document.removeEventListener('pointerdown', this._satManual.dismiss, { capture: true });
    this._satManual.el.remove();
    this._satManual = null;
  },

};
