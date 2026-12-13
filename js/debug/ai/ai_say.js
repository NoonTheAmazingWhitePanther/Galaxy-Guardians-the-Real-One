// → ai_say.md#file
// @role: everything that puts text on the page. A part of AiConsole, assembled by the barrel
import { MAX_LINES } from './ai_util.js';
import { state } from '../../core/co_state.js';
import { VERSION } from '../../core/co_version.js';
import { originOf } from './ai_util.js';

export const say = {
  _say(text, tone) {
    if (!this._log) return;
    const el = document.createElement('div');
    el.textContent = text;
    el.style.cssText =
      'margin:0 0 5px;white-space:pre-wrap;' +
      (tone === 'you'  ? 'color:#7fd8ff;font-weight:700;' :
       tone === 'bad'  ? 'color:#ff9d9d;' :
       tone === 'good' ? 'color:#9dffb4;' : '');
    this._log.appendChild(el);
    while (this._log.childNodes.length > MAX_LINES) this._log.removeChild(this._log.firstChild);
    this._log.scrollTop = this._log.scrollHeight;
  },

  // → ai_say.md#say

  _report(title, body) {
    this._lastReport = `--- ${title} ---\n${body}`;
    this._say(this._lastReport, 'good');
  },

  _recall(dir) {
    if (!this._hist.length) return;
    this._histIx = Math.max(-1, Math.min(this._hist.length - 1, this._histIx + dir));
    this._input.value = this._histIx < 0 ? '' : this._hist[this._histIx];
  },

  _transcript() {
    return (this._header || this._headerNow()) + (this._log ? this._log.innerText : '');
  },

  _headerNow() {
    const S = (typeof window !== 'undefined' && window.Sim) || {};
    // → ai_say.md#headernow
    const ua = (navigator.userAgent || '');
    const shell = /\bwv\b/.test(ua) ? 'Android WebView'
                : /Chrome\/(\d+)/.test(ua) ? 'Chrome ' + RegExp.$1
                : /Firefox\/(\d+)/.test(ua) ? 'Firefox ' + RegExp.$1
                : 'unknown';
    return [
      '=== GALAXY GUARDIANS \u2014 HANDY BOT TRANSCRIPT ===',
      `version   ${VERSION}`,
      `when      ${new Date().toISOString()}`,
      `shell     ${shell}   \u00b7 ${originOf()}`,
      `viewport  ${window.innerWidth | 0}\u00d7${window.innerHeight | 0}  dpr ${window.devicePixelRatio || 1}`,
      `buffer    ${S.bufferPx ?? '?'}  world ${S.renderScale ?? '?'}  gui ${S.guiScale ?? '?'}`,
      `bodies    ${state?.bodies?.length ?? '?'}`,
      `gap       ${this._gap}ms`,
      '',
    ].join('\n');
  },

  cmd_export() {
    const text = this._transcript();
    if (!text.trim()) return this._say('nothing to export yet', 'bad');
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const name = `gg-console-${stamp}.txt`;
    try {
      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = name;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 2000);
      this._say(`\u2713 exported ${name} (${(text.length / 1024).toFixed(1)}kB)`, 'good');
    } catch (e) {
      this._say('export blocked \u2014 use COPY instead: ' + (e?.message || e), 'bad');
    }
  },

  cmd_cls() { this._log.textContent = ''; },

  cmd_copy() { this._copy(); },

  async _copy() {
    // → ai_say.md#copy
    const t = (this._ranList ? this._transcript() : (this._lastReport || this._log?.innerText || ''));
    if (!t) { this._say('nothing to copy yet', 'bad'); return; }
    try {
      await navigator.clipboard.writeText(t);
      this._say('\u2713 copied \u2014 paste it back', 'good');
    } catch (_) {
      try {
        const ta = document.createElement('textarea');
        ta.value = t;
        ta.style.cssText = 'position:fixed;left:8px;bottom:8px;width:90vw;height:22vh;z-index:200;';
        document.body.appendChild(ta); ta.select();
        document.execCommand?.('copy');
        setTimeout(() => ta.remove(), 50);
        this._say('\u2713 copied (fallback)', 'good');
      } catch (e2) { this._say('copy blocked \u2014 select the text by hand', 'bad'); }
    }
  },
};
