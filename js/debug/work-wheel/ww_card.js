// → ww_card.md#file
// @role: the card — building it, syncing it, drawing it. A part of WorkWheel, assembled by the barrel
import { LONG_PRESS_MS } from '../../buttons/bu_button-registry.js';
import { DEBUG_STATE } from '../de_state.js';

export const card = {
  _syncCard() {
    if (typeof document === 'undefined') return;
    if (!this._host || !this._popOpen) {            // → ww_card.md#synccard
      if (this._cardEl) { this._cardEl.style.opacity = '0'; this._cardEl.style.pointerEvents = 'none'; }
      return;
    }
    if (!this._cardEl) this._buildCard();
    const el = this._cardEl;
    el.querySelector('.gg-ww-rate').textContent = `a steady ${this.offer || this.rgv}.`;
    const r = this._host.canvas.getBoundingClientRect();
    const W = 232, H = 92;
    let left = r.left - W - 8;
    if (left < 6) left = r.right + 8;
    const top = Math.max(6, Math.min(window.innerHeight - H - 6, r.top + r.height / 2 - H / 2));
    el.style.left = `${left}px`;
    el.style.top  = `${top}px`;
    el.style.opacity = '1';
    el.style.pointerEvents = 'auto';
  },

  _buildCard() {
    const el = document.createElement('div');
    el.className = 'gg-tween';
    el.style.cssText = 'position:fixed;z-index:96;width:232px;height:92px;box-sizing:border-box;' +
      'padding:10px 12px;border-radius:10px;background:rgba(10,12,22,0.96);' +
      'border:1px solid rgba(255,205,90,0.55);box-shadow:0 4px 18px rgba(0,0,0,0.6);' +
      'font:system-ui;color:#dfe9f5;opacity:0;pointer-events:none;transition:opacity 200ms ease;';
    el.addEventListener('pointerdown', (ev) => ev.stopPropagation());
    el.innerHTML =
      '<div style="font:700 12px system-ui;color:rgba(255,205,90,0.95);margin-bottom:2px">Hi Captain.</div>' +
      '<div style="font:10px system-ui;color:rgba(225,235,250,0.9);line-height:1.35">Your Screen plays a constant higher refresh rate — <span class="gg-ww-rate">a steady ' + (this.offer || this.rgv) + '.</span></div>' +
      '<div style="font:10px system-ui;color:rgba(180,200,225,0.75);margin-top:3px">Hold the \u2699\ufe0f to match the refresh rate.</div>';
    // → ww_card.md#buildcard
    const gear = document.createElement('div');
    gear.textContent = '\u2699\ufe0f';
    gear.title = 'Hold to adopt the measured refresh rate';
    gear.style.cssText = 'position:absolute;right:10px;bottom:10px;width:30px;height:30px;border-radius:7px;' +
      'display:flex;align-items:center;justify-content:center;font-size:15px;cursor:pointer;' +
      'background:rgba(24,28,42,0.95);border:1px solid rgba(255,205,90,0.6);touch-action:none;user-select:none;';
    let hold = null;
    const arm = (ev) => {
      ev.stopPropagation(); ev.preventDefault();
      gear.style.background = 'rgba(60,50,20,0.95)';
      hold = setTimeout(() => { hold = null; this.adopt(); this._syncCard(); }, LONG_PRESS_MS);
    };
    const disarm = (ev) => {
      if (ev) ev.stopPropagation();
      gear.style.background = 'rgba(24,28,42,0.95)';
      if (hold) { clearTimeout(hold); hold = null; }
    };
    gear.addEventListener('pointerdown', arm);
    gear.addEventListener('pointerup', disarm);
    gear.addEventListener('pointerleave', disarm);
    gear.addEventListener('pointercancel', disarm);
    el.appendChild(gear);
    document.body.appendChild(el);
    this._cardEl = el;
  },

  // → ww_card.md#card

  _drawCard(ctx, at, dpr, now) {
    const want = this._popOpen ? 1 : 0;
    this._pop += (want - this._pop) * 0.22;           // → ww_card.md#drawcard
    if (this._pop < 0.01) { this._pop = 0; this._gearBox = null; return; }

    const t = this._pop;
    const W = 248 * dpr;
    const H = 96 * dpr;
    const x = -W * (1 - t);                           // → ww_card.md#x
    const y = at.y - H / 2;
    const s = DEBUG_STATE.style;

    ctx.save();
    ctx.globalAlpha = Math.min(1, t * 1.4);

    ctx.beginPath();
    ctx.roundRect(x, y, W, H, 8 * dpr);
    ctx.fillStyle = 'rgba(10,12,22,0.94)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,205,90,0.55)';
    ctx.lineWidth = 1.5 * dpr;
    ctx.stroke();

    const pad = 12 * dpr;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    ctx.font = `bold ${11 * dpr}px ${s.font}`;
    ctx.fillStyle = 'rgba(255,205,90,0.95)';
    ctx.fillText('Hi Captain.', x + pad, y + pad);

    ctx.font = `${9.5 * dpr}px ${s.font}`;
    ctx.fillStyle = 'rgba(225,235,250,0.9)';
    ctx.fillText('Your Screen plays a constant higher', x + pad, y + pad + 16 * dpr);
    ctx.fillText(`refresh rate — a steady ${this.offer || this.rgv}.`, x + pad, y + pad + 28 * dpr);
    ctx.fillStyle = 'rgba(180,200,225,0.75)';
    ctx.fillText('Hold the ⚙️ to match the refresh rate.', x + pad, y + pad + 46 * dpr);

    const gs = 26 * dpr;
    const gx = x + W - pad - gs;
    const gy = y + H - pad - gs;
    this._gearBox = { x: gx, y: gy, w: gs, h: gs };

    ctx.beginPath();
    ctx.roundRect(gx, gy, gs, gs, 6 * dpr);
    ctx.fillStyle = this._gearDown ? 'rgba(60,50,20,0.95)' : 'rgba(24,28,42,0.95)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,205,90,0.6)';
    ctx.lineWidth = 1 * dpr;
    ctx.stroke();

    if (this._gearDown) {
      const p = Math.min(1, (now - this._gearAt) / 600);
      ctx.beginPath();
      ctx.moveTo(gx + gs / 2, gy + gs / 2);
      ctx.arc(gx + gs / 2, gy + gs / 2, gs * 0.44, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255,205,90,0.30)';
      ctx.fill();
    }

    ctx.font = `${13 * dpr}px ${s.font}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(255,205,90,0.95)';
    ctx.fillText('⚙️', gx + gs / 2, gy + gs / 2 + dpr);

    ctx.restore();
  },

};
