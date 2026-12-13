// → ge_widgets.md#file
// @role: building and wiring every widget kind. A part of GuiEditor, assembled by the barrel
import { WorkWheel } from '../../../debug/de_work-wheel.js';
import { InDroplist } from '../../../input/in_droplist.js';
import { KnobList } from '../ma_knob-list.js';
import { PanelPort } from '../ma_panel-port.js';
import { LONG_MS } from './ge_util.js';
// → ge_widgets.md#widgets
import { GuiEditor } from '../ma_html-gui-editor.js';

export const widgets = {
  _makePortWidget(key, c, r, w) {
    const { W, H } = this._wh(w);
    const sizing = this._sizing && this._sizing.key === key;
    const wrap = document.createElement('div');
    wrap.className = 'gg-tween';
    wrap.dataset.key = key;
    wrap.style.cssText = this._baseCellStyle(c, r, W, H) +
      `background:rgba(6,9,16,0.72);border:1px solid ${sizing ? '#ffd77f' : 'rgba(160,200,255,0.5)'};` +
      'overflow:hidden;position:absolute;' +
      (sizing ? 'box-shadow:0 0 14px rgba(255,215,127,0.5);' : '');
    const cell = this._cell, gap = this._gap;
    const wPx = W * cell + (W - 1) * gap;
    const hPx = H * cell + (H - 1) * gap;
    const cv = document.createElement('canvas');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';
    wrap.appendChild(cv);
    const ids = w.id.startsWith('port:')
      ? w.id.slice(5).split(',').map(s => s.trim()).filter(Boolean)
      : [];
    try { PanelPort.claim(cv, wPx, hPx, ids); } catch (err) { console.error('[GuiEditor] port claim failed:', err?.stack || err); }
    const tag = document.createElement('div');
    tag.textContent = ids.length ? `PORT \u00b7 ${ids.length}` : 'PORT \u00b7 ALL';
    tag.style.cssText = 'position:absolute;left:4px;top:3px;font-size:9px;letter-spacing:0.5px;' +
      'color:rgba(160,200,255,0.85);pointer-events:none;text-shadow:0 1px 2px #000;';
    wrap.appendChild(tag);
    this._wireWidget(wrap, key, c, r, w);
    return wrap;
  },

  _makeWidget(key, c, r, w) {
    if (w.id.startsWith('knob:')) return this._makeKnobWidget(key, c, r, w);
    if (w.id === 'wheel') return this._makeWheelWidget(key, c, r, w);
    if (w.id === 'port' || w.id.startsWith('port:')) return this._makePortWidget(key, c, r, w);
    if (w.id.startsWith('stat:') || w.id === 'updates') return this._makeViewWidget(key, c, r, w);
    const entry = InDroplist.get(w.id);
    const wrap = document.createElement('div');
    const sizing = this._sizing && this._sizing.key === key;
    const { W, H } = this._wh(w);
    wrap.style.cssText = this._baseCellStyle(c, r, W, H) +
      `background:var(--ui-bg,rgba(14,20,30,0.85));border:1px solid ${sizing ? '#ffd77f' : 'rgba(127,216,255,0.5)'};` +
      'display:grid;overflow:hidden;' +
      `grid-template-columns:repeat(${W},1fr);grid-template-rows:repeat(${H},1fr);` +
      (sizing ? 'box-shadow:0 0 14px rgba(255,215,127,0.5);' : '');
    wrap.className = 'gg-tween';
    wrap.dataset.key = key;
    // → ge_widgets.md#makewidget
    if (w.id === 'debug' || w.id.startsWith('debug.')) wrap.style.animation = 'gg-glow 1.6s ease-in-out infinite';
    const grownModes = entry?.kind === 'modes' && W * H > 1 ? entry.modes : null;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const pad = document.createElement('div');
      if (grownModes) {
        const m = grownModes[j * W + i];    // → ge_widgets.md#m
        const on = m ? !!m.state?.() : !!entry.state?.();
        pad.textContent = m ? m.glyph : (entry.glyph || '?');
        pad.title = m ? `${m.name} \u2014 ${m.desc || ''}` : entry.name;
        pad.style.cssText = 'display:flex;align-items:center;justify-content:center;font-size:14px;' +
          `color:${on ? '#7fd8ff' : 'rgba(255,255,255,0.75)'};` +
          `border:1px solid ${on ? 'rgba(127,216,255,0.55)' : 'rgba(127,216,255,0.12)'};` +
          (on ? 'background:rgba(127,216,255,0.10);' : '');
        pad.dataset.role = m ? `mode:${m.id}` : 'prime';
        pad.dataset.strength = 1;
      } else {
        const { role, strength } = this.clusterRole(i, j, W, H);
        const on = (entry?.kind === 'toggle' || entry?.kind === 'modes') && entry.state?.();
        const primeGlyph = (entry?.kind === 'modes' && InDroplist.dialedMode?.(w.id)?.glyph) || entry?.glyph || '?';
        pad.textContent = role === 'prime' ? primeGlyph :
                          (entry?.directional ? { N:'\u2191',NE:'\u2197',E:'\u2192',SE:'\u2198',S:'\u2193',SW:'\u2199',W:'\u2190',NW:'\u2196' }[role] : (entry?.glyph || '?'));
        pad.style.cssText = 'display:flex;align-items:center;justify-content:center;font-size:14px;' +
          `color:${on ? '#7fd8ff' : 'rgba(255,255,255,0.75)'};` +
          (W * H > 1 ? 'border:1px solid rgba(127,216,255,0.12);' : '');
        pad.dataset.role = role; pad.dataset.strength = strength;
      }
      wrap.appendChild(pad);
    }
    this._wireWidget(wrap, key, c, r, w);
    return wrap;
  },

  _makeViewWidget(key, c, r, w) {
    const { W, H } = this._wh(w);
    const sizing = this._sizing && this._sizing.key === key;
    const wrap = document.createElement('div');
    wrap.style.cssText = this._baseCellStyle(c, r, W, H) +
      `background:var(--ui-bg,rgba(10,14,22,0.88));border:1px solid ${sizing ? '#ffd77f' : 'rgba(127,255,170,0.4)'};` +
      'display:flex;flex-direction:column;align-items:stretch;justify-content:flex-start;overflow:hidden;padding:3px 5px;' +
      (sizing ? 'box-shadow:0 0 14px rgba(255,215,127,0.5);' : '');
    wrap.className = 'gg-tween';
    wrap.dataset.key = key;
    GuiEditor.fillView(wrap, w, W, H, this._cell);
    this._wireWidget(wrap, key, c, r, w);
    return wrap;
  },

  _makeWheelWidget(key, c, r, w) {
    const { W, H } = this._wh(w);
    const sizing = this._sizing && this._sizing.key === key;
    const wrap = document.createElement('div');
    wrap.style.cssText = this._baseCellStyle(c, r, W, H) +
      `background:rgba(8,10,18,0.6);border:1px solid ${sizing ? '#ffd77f' : 'rgba(120,220,255,0.45)'};` +
      'overflow:hidden;' + (sizing ? 'box-shadow:0 0 14px rgba(255,215,127,0.5);' : '');
    wrap.className = 'gg-tween';
    wrap.dataset.key = key;
    const { wPx, hPx } = (() => {
      const wPx = W * this._cell + (W - 1) * this._gap;
      const hPx = H * this._cell + (H - 1) * this._gap;
      return { wPx, hPx };
    })();
    const cv = document.createElement('canvas');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';
    wrap.appendChild(cv);
    try { WorkWheel.claim(cv, wPx, hPx); } catch (_) {}
    this._wireWidget(wrap, key, c, r, w);
    return wrap;
  },

  fillView(wrap, w, W, H, cellPx) {
    const hPx = H * cellPx;
    if (w.id === 'updates') {
      const lh = 13;
      const n = Math.max(1, Math.floor((hPx - 16) / lh));
      const hist = (window.UpdateFeed?.history?.(n)) || [];
      let html = `<span style="font-size:8px;letter-spacing:0.5px;color:rgba(255,255,255,0.45);pointer-events:none">UPDATES</span>`;
      for (const it of hist) {
        const col = window.UpdateFeed?.levelColor?.(it.level) || 'rgba(130,210,255,0.95)';
        html += `<span style="font:9px 'Space Mono',monospace;line-height:${lh}px;color:${col};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none">${String(it.msg).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</span>`;
      }
      if (!hist.length) html += `<span style="font-size:9px;color:rgba(255,255,255,0.35);pointer-events:none">\u2014 quiet \u2014</span>`;
      wrap.innerHTML = html;
      wrap.dataset.view = 'updates';
      return;
    }
    const path = w.id.slice(5);
    const st = KnobList.getStat(path);
    // → ge_widgets.md#fillview
    const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const vfz = Math.max(11, Math.min(26, 8 + Math.min(W, H) * 6));
    wrap.innerHTML =
      `<span style="font-size:8px;letter-spacing:0.5px;color:rgba(255,255,255,0.45);pointer-events:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(st?.name || path)}</span>` +
      `<span class="gg-stat-val" data-stat-path="${esc(path)}" style="flex:1;display:flex;align-items:center;justify-content:center;` +
      `font:${vfz}px 'Space Mono',monospace;color:#7fffaa;font-variant-numeric:tabular-nums;pointer-events:none;overflow:hidden;text-align:center;word-break:break-all">${esc(KnobList.readStat(path))}</span>`;
    wrap.dataset.view = 'stat';
  },

  _makeKnobWidget(key, c, r, w) {
    const kid = w.id.slice(5);
    const k = KnobList.get(kid);
    const sizing = this._sizing && this._sizing.key === key;
    const { W, H } = this._wh(w);
    const wrap = document.createElement('div');
    wrap.style.cssText = this._baseCellStyle(c, r, W, H) +
      `background:var(--ui-bg,rgba(14,20,30,0.85));border:1px solid ${sizing ? '#ffd77f' : 'rgba(255,215,127,0.55)'};` +
      'display:grid;overflow:hidden;grid-template-columns:1fr 1.6fr 1fr;grid-template-rows:1fr;' +
      (sizing ? 'box-shadow:0 0 14px rgba(255,215,127,0.5);' : '');
    wrap.className = 'gg-tween';
    wrap.dataset.key = key;
    const manual = KnobList.isManual(kid);
    const fz = 10 + Math.min(W, H) * 2;
    const mk = (zone, html, extra = '') => {
      const p = document.createElement('div');
      p.innerHTML = html;
      p.dataset.knob = zone;
      p.style.cssText = 'display:flex;flex-direction:column;align-items:center;justify-content:center;' +
        `font-size:${fz}px;color:rgba(255,255,255,0.8);` + extra;
      wrap.appendChild(p);
      return p;
    };
    mk('-', '\u2212', 'border-right:1px solid rgba(255,215,127,0.15);font-weight:700;');
    mk('mid',
      `<span style="font-size:${Math.max(7, fz - 4)}px;color:rgba(255,255,255,0.5);pointer-events:none;max-width:100%;overflow:hidden;white-space:nowrap">${k?.name || kid}</span>` +
      `<span class="gg-knob-val" data-knob-key="${kid}" style="pointer-events:none;font-variant-numeric:tabular-nums;color:${manual ? '#ffd77f' : '#7fd8ff'}">${KnobList.valueLabel(kid)}${manual ? '' : '\u00b7A'}</span>`,
      'line-height:1.15;');
    mk('+', '+', 'border-left:1px solid rgba(255,215,127,0.15);font-weight:700;');
    wrap.title = k ? `${k.name} (${k.panel}) \u2014 tap center for AUTO` : kid;
    this._wireWidget(wrap, key, c, r, w);
    return wrap;
  },

  _wireWidget(wrap, key, c, r, w) {
    let timer = null, dragging = false, moved = false, down = null;
    wrap.addEventListener('pointerdown', (e) => {
      e.stopPropagation(); e.preventDefault();
      moved = false; down = { x: e.clientX, y: e.clientY };
      wrap.setPointerCapture?.(e.pointerId);
      // → ge_widgets.md#wirewidget
      timer = setTimeout(() => { timer = null; dragging = 'move'; wrap.style.opacity = '0.6'; this._barWrap?.classList.add('gg-hidden'); }, LONG_MS);
    });
    wrap.addEventListener('pointermove', (e) => {
      if (dragging === 'move') {
        moved = true;
        const cell = this._cellAt(e.clientX, e.clientY);
        if (cell) {
          const { x, y } = this._cellPx(cell.c, cell.r);
          wrap.style.left = `${x}px`; wrap.style.top = `${y}px`;
          const { W, H } = this._wh(w);
          const ok = this._fits(cell.c, cell.r, W, H, key);
          wrap.style.boxShadow = ok ? '0 0 0 2px #7fffaa, 0 4px 14px rgba(0,0,0,0.5)'
                                    : '0 0 0 2px #ff6b6b, 0 4px 14px rgba(0,0,0,0.5)';
        }
      }
    });
    wrap.addEventListener('pointerup', (e) => {
      e.stopPropagation();
      if (timer) { clearTimeout(timer); timer = null; }
      if (dragging === 'move') {
        wrap.style.opacity = '';
        wrap.style.boxShadow = '';
        const dist = down ? Math.hypot(e.clientX - down.x, e.clientY - down.y) : 0;
        if (dist < 12) {
          this._openSats(key, c, r, w);
        } else {
          const cell = this._cellAt(e.clientX, e.clientY);
          const { W, H } = this._wh(w);
          if (cell && this._fits(cell.c, cell.r, W, H, key)) this._move(key, cell.c, cell.r);
          this._sizing = null;
          this._render();
        }
      } else if (!moved) {
        if (w.id.startsWith('stat:') || w.id === 'updates') {
        } else if (w.id.startsWith('knob:')) {
          this._knobTap(w.id.slice(5), e.target?.dataset?.knob || 'mid');
        } else {
          const role = e.target?.dataset?.role || 'prime';
          const strength = Math.max(1, +(e.target?.dataset?.strength || 1));
          InDroplist.dispatch(w.id, role, { strength });
        }
        wrap.style.animation = 'gg-pulse 0.35s ease-in-out 1';
        setTimeout(() => { wrap.style.animation = ''; if (this.open) this._render(); }, 360);
      }
      dragging = false;
      this._barWrap?.classList.remove('gg-hidden');
    });
    wrap.addEventListener('pointercancel', () => { if (timer) clearTimeout(timer); timer = null; dragging = false; wrap.style.opacity = ''; wrap.style.boxShadow = ''; this._barWrap?.classList.remove('gg-hidden'); });
  },
};
