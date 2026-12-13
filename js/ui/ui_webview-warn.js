// → ui_webview-warn.md#file
// @role: THE TRAPPED-SHELL WARNING — in an in-app WebView share has no picker, download hides the file, and localStorage cannot leave. All three are true at once and none of them announce themselves
import { carryShellIsTrapped } from '../debug/ai/ai_carry.js';

const SEEN = 'gg-webview-warned';

export const WebViewWarn = {
  init() {
    let trapped = false;
    try { trapped = carryShellIsTrapped(); } catch (_) { return; }
    if (!trapped) return;
    try { if (localStorage.getItem(SEEN) === '1') return; } catch (_) {}

    const c = document.createElement('div');
    c.className = 'gg-win gg-win--banner gg-win--alert';

    const h = document.createElement('div');
    h.className = 'gg-win__alerthead';
    h.textContent = 'THIS BROWSER CANNOT GIVE YOU YOUR FILES BACK';

    const b = document.createElement('div');
    b.className = 'gg-win__alertbody';
    // → ui_webview-warn.md#init
    b.innerHTML =
      'You are in an in-app WebView. Downloads go somewhere the system will ' +
      'not disclose, and sharing has no picker. Your settings, history and ' +
      'benchmarks live only in this shell\u2019s storage \u2014 <b>they cannot be moved ' +
      'to Chrome, and clearing this app\u2019s cache destroys them permanently.</b>' +
      '<br><br><b class="gg-win__alertlead">YOUR WORK CAN STILL LEAVE. THREE WAYS:</b>' +
      '<br><span class="gg-win__alertsub">' +
      '<b>1 &nbsp;carry post</b> \u2014 uploads it and hands back ONE link. Best. ' +
      'Add <b>secret</b> and it is sealed so the host cannot read it.<br>' +
      '<b>2 &nbsp;carry vault</b> \u2014 COPY 1/n, one tap at a time. No network needed. ' +
      '<b>carry paste</b> lands it in Chrome.<br>' +
      '<b>3 &nbsp;export</b> \u2014 writes a file this shell will not let you find.<br>' +
      '<span class="gg-win__alertfine">Everything is gzipped first \u2014 ' +
      'transcripts compress about 12\u00d7. Do it before you need it.</span></span>';

    const row = document.createElement('div');
    row.className = 'gg-win__alertrow';
    const ok = document.createElement('b');
    ok.textContent = 'UNDERSTOOD';
    ok.className = 'gg-win__btn gg-win__btn--alert';
    ok.addEventListener('click', () => {
      try { localStorage.setItem(SEEN, '1'); } catch (_) {}
      c.remove();
    });
    row.appendChild(ok);

    c.appendChild(h); c.appendChild(b); c.appendChild(row);
    document.body.appendChild(c);
  },
};

export default WebViewWarn;
