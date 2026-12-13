// → gm_widgets.md#file
// @role: materialising each widget kind into real tappable DOM — 266 lines, the largest part. Triggers fire, mode pads radio, knobs turn
import { LONG_PRESS_MS } from '../../../buttons/bu_button-registry.js';
import { WorkWheel } from '../../../debug/de_work-wheel.js';
import { InDroplist } from '../../../input/in_droplist.js';
import { KeyHealth } from '../../../input/in_key-health.js';
import { VirtualKeyboard } from '../../../input/in_virtual-keyboard.js';
import { GuiEditor } from '../ma_html-gui-editor.js';
import { KnobList } from '../ma_knob-list.js';
import { PanelPort } from '../ma_panel-port.js';
import { FlowPort } from '../../../debug/flow/fl_port.js';
import { PianoPort } from '../../../debug/fps-piano/fp_port.js';

export const widgets = {
  _buttonWidget(c, r, w) {
    const entry = InDroplist.get(w.id);
    if (!entry) return null;
    const { W, H } = GuiEditor._wh(w);
    const { x, y, wPx, hPx } = this._frame(c, r, W, H);
    const wrap = document.createElement('div');
    wrap.dataset.mid = w.id;
    wrap.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${wPx}px;height:${hPx}px;` +
      'pointer-events:auto;border-radius:10px;background:var(--ui-bg,rgba(14,20,30,0.85));' +
      'border:1px solid rgba(127,216,255,0.5);display:grid;overflow:hidden;touch-action:none;user-select:none;' +
      `grid-template-columns:repeat(${W},1fr);grid-template-rows:repeat(${H},1fr);`;
    const grownModes = entry.kind === 'modes' && W * H > 1 ? entry.modes : null;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const pad = document.createElement('div');
      if (grownModes) {
        const m = grownModes[j * W + i];
        pad.textContent = m ? m.glyph : (entry.glyph || '?');
        pad.dataset.role = m ? `mode:${m.id}` : 'prime';
        pad.dataset.strength = 1;
        pad.dataset.modeId = m ? m.id : '';
      } else {
        const { role, strength } = GuiEditor.clusterRole(i, j, W, H);
        pad.textContent = role === 'prime' ? (entry.glyph || '?') :
          (entry.directional ? { N: '\u2191', NE: '\u2197', E: '\u2192', SE: '\u2198', S: '\u2193', SW: '\u2199', W: '\u2190', NW: '\u2196' }[role] : (entry.glyph || '?'));
        pad.dataset.role = role; pad.dataset.strength = strength;
      }
      pad.style.cssText = 'display:flex;align-items:center;justify-content:center;font-size:14px;' +
        (W * H > 1 ? 'border:1px solid rgba(127,216,255,0.12);' : '');
      wrap.appendChild(pad);
    }
    // → gm_widgets.md#buttonwidget
    let lpTimer = null, lpFired = false;
    wrap.addEventListener('pointerdown', (e) => {
      e.stopPropagation(); e.preventDefault();
      lpFired = false;
      clearTimeout(lpTimer);
      const heldMode = e.target && e.target.dataset ? e.target.dataset.modeId : '';
      lpTimer = setTimeout(() => {
        let spoke = false;
        try {
          spoke = (heldMode && InDroplist.dialMode)
            ? InDroplist.dialMode(w.id, heldMode)
            : InDroplist.cycleMode(w.id);
        } catch (err) { this.failsafe(err); return; }
        if (!spoke) return;
        lpFired = true;
        wrap.style.animation = 'gg-pulse 0.3s ease-in-out 1';
        setTimeout(() => { wrap.style.animation = ''; }, 320);
        this._syncStates();
      }, LONG_PRESS_MS);
    });
    wrap.addEventListener('pointerleave', () => clearTimeout(lpTimer));
    wrap.addEventListener('pointerup', (e) => {
      e.stopPropagation();
      clearTimeout(lpTimer);
      if (lpFired) return;
      const role = e.target?.dataset?.role || 'prime';
      const strength = Math.max(1, +(e.target?.dataset?.strength || 1));
      try { InDroplist.dispatch(w.id, role, { strength }); } catch (err) { this.failsafe(err); return; }
      wrap.style.animation = 'gg-pulse 0.3s ease-in-out 1';
      setTimeout(() => { wrap.style.animation = ''; }, 320);
      this._syncStates();
    });
    this._paintButton(wrap, entry);
    return wrap;
  },

  // → gm_widgets.md#widgets

  _keyWidget(c, r, w) {
    const kid = w.id.slice(4);
    const entry = InDroplist.get(w.id);
    const { W, H } = GuiEditor._wh(w);
    const { x, y, wPx, hPx } = this._frame(c, r, W, H);
    const wrap = document.createElement('div');
    wrap.dataset.mid = w.id;
    wrap.dataset.vkey = kid;
    const fz = Math.max(11, Math.min(22, Math.min(wPx, hPx) * 0.42));
    // → gm_widgets.md#keywidget
    const hk = VirtualKeyboard.hotkeyFor(kid);
    const hs = hk ? KeyHealth.state(hk) : 'grey';
    const col = KeyHealth.COLORS[hs];
    wrap.title = hk ? `'${hk}' — ${KeyHealth.why(hk)}` : 'Sends its character; no engine binding.';
    wrap.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${wPx}px;height:${hPx}px;` +
      `pointer-events:auto;border-radius:8px;background:${col.fill};` +
      `border:1px solid ${col.line};display:flex;align-items:center;justify-content:center;` +
      `font:600 ${fz}px system-ui;color:${col.text};overflow:hidden;` +
      'touch-action:none;user-select:none;';
    wrap.textContent = VirtualKeyboard.label(kid);

    let down = false;
    const paint = (on) => {
      wrap.style.background = on ? 'rgba(255,255,255,0.22)' : col.fill;
      wrap.style.borderColor = on ? 'rgba(255,255,255,0.9)' : col.line;
    };
    const up = () => {
      if (!down) return;
      down = false; paint(false);
      try { VirtualKeyboard.release(kid); } catch (err) { console.error('[Materializer] key release:', err); }
      this._syncStates();                  // → gm_widgets.md#up
    };
    wrap.addEventListener('pointerdown', (e) => {
      e.stopPropagation(); e.preventDefault();
      down = true; paint(true);
      try { VirtualKeyboard.press(kid); } catch (err) { console.error('[Materializer] key press:', err); }
      this._syncStates();
    });
    wrap.addEventListener('pointerup', (e) => { e.stopPropagation(); up(); });
    wrap.addEventListener('pointercancel', up);
    wrap.addEventListener('pointerleave', up);
    if (entry) this._paintButton(wrap, entry);
    return wrap;
  },

  _knobWidget(c, r, w) {
    const kid = w.id.slice(5);
    const { W, H } = GuiEditor._wh(w);
    const { x, y, wPx, hPx } = this._frame(c, r, W, H);
    const wrap = document.createElement('div');
    wrap.dataset.mid = w.id;
    wrap.dataset.viewt = GuiEditor.rateOf(w);
    wrap.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${wPx}px;height:${hPx}px;` +
      'pointer-events:auto;border-radius:10px;background:var(--ui-bg,rgba(14,20,30,0.85));' +
      'border:1px solid rgba(255,215,127,0.55);display:grid;overflow:hidden;touch-action:none;user-select:none;' +
      'grid-template-columns:1fr 1.6fr 1fr;grid-template-rows:1fr;';
    const fz = 10 + Math.min(W, H) * 2;
    const mk = (zone, html, extra = '') => {
      const p = document.createElement('div');
      p.innerHTML = html;
      p.dataset.knob = zone;
      p.style.cssText = 'display:flex;flex-direction:column;align-items:center;justify-content:center;' +
        `font-size:${fz}px;color:rgba(255,255,255,0.8);` + extra;
      wrap.appendChild(p);
    };
    const name = KnobList.get(kid)?.name || kid;
    mk('-', '\u2212', 'border-right:1px solid rgba(255,215,127,0.15);font-weight:700;');
    mk('mid',
      `<span style="font-size:${Math.max(7, fz - 4)}px;color:rgba(255,255,255,0.5);pointer-events:none;max-width:100%;overflow:hidden;white-space:nowrap">${name}</span>` +
      `<span class="gg-knob-val" data-knob-key="${kid}" style="pointer-events:none;font-variant-numeric:tabular-nums"></span>`,
      'line-height:1.15;');
    mk('+', '+', 'border-left:1px solid rgba(255,215,127,0.15);font-weight:700;');
    // → gm_widgets.md#knobwidget
    let rptDelay = null, rptTimer = null, repeated = false;
    const step = (zone) => {
      try {
        const g = KnobList.governor(kid);
        if (g) { if (zone === '+') g.multiply(); else if (zone === '-') g.divide(); }
        // → gm_widgets.md#step
        else if (!this._knobWarned?.has(kid)) {
          (this._knobWarned ||= new Set()).add(kid);
          console.warn(`[Materializer] knob '${kid}' has no governor — unknown module, bad path, or a spec this Governor can't step. The widget is inert.`);
          try { window.UpdateFeed?.error(`KNOB ${kid} — no governor, inert`); } catch (_) {}
        }
      } catch (err) { this.failsafe(err); return; }
      this._syncStates();
    };
    const stopRpt = () => { clearTimeout(rptDelay); clearInterval(rptTimer); rptDelay = rptTimer = null; };
    wrap.addEventListener('pointerdown', (e) => {
      e.stopPropagation(); e.preventDefault();
      repeated = false;
      const zone = e.target?.dataset?.knob;
      if (zone === '+' || zone === '-') {
        rptDelay = setTimeout(() => {
          rptTimer = setInterval(() => { repeated = true; step(zone); }, 150);
        }, LONG_PRESS_MS);
      }
    });
    wrap.addEventListener('pointerleave', stopRpt);
    wrap.addEventListener('pointerup', (e) => {
      e.stopPropagation();
      stopRpt();
      if (repeated) return;
      const zone = e.target?.dataset?.knob || 'mid';
      if (zone === '+' || zone === '-') step(zone);
      else {
        try { KnobList.toggleAuto(kid); } catch (err) { this.failsafe(err); return; }
        this._syncStates();
      }
    });
    if (!KnobList.loaded) KnobList.load().then(() => this._syncStates());
    this._syncStates();
    return wrap;
  },

  _viewWidget(c, r, w) {
    const { W, H } = GuiEditor._wh(w);
    const { x, y, wPx, hPx, cell } = this._frame(c, r, W, H);
    const wrap = document.createElement('div');
    wrap.dataset.mid = w.id;
    wrap.dataset.vieww = W; wrap.dataset.viewh = H;
    wrap.dataset.viewt = GuiEditor.rateOf(w);
    wrap.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${wPx}px;height:${hPx}px;` +
      'pointer-events:none;border-radius:10px;background:rgba(10,14,22,0.72);' +
      'border:1px solid rgba(127,255,170,0.3);display:flex;flex-direction:column;align-items:stretch;' +
      'justify-content:flex-start;overflow:hidden;padding:3px 5px;user-select:none;';
    GuiEditor.fillView(wrap, w, W, H, cell);
    // → gm_widgets.md#viewwidget
    if (w.id.startsWith('stat:') && !KnobList.loaded) KnobList.load().then(() => this._syncStates());
    return wrap;
  },

  _wheelWidget(c, r, w) {
    const { W, H } = GuiEditor._wh(w);
    const { x, y, wPx, hPx } = this._frame(c, r, W, H);
    const wrap = document.createElement('div');
    wrap.dataset.mid = w.id;
    wrap.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${wPx}px;height:${hPx}px;` +
      'pointer-events:auto;border-radius:10px;background:rgba(8,10,18,0.6);' +
      'border:1px solid rgba(120,220,255,0.35);overflow:hidden;touch-action:none;user-select:none;';
    const cv = document.createElement('canvas');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';
    wrap.appendChild(cv);
    try { WorkWheel.claim(cv, wPx, hPx); } catch (err) { console.error('[Materializer] wheel claim failed:', err?.stack || err); }
    // → gm_widgets.md#wheelwidget
    let downAt = 0;
    wrap.addEventListener('pointerdown', (e) => { e.stopPropagation(); downAt = performance.now(); });
    wrap.addEventListener('pointerup', (e) => {
      e.stopPropagation();
      if (performance.now() - downAt < 400) { try { WorkWheel.hostTap(); } catch (_) {} }
    });
    return wrap;
  },

  // → gm_widgets.md#pianowidget
  // A PIANO SECTION IN A CELL. Same shape as the wheel and the port: a canvas
  // filling the wrapper, claimed by the surface, painted from the loop.
  //
  // POINTER-EVENTS OFF, AND THAT IS THE HONEST STATE. These five sections are
  // readers — the board reports frames, the three clocks report rates. None of
  // them is settable, so a widget that swallowed taps would swallow them for
  // nothing and stop the editor from picking the cell up to move it. The rate
  // ladder and the alpha strip are not here for exactly this reason: they need
  // hit-testing against a rectangle the Piano does not own, and half a control
  // is worse than none.
  _pianoWidget(c, r, w) {
    const { W, H } = GuiEditor._wh(w);
    const { x, y, wPx, hPx } = this._frame(c, r, W, H);
    const wrap = document.createElement('div');
    wrap.dataset.mid = w.id;
    wrap.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${wPx}px;height:${hPx}px;` +
      'pointer-events:none;border-radius:10px;overflow:hidden;user-select:none;';
    const cv = document.createElement('canvas');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';
    wrap.appendChild(cv);
    const id = w.id.slice(6);
    try { PianoPort.claim(cv, wPx, hPx, id); }
    catch (err) { console.error('[Materializer] piano section claim failed:', id, err?.stack || err); }
    return wrap;
  },

  // → gm_widgets.md#flowwidget
  // THE SAME SHAPE AS _pianoWidget AND NOT A GENERALISATION OF IT. Two ports
  // with one claim contract is ru_08 satisfied; one function serving two ports
  // through a prefix table is a third producer that would have to be kept in
  // step with both. When there is a third port this becomes an argument worth
  // having. With two it is not.
  _flowWidget(c, r, w) {
    const { W, H } = GuiEditor._wh(w);
    const { x, y, wPx, hPx } = this._frame(c, r, W, H);
    const wrap = document.createElement('div');
    wrap.dataset.mid = w.id;
    wrap.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${wPx}px;height:${hPx}px;` +
      'pointer-events:none;border-radius:10px;overflow:hidden;user-select:none;';
    const cv = document.createElement('canvas');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';
    wrap.appendChild(cv);
    const id = w.id.slice(5);
    try { FlowPort.claim(cv, wPx, hPx, id); }
    catch (err) { console.error('[Materializer] flow section claim failed:', id, err?.stack || err); }
    return wrap;
  },

  _portWidget(c, r, w) {
    const { W, H } = GuiEditor._wh(w);
    const { x, y, wPx, hPx } = this._frame(c, r, W, H);
    const wrap = document.createElement('div');
    wrap.dataset.mid = w.id;
    wrap.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${wPx}px;height:${hPx}px;` +
      'pointer-events:auto;border-radius:10px;background:rgba(6,9,16,0.66);' +
      'border:1px solid rgba(160,200,255,0.32);overflow:hidden;touch-action:none;user-select:none;';
    const cv = document.createElement('canvas');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';
    wrap.appendChild(cv);
    const ids = w.id.startsWith('port:')
      ? w.id.slice(5).split(',').map(t => t.trim()).filter(Boolean)
      : [];
    try {
      PanelPort.claim(cv, wPx, hPx, ids);
      if (w.arrange) PanelPort.setArrange(w.arrange);
      if (w.fit === 'manual' && w.scale) PanelPort.setScale(w.scale); else PanelPort.setMode('fit');
    } catch (err) { console.error('[Materializer] port claim failed:', err?.stack || err); }
    // → gm_widgets.md#portwidget
    wrap.addEventListener('pointerdown', (e) => {
      if (PanelPort.pointerDown(e.clientX, e.clientY)) { e.stopPropagation(); wrap.setPointerCapture?.(e.pointerId); }
    });
    wrap.addEventListener('pointermove', (e) => {
      if (PanelPort.pointerMove(e.clientX, e.clientY)) e.stopPropagation();
    });
    wrap.addEventListener('pointerup', (e) => {
      if (PanelPort.pointerUp(e.clientX, e.clientY)) e.stopPropagation();
    });
    return wrap;
  },
};
