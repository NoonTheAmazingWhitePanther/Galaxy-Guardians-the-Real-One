// → pr_store.md#file
// @role: THE PROFILE — who is working and for how long. TIME WORKED IS COUNTED, NOT COMPUTED: active ticks while the page is visible, because now-minus-firstSeen counts the weeks the phone sat in a drawer

const KEY = 'gg-profile';
const TICK_MS = 15000;       // → pr_store.md#tick-ms

const _blank = () => ({
  name: '', firstSeen: Date.now(), lastSeen: Date.now(),
  activeMs: 0, sessions: 0, versionsSeen: [],
});

function _read() {
  try {
    const o = JSON.parse(localStorage.getItem(KEY) || 'null');
    return (o && typeof o === 'object') ? { ..._blank(), ...o } : _blank();
  } catch (_) { return _blank(); }
}
function _write(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); return true; } catch (_) { return false; } }

let _timer = null;

export const Profile = {

  get data() { return _read(); },

  setName(name) {
    const o = _read();
    o.name = String(name || '').slice(0, 60);
    _write(o);
    return o.name;
  },

  // → pr_store.md#profile
  begin(version) {
    const o = _read();
    o.sessions = (o.sessions | 0) + 1;
    o.lastSeen = Date.now();
    if (version && !o.versionsSeen.includes(version)) {
      o.versionsSeen.push(version);
      // → pr_store.md#begin
      if (o.versionsSeen.length > 20) o.versionsSeen = o.versionsSeen.slice(-20);
    }
    _write(o);
    if (_timer || typeof document === 'undefined') return o;
    _timer = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      const p = _read();
      p.activeMs += TICK_MS;
      p.lastSeen = Date.now();
      _write(p);
    }, TICK_MS);
    return o;
  },

  get summary() {
    const o = _read();
    const hrs = o.activeMs / 3.6e6;
    const knownDays = (Date.now() - o.firstSeen) / 8.64e7;
    return {
      name: o.name || '(unset \u2014 `profile name <you>`)',
      worked: hrs >= 1 ? `${hrs.toFixed(1)} h` : `${Math.round(o.activeMs / 60000)} min`,
      workedMs: o.activeMs,
      known: knownDays >= 1 ? `${knownDays.toFixed(1)} days` : 'today',
      firstSeen: new Date(o.firstSeen).toISOString().slice(0, 10),
      lastSeen: new Date(o.lastSeen).toISOString().slice(0, 16).replace('T', ' '),
      sessions: o.sessions | 0,
      versions: o.versionsSeen.length,
      versionList: o.versionsSeen,
    };
  },

  reset() { _write(_blank()); },
};

if (typeof window !== 'undefined') window._Profile = Profile;

export default Profile;
