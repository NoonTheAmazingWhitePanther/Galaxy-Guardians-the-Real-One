// → ai_share.md#file
// @role: SHARE WITH CLAUDE — one button that builds the report, confirms, and hands the file to Android's share sheet. Three things are NOT possible and are stated before the code, first among them that no web API can lock the sheet to one app

import { WHERE } from './share/sh_where.js';
import { PASTE } from './share/sh_paste.js';
import { CONFIRM } from './share/sh_confirm.js';
import { TRAY } from './share/sh_tray.js';

// → ai_share.md#ls-picker
const LS_PICKER = 'gg-picker-dead';
function _pickerDead(set) {
  if (set === true) { try { localStorage.setItem(LS_PICKER, '1'); } catch (_) {} return true; }
  try { return localStorage.getItem(LS_PICKER) === '1'; } catch (_) { return false; }
}

// → ai_share.md#okplan
export function _okPlan() {
  if (typeof window !== 'undefined' &&
      typeof window.showSaveFilePicker === 'function' && !_pickerDead()) {
    return 'open a SAVE dialog so you choose the folder \u2014 point it at your ' +
           'project folder and the file lands next to the code';
  }
  const clip = typeof navigator !== 'undefined' &&
               typeof navigator.clipboard?.writeText === 'function';
  return (clip ? 'copy to the clipboard and ' : '') +
         'download the file, then tell you where to look for it';
}

export const _kb = (s) => (s.length / 1024).toFixed(1) + 'kB';

// → ai_share.md#shareblocker
export function _shareBlocker() {
  if (typeof navigator === 'undefined') return 'no navigator';
  if (typeof window !== 'undefined' && window.isSecureContext === false) {
    return 'INSECURE CONTEXT \u2014 open the app as http://localhost:7700 (not the ' +
           'LAN IP). navigator.share only exists on HTTPS or localhost.';
  }
  if (typeof navigator.share !== 'function') {
    return 'navigator.share is absent — this is almost certainly an in-app ' +
           'PREVIEW WebView, not a browser. Open the same address in Chrome ' +
           '(localhost:7700) and the share sheet appears. Meanwhile OK still ' +
           'copies and downloads.';
  }
  return '';
}

