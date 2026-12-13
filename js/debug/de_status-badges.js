// → de_status-badges.md#file
// @role: LOADED and BATTERY, placeable like any button, both under the two-gesture law. LOADED reads the Paster, because the boot veil lifts on a 10s dead-man timer — that means time passed, not that everything arrived
import { Paster } from '../boot/bo_paster.js';

// → de_status-badges.md#card
let _card = null;

function showCard(title, rowsHtml) {
  closeCard();
  if (typeof document === 'undefined') return;
  const d = document.createElement('div');
  d.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:97;' +
    'width:min(90vw,340px);max-height:70vh;overflow-y:auto;-webkit-overflow-scrolling:touch;' +
    'padding:12px 14px;border-radius:12px;background:rgba(10,13,21,0.985);' +
    'border:1px solid rgba(127,216,255,0.5);color:#dfe9f5;font:11px/1.5 system-ui;' +
    'box-shadow:0 10px 34px rgba(0,0,0,0.75);touch-action:pan-y;';
  d.innerHTML =
    `<div style="font:700 13px system-ui;color:#7fd8ff;margin-bottom:8px">${title}</div>${rowsHtml}` +
    '<div style="margin-top:10px;text-align:center;font:10px system-ui;color:rgba(180,200,225,0.6)">tap anywhere to close</div>';
  d.addEventListener('pointerdown', (e) => { e.stopPropagation(); closeCard(); });
  document.body.appendChild(d);
  _card = d;
  setTimeout(() => document.addEventListener('pointerdown', closeCard, { capture: true, once: true }), 0);
}

function closeCard() {
  if (_card) { _card.remove(); _card = null; }
}

const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

// → de_status-badges.md#bootbadge
export const BootBadge = {
  _count(state) {
    try { return Paster._q.filter((b) => b.state === state).length; } catch (_) { return 0; }
  },
  get total()   { try { return Paster._q.length; } catch (_) { return 0; } },
  get waiting() { return this._count('wait'); },
  get live()    { return this._count('live'); },
  get failed()  { return this._count('fail'); },

  get ready() { return this.total > 0 && this.waiting === 0; },

  face() {
    if (this.total === 0) return '\u00b7';                     // → de_status-badges.md#face
    if (this.waiting > 0) return '\u23f3';
    return this.failed > 0 ? '\u26a0\ufe0f' : '\u2705';
  },

  say() {
    const msg = this.total === 0
      ? 'Boot: conveyor empty — nothing was enqueued'
      : this.waiting > 0
        ? `Loading: ${this.live}/${this.total} admitted, ${this.waiting} waiting`
        : `Fully loaded: ${this.live}/${this.total}${this.failed ? `, ${this.failed} FAILED` : ''}`;
    try { window.UpdateFeed?.push(msg); } catch (_) {}
    console.log(`[Boot] ${msg}`);
    return true;
  },

  show() {
    let q = [];
    try { q = Paster._q.slice(); } catch (_) {}
    const ledger = (() => { try { return Paster.ledger || []; } catch (_) { return []; } })();
    const costOf = (name) => {
      const r = ledger.find((x) => x.name === name);
      return r ? r : null;
    };

    let html = '';
    if (!q.length) {
      html = '<div style="color:rgba(255,205,90,0.9)">The conveyor is empty — no births were enqueued.<br>' +
             'That is not the same as "loaded". Nothing has been asked to load.</div>';
    } else {
      const groups = [...new Set(q.map((b) => b.group))];
      for (const g of groups) {
        html += `<div style="margin:8px 0 3px;font:700 9px system-ui;letter-spacing:1.1px;color:rgba(127,216,255,0.62)">${esc(g)}</div>`;
        for (const b of q.filter((x) => x.group === g)) {
          const r = costOf(b.name);
          const dot = b.state === 'live' ? '#7fffaa' : b.state === 'fail' ? '#ff6b6b' : 'rgba(255,205,90,0.9)';
          const cost = r && r.costMs != null ? `${r.costMs}ms` : (b.state === 'wait' ? 'waiting' : '\u2014');
          const fps = r && r.fps != null ? ` \u00b7 ${r.fps}fps` : '';
          html += '<div style="display:flex;justify-content:space-between;gap:8px;padding:2px 0">' +
                  `<span><span style="color:${dot}">\u25cf</span> ${esc(b.name)}</span>` +
                  `<span style="color:rgba(180,200,225,0.75);white-space:nowrap">${cost}${fps}</span></div>`;
        }
      }
      const bootMs = (() => { try { return Paster.bootMs; } catch (_) { return null; } })();
      const sum = (() => { try { return Paster.sumCost; } catch (_) { return null; } })();
      html += '<div style="margin-top:9px;padding-top:7px;border-top:1px solid rgba(255,255,255,0.1);color:rgba(180,200,225,0.8)">' +
              `${this.live} live \u00b7 ${this.waiting} waiting \u00b7 ${this.failed} failed<br>` +
              (bootMs != null ? `construction ${bootMs}ms` : '') +
              (sum != null ? ` \u00b7 admitted cost ${sum}ms` : '') +
              `<br>phase <b>${esc(Paster._phase)}</b>` +
              '</div>';
    }
    showCard('THE BOOT \u2014 this page', html);
    return true;
  },
};

