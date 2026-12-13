// → de_memos.md#file
// @role: SUBJECT MEMOS — notes pinned to a console subject, kept across reloads. AUTOSAVE LAW: no save button, ever. Debounced at the same 600ms window ManualOverrides uses, so the engine has ONE idea of "stopped"

const STORE_KEY         = 'gg-console-memos';
const SAVE_DEBOUNCE_MS  = 600;

let _data     = {};
let _timer    = null;
let _warned   = false;
let _styled   = false;

function _load() {
  try { _data = JSON.parse(localStorage.getItem(STORE_KEY) || '{}') || {}; }
  catch (_) { _data = {}; }
}
_load();

function _writeNow() {
  if (_timer) { clearTimeout(_timer); _timer = null; }
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(_data));
  } catch (e) {
    if (!_warned) {
      _warned = true;
      console.warn('[Memos] could not persist notes (quota or private mode) — ' +
                   'notes are kept in memory for this session only.', e);
    }
  }
}

function _schedule() {
  if (_timer) clearTimeout(_timer);
  _timer = setTimeout(_writeNow, SAVE_DEBOUNCE_MS);
}

// → de_memos.md#injectstyle
if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', _writeNow);
  window.addEventListener('beforeunload', _writeNow);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') _writeNow();
  });
}

function _injectStyle() {
  if (_styled || typeof document === 'undefined') return;
  _styled = true;
  const s = document.createElement('style');
  s.textContent = `
#gg-console .memo-pin{
  margin-left:6px; opacity:.35; cursor:pointer; font-size:11px;
  padding:0 4px; user-select:none;
}
#gg-console .memo-pin.has{ opacity:1; }
#gg-console .memo-pin.open{ opacity:1; text-shadow:0 0 4px currentColor; }
#gg-console .memo-wrap{ padding:4px 6px 6px 6px; }
#gg-console .memo-wrap textarea{
  width:100%; box-sizing:border-box; min-height:46px; resize:vertical;
  font:inherit; font-size:11px; line-height:1.35;
  color:inherit; background:rgba(255,255,255,.06);
  border:1px solid rgba(255,255,255,.18); border-radius:4px;
  padding:4px 5px; outline:none;
}
#gg-console .memo-wrap textarea:focus{ border-color:rgba(255,255,255,.42); }
#gg-console .memo-wrap .memo-hint{
  font-size:9px; opacity:.4; padding-top:2px; letter-spacing:.02em;
}
`;
  document.head.appendChild(s);
}

export const Memos = {
  SAVE_DEBOUNCE_MS,

  // → de_memos.md#memos
  get(subject) { return _data[subject] || ''; },

  has(subject) { return !!(_data[subject] && _data[subject].trim()); },

  all() { return { ..._data }; },

  set(subject, text) {
    if (text && text.trim()) _data[subject] = text;
    else delete _data[subject];
    _schedule();
  },

  flush() { _writeNow(); },

  clear(subject) { delete _data[subject]; _writeNow(); },

  attach(headerEl, bodyEl, subject) {
    if (!headerEl || !bodyEl) return;
    _injectStyle();

    const pin = document.createElement('span');
    pin.className = 'memo-pin' + (Memos.has(subject) ? ' has' : '');
    pin.textContent = '📌';
    pin.title = 'Notes for ' + subject;
    headerEl.appendChild(pin);

    let wrap = null;

    const syncPin = () => {
      pin.classList.toggle('has', Memos.has(subject));
      pin.classList.toggle('open', !!wrap);
    };

    const build = () => {
      wrap = document.createElement('div');
      wrap.className = 'memo-wrap';

      const ta = document.createElement('textarea');
      ta.value = Memos.get(subject);
      ta.placeholder = 'Notes on ' + subject + '…';
      ta.spellcheck = false;

      const hint = document.createElement('div');
      hint.className = 'memo-hint';
      hint.textContent = 'saves itself';

      // → de_memos.md#build
      ta.addEventListener('input', () => {
        Memos.set(subject, ta.value);
        hint.textContent = 'saving…';
        pin.classList.toggle('has', !!ta.value.trim());
      });
      ta.addEventListener('blur', () => {
        Memos.set(subject, ta.value);
        Memos.flush();
        hint.textContent = 'saved';
        syncPin();
      });
      wrap.addEventListener('click', (e) => e.stopPropagation());

      wrap.appendChild(ta);
      wrap.appendChild(hint);
      bodyEl.insertBefore(wrap, bodyEl.firstChild);
      ta.focus();
      return ta;
    };

    pin.addEventListener('click', (e) => {
      e.stopPropagation();           // → de_memos.md#attach
      if (wrap) {
        const ta = wrap.querySelector('textarea');
        if (ta) Memos.set(subject, ta.value);
        Memos.flush();
        wrap.remove();
        wrap = null;
      } else {
        build();
      }
      syncPin();
    });

    headerEl.addEventListener('click', () => {
      if (wrap && bodyEl.classList.contains('collapsed')) {
        const ta = wrap.querySelector('textarea');
        if (ta) Memos.set(subject, ta.value);
        Memos.flush();
      }
    });
  }
};

if (typeof window !== 'undefined') window.Memos = Memos;

export default Memos;