export const share = {

  ...WHERE,
  ...PASTE,
  ...CONFIRM,
  ...TRAY,

  _armed: null,       // → ai_share.md#share
  _sent: 0,

  cmd_share(a) {
    const mode = (a?.[0] || '').toLowerCase();
    const p = this._sharePayload(mode === 'now' ? '' : mode);
    if (p?.empty) return this._say(
      'NOTHING HAS RUN YET \u2014 the transcript holds only the boot banner. ' +
      'Run something first; this button lights on its own when a plan finishes.', 'bad');
    if (!p) return this._say('nothing to share yet', 'bad');
    this._arm('run', p);
    if (mode === 'now') return this._shareFire();
    // → ai_share.md#cmd-share
    this._say(`\u2192 CLAUDE armed \u00b7 ${p.name} \u00b7 ${_kb(p.text)}\n` +
              `  tap the \u2192 CLAUDE button to send. ${p.why}`, 'good');
  },

  _armAfterPlan() {
    try {
      const p = this._sharePayload('brief');
      // A KIND-KEYED SLOT. This used to destroy an armed byte map or history
      // export at the end of every template queue, silently. Now it replaces
      // only the previous 'run'.
      if (p && !p.empty) { this._arm('run', p); }
    } catch (_) {}
  },

  _sharePayload(mode) {
    let text, tag;
    if (mode === 'all')        { text = this._transcript(); tag = 'transcript'; }
    else if (mode === 'brief') { text = this._shareBrief(); tag = 'brief'; }
    else {
      // → ai_share.md#sharepayload
      text = this._ranList ? this._transcript()
                           : (this._lastReport || this._log?.innerText || '');
      tag = this._ranList ? 'run' : 'report';
    }
    if (!text || !text.trim()) return null;

    const ran = (text.match(/^\s*\u203a /gm) || []).length;
    if (!ran) return { empty: true };

    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    return {
      name: `gg-${tag}-${stamp}.txt`,
      text: this._headerNow() + text,
      why:  `${ran} command(s) \u00b7 ` + (tag === 'brief' ? 'compact digest' : `full ${tag}`),
      ran,
    };
  },

  _shareBrief() {
    const raw = this._transcript();
    if (!raw) return '';
    const keep = [];
    let lastBlank = false;
    for (const line of raw.split('\n')) {
      const t = line.trim();
      if (!t) { if (!lastBlank) { keep.push(''); lastBlank = true; } continue; }
      lastBlank = false;
      const isTitle   = /^[A-Z][A-Z0-9 \u2014·.\-]{4,}$/.test(t);
      const isVerdict = /\b(PASS|FAIL|UNKNOWN|WARN|COLD|WARM|REAL|APPROXIMATED|CACHED|STALE|SKIPPED)\b/.test(t);
      const hasNumber = /\d/.test(t);
      const isEcho    = /^\u203a/.test(t);
      if (isEcho) { keep.push(t); continue; }           // → ai_share.md#sharebrief
      if (isTitle || isVerdict || hasNumber) keep.push(line);
    }
    return '=== BRIEF \u2014 verdicts, numbers and the commands that made them ===\n' +
           `(filtered from ${_kb(raw)} of transcript; type \`share all\` for everything)\n\n` +
           keep.join('\n');
  },

  async _shareFire() {
    const p = this._armed;
    if (!p) return this._say('nothing armed \u2014 type `share` first', 'bad');

    const blocker = _shareBlocker();
    if (!blocker) {
      try {
        const file = new File([p.text], p.name, { type: 'text/plain' });
        // → ai_share.md#sharefire
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({ files: [file], title: p.name });
          this._sent++; this._trayDrop(p.kind);
          return this._say(`\u2713 shared ${p.name} \u2014 pick Claude in the sheet`, 'good');
        }
        await navigator.share({ title: p.name, text: p.text });
        this._sent++; this._trayDrop(p.kind);
        return this._say('\u2713 shared as text', 'good');
      } catch (e) {
        if (e?.name === 'AbortError') return this._say('share cancelled', 'bad');
        this._say('share failed: ' + (e?.message || e) + ' \u2014 falling back', 'bad');
      }
    }

    const HUMAN_MS = 250;
    if (typeof window.showSaveFilePicker === 'function' && !_pickerDead()) {
      const t0 = performance.now();
      try {
        const h = await window.showSaveFilePicker({
          suggestedName: p.name,
          types: [{ description: 'Text', accept: { 'text/plain': ['.txt', '.json'] } }],
        });
        const w = await h.createWritable();
        await w.write(p.text); await w.close();
        this._sent++; this._trayDrop(p.kind);
        return this._say(`\u2713 saved as ${h.name || p.name} \u2014 in the folder you chose. ` +
                         `No download, no hunting.`, 'good');
      } catch (e) {
        const ms = performance.now() - t0;
        if (e?.name === 'AbortError' && ms >= HUMAN_MS) {
          this._trayDrop(p.kind);
          return this._say('save cancelled', 'bad');
        }
        if (e?.name === 'AbortError') {
          _pickerDead(true);
          this._say(`file picker is PRESENT BUT DEAD here \u2014 aborted in ` +
                    `${ms.toFixed(0)}ms with no dialog. Nobody cancelled that. ` +
                    `Disabled for this device; continuing.`, 'bad');
        } else {
          const gesture = /gesture|activation|transient/i.test(e?.message || '');
          this._say(`picker failed: ${e?.message || e}` +
                    (gesture ? '  \u2014 USER GESTURE SPENT. Something awaited before this.' : '') +
                    ' \u2014 falling back', 'bad');
        }
      }
    }

    try { await navigator.clipboard.writeText(p.text); this._say('\u2713 copied instead', 'good'); }
    catch (_) { this._say('clipboard blocked too', 'bad'); }

    let downloaded = false;
    {
      try {
        const url = URL.createObjectURL(new Blob([p.text], { type: 'text/plain;charset=utf-8' }));
        const a = document.createElement('a');
        a.href = url; a.download = p.name;
        document.body.appendChild(a); a.click();
        setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 2000);
        downloaded = true;
        this._whereIsIt(p.name);
      } catch (e) { this._say('download blocked: ' + (e?.message || e), 'bad'); }
    }

    if (!downloaded) this._sharePaste(p);
    this._trayDrop(p.kind);
  },

  _paintShare() {
    const b = this._shareBtn;
    if (!b) return;
    // → ai_share.md#paint-count
    // THE COUNT IS THE WHOLE POINT. A lit button that says nothing about how
    // many payloads are behind it is exactly how the old single slot hid its
    // own overwrites.
    const n = Object.keys(this._tray || {}).length;
    if (this._armed) {
      b.textContent = n > 1 ? `\u2192 CLAUDE \u00b7 ${n}` : '\u2192 CLAUDE \u25cf';
      b.style.color = '#04202c';
      b.style.background = '#7fd8ff';
      b.style.borderColor = '#7fd8ff';
      b.title = n > 1
        ? `${n} armed: ${Object.keys(this._tray).join(', ')} \u2014 tap to pick`
        : `${this._armed.name} \u2014 ready to send`;
    } else {
      b.textContent = '\u2192 CLAUDE';
      b.style.color = 'rgba(190,215,240,0.9)';
      b.style.background = 'rgba(127,216,255,0.10)';
      b.style.borderColor = 'rgba(127,216,255,0.28)';
      b.title = 'Share this run with Claude';
    }
  },
};

export default share;