// → de_status-badges.md#batterybadge
export const BatteryBadge = {
  supported: null,
  level: null,
  charging: false,
  chargingTime: Infinity,
  dischargingTime: Infinity,
  _b: null,

  init() {
    if (this.supported !== null) return;
    try {
      const g = navigator?.getBattery;
      if (typeof g !== 'function') { this.supported = false; return; }
      g.call(navigator).then((b) => {
        this.supported = true;
        this._b = b;
        const read = () => {
          this.level = b.level;
          this.charging = b.charging;
          this.chargingTime = b.chargingTime;
          this.dischargingTime = b.dischargingTime;
        };
        read();
        for (const ev of ['levelchange', 'chargingchange', 'chargingtimechange', 'dischargingtimechange']) {
          try { b.addEventListener(ev, read); } catch (_) {}
        }
      }).catch(() => { this.supported = false; });
    } catch (_) { this.supported = false; }
  },

  get pct() { return this.level == null ? null : Math.round(this.level * 100); },

  face() {
    this.init();
    if (this.supported === false) return '\ud83d\udd0c';
    if (this.pct == null) return '\u2026';
    return this.charging ? `\u26a1${this.pct}` : `${this.pct}%`;
  },

  say() {
    this.init();
    const msg = this.supported === false
      ? 'Battery: not reported by this browser'
      : this.pct == null ? 'Battery: reading\u2026'
      : `Battery ${this.pct}%${this.charging ? ' (charging)' : ''}`;
    try { window.UpdateFeed?.push(msg); } catch (_) {}
    return true;
  },

  show() {
    this.init();
    const mins = (s) => (!Number.isFinite(s) || s <= 0 ? null : `${Math.round(s / 60)} min`);
    let html;
    if (this.supported === false) {
      html = '<div style="color:rgba(255,205,90,0.9)">This browser does not report battery.</div>' +
             '<div style="margin-top:6px;color:rgba(200,215,235,0.8)">The Battery Status API is deprecated and ' +
             'removed in Firefox and Safari, and blocked in insecure contexts. Unsupported here is normal, not a fault.</div>';
    } else if (this.pct == null) {
      html = '<div>Reading\u2026</div>';
    } else {
      const toFull  = this.charging ? mins(this.chargingTime) : null;
      const toEmpty = !this.charging ? mins(this.dischargingTime) : null;
      html =
        `<div style="font:700 26px system-ui;color:${this.pct <= 15 ? '#ff6b6b' : this.pct <= 35 ? '#ffd77f' : '#7fffaa'}">` +
        `${this.pct}%</div>` +
        `<div style="margin-top:2px">${this.charging ? '\u26a1 charging' : 'on battery'}</div>` +
        (toFull  ? `<div style="color:rgba(180,200,225,0.8)">full in ~${toFull}</div>` : '') +
        (toEmpty ? `<div style="color:rgba(180,200,225,0.8)">empty in ~${toEmpty}</div>` : '') +
        '<div style="margin-top:10px;padding-top:7px;border-top:1px solid rgba(255,255,255,0.1);color:rgba(180,200,225,0.72)">' +
        '<b>This is not a power meter.</b> The browser reports a percentage only \u2014 never CPU watts, ' +
        'draw, or heat. The workload estimator is the honest way to see cost; this is just the charge.</div>';
    }
    showCard('BATTERY', html);
    return true;
  },
};

if (typeof window !== 'undefined') {
  window._BootBadge = BootBadge;
  window._BatteryBadge = BatteryBadge;
}
