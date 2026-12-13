// → ec_deliver.md#file
// @role: DELIVERY — clipboard with its fallback, the WebView test, download, and the share sheet. The only part that touches the DOM
export const DELIVER = {
  // → ec_deliver.md#deliver
  copy(full = false) {
    const txt = this.text(full);
    const announce = (how) => {
      try { window.UpdateFeed?.push(`CONFIG EXPORT — ${txt.length} chars ${how}`); } catch (_) {}
    };
    try {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(txt)
          .then(() => announce('copied'))
          .catch(() => this._fallbackCopy(txt, announce));
        return txt;
      }
    } catch (_) {  }
    this._fallbackCopy(txt, announce);
    return txt;
  },

  _fallbackCopy(txt, announce) {
    try {
      const ta = document.createElement('textarea');
      ta.value = txt;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, txt.length);
      const ok = document.execCommand && document.execCommand('copy');
      document.body.removeChild(ta);
      announce(ok ? 'copied (fallback)' : 'copy blocked — see console');
      if (!ok) console.log('[ExportConfig]\n' + txt);
    } catch (err) {
      announce('copy failed — see console');
      console.log('[ExportConfig]\n' + txt);
    }
  },

  get isWebView() {
    if (typeof navigator === 'undefined') return false;
    const ua = navigator.userAgent || '';
    return / wv\)/.test(ua) || /; wv[;)]/.test(ua) || (/Android/.test(ua) && !/Chrome\/\d+/.test(ua));
  },

  download(full = false) {
    const txt = this.text(full);
    if (this.isWebView) {
      try { window.UpdateFeed?.push('WEBVIEW — no download manager · opening sheet'); } catch (_) {}
      return this.sheet(full);
    }
    try {
      const blob = new Blob([txt], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `gg-config-${Date.now()}.json`;
      a.style.display = 'none';
      document.body.appendChild(a);           // → ec_deliver.md#download
      a.click();
      setTimeout(() => { try { document.body.removeChild(a); } catch (_) {} URL.revokeObjectURL(url); }, 4000);
      try { window.UpdateFeed?.push(`CONFIG EXPORT — ${txt.length} chars downloaded`); } catch (_) {}
    } catch (err) {
      console.error('[ExportConfig] download failed:', err);
      this.sheet(full);
    }
  },

  sheet(full = false) {
    if (typeof document === 'undefined') return;
    try {
      document.getElementById('gg-export-sheet')?.remove();
      const txt = this.text(full);
      const wrap = document.createElement('div');
      wrap.id = 'gg-export-sheet';
      wrap.style.cssText =
        'position:fixed;inset:0;z-index:2147483647;background:rgba(6,10,18,0.97);' +
        'display:flex;flex-direction:column;padding:10px;box-sizing:border-box;' +
        'font:12px system-ui,-apple-system,sans-serif;color:#c6d6f0;';

      const bar = document.createElement('div');
      bar.style.cssText = 'display:flex;gap:8px;align-items:center;margin-bottom:8px;flex:0 0 auto;';
      const title = document.createElement('div');
      title.textContent = `CONFIG EXPORT · ${txt.length} chars`;
      title.style.cssText = 'flex:1;font-weight:700;color:#82d2ff;';

      const mk = (label, bg) => {
        const b = document.createElement('button');
        b.textContent = label;
        b.style.cssText =
          `background:${bg};border:1px solid rgba(255,255,255,0.25);color:#eaf2ff;` +
          'border-radius:6px;padding:8px 12px;font-size:12px;font-weight:600;';
        return b;
      };
      const bSel   = mk('SELECT ALL', 'rgba(130,210,255,0.18)');
      const bShare = mk('SHARE', 'rgba(130,255,160,0.18)');
      const bClose = mk('CLOSE', 'rgba(255,120,120,0.18)');

      const ta = document.createElement('textarea');
      ta.value = txt;
      ta.readOnly = true;
      ta.style.cssText =
        'flex:1 1 auto;width:100%;box-sizing:border-box;background:#080d16;color:#b9ccea;' +
        'border:1px solid rgba(130,210,255,0.35);border-radius:8px;padding:8px;' +
        'font:11px ui-monospace,Menlo,Consolas,monospace;white-space:pre;overflow:auto;';

      bSel.onclick = () => { ta.focus(); ta.select(); ta.setSelectionRange(0, txt.length); };
      bShare.onclick = () => {
        // → ec_deliver.md#sheet
        if (navigator.share) navigator.share({ title: 'gg-config.json', text: txt }).catch(() => {});
        else { ta.focus(); ta.select(); }
      };
      bClose.onclick = () => wrap.remove();

      bar.append(title, bSel, bShare, bClose);
      wrap.append(bar, ta);
      document.body.appendChild(wrap);
      setTimeout(() => { ta.focus(); ta.select(); }, 60);
    } catch (err) { console.error('[ExportConfig] sheet failed:', err); }
  },
};
