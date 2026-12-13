// → ui_session-clock.md#file
// @role: THE SESSION CLOCK — an hour is enough, stand up. It lives in the engine because the thing that knows you are still working is the thing you are still working in; a phone alarm gets dismissed by reflex
const KEY   = 'gg-session-clock';
const OFF   = 'gg-session-clock-off';
const HOUR_MS   = 60 * 60 * 1000;
const BREAK_GAP = 15 * 60 * 1000;    // → ui_session-clock.md#break-gap
const SNOOZE_MS = 20 * 60 * 1000;
const BEAT_MS   = 30 * 1000;

const now = () => Date.now();
const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (_) { return null; } };
const save = (o) => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (_) {} };

export const SessionClock = {
  _s: null,
  _timer: 0,
  _card: null,

  init() {
    try { if (localStorage.getItem(OFF) === '1') return; } catch (_) {}

    const t = now();
    const prev = load();
    // → ui_session-clock.md#init
    this._s = (prev && (t - (prev.last || 0)) < BREAK_GAP)
      ? { start: prev.start || t, last: t, warnedAt: prev.warnedAt || 0 }
      : { start: t, last: t, warnedAt: 0 };
    save(this._s);

    const touch = () => { this._s.last = now(); };
    for (const ev of ['pointerdown', 'keydown', 'touchstart', 'wheel']) {
      try { window.addEventListener(ev, touch, { passive: true }); } catch (_) {}
    }
    try {
      document.addEventListener('visibilitychange', () => { if (!document.hidden) this._beat(); });
    } catch (_) {}

    this._timer = setInterval(() => this._beat(), BEAT_MS);
    window._SessionClock = this;
  },

  // → ui_session-clock.md#sessionclock
  get minutes() { return this._s ? Math.floor((now() - this._s.start) / 60000) : 0; },

  _beat() {
    if (!this._s) return;
    const t = now();
    // → ui_session-clock.md#beat
    if (t - this._s.last >= BREAK_GAP) { this._s = { start: t, last: t, warnedAt: 0 }; save(this._s); return; }
    this._s.last = t;
    save(this._s);

    const due = (t - this._s.start) >= HOUR_MS;
    const quiet = this._s.warnedAt && (t - this._s.warnedAt) < SNOOZE_MS;
    if (due && !quiet && !this._card) this._show();
  },

  reset() { this._s = { start: now(), last: now(), warnedAt: 0 }; save(this._s); this._card?.remove(); this._card = null; },

  _show() {
    const mins = this.minutes;
    this._s.warnedAt = now(); save(this._s);

    const c = document.createElement('div');
    this._card = c;
    c.className = 'gg-win gg-win--banner gg-win--rest';

    const h = document.createElement('div');
    h.className = 'gg-win__resthead';
    h.textContent = `${Math.floor(mins / 60)}h ${mins % 60}m without a real break, Captain.`;

    const b = document.createElement('div');
    b.className = 'gg-win__restbody';
    b.innerHTML =
      'Stand up. Roll the shoulders back, open the chest, let the lower back ' +
      'unlock \u2014 the phone posture is the one that hurts later.<br>' +
      '<span class="gg-win__restsub">Water. A walk to another room. ' +
      'Look at something far away for a minute. A shower is not a waste of time.</span><br>' +
      '<span class="gg-win__restfine">The sim keeps running. Nothing is lost by leaving it.</span>';

    const row = document.createElement('div');
    row.className = 'gg-win__alertrow gg-win__alertrow--wrap';

    const took = document.createElement('b');
    took.textContent = 'TAKING A BREAK';
    took.className = 'gg-win__btn gg-win__btn--rest';
    took.addEventListener('click', () => this.reset());

    const later = document.createElement('b');
    later.textContent = 'LATER';
    later.className = 'gg-win__btn gg-win__btn--ghost';
    later.addEventListener('click', () => { c.remove(); this._card = null; });

    const never = document.createElement('b');
    never.textContent = 'STOP ASKING';
    never.className = 'gg-win__btn gg-win__btn--quiet';
    never.addEventListener('click', () => {
      try { localStorage.setItem(OFF, '1'); } catch (_) {}
      clearInterval(this._timer);
      c.remove(); this._card = null;
      // → ui_session-clock.md#show
    });

    row.appendChild(took); row.appendChild(later); row.appendChild(never);
    c.appendChild(h); c.appendChild(b); c.appendChild(row);
    document.body.appendChild(c);
  },
};

export default SessionClock;
