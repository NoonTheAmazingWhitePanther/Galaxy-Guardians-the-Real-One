// → ai_profile.md#file
// @role: THE PROFILE PAGE — name, time worked, versions seen, every key this app owns declared or not, and export/import bundles for another browser. The honest limit is stated here rather than discovered

import { Profile } from '../profile/pr_store.js';
import { auditKeys, exportBundle, importBundle, keyReport, PREF_REGISTRY }
  from '../profile/pr_prefs.js';
import { VERSION } from '../../core/co_version.js';
import { _pad, originOf } from './ai_util.js';

const KINDS = ['layout', 'knob', 'input', 'gui', 'console', 'history', 'profile'];

export const profile = {

  cmd_profile(a, line) {
    const sub = (a?.[0] || '').toLowerCase();
    if (sub === 'name')    return this._prName(line);
    if (sub === 'prefs')   return this._prPrefs();
    if (sub === 'export')  return this._prExport(a.slice(1));
    if (sub === 'import')  return this._prImport('merge');
    if (sub === 'replace') return this._prImport('replace');
    if (sub === 'reset')   { Profile.reset(); return this._say('profile reset', 'good'); }
    return this._prPage();
  },

  _prName(line) {
    const m = String(line || '').match(/^\s*profile\s+name\s+(.+)$/i);
    if (!m) return this._say('profile name <your name>', 'bad');
    return this._say(`\u2713 hello, ${Profile.setName(m[1].trim())}`, 'good');
  },

  _prPage() {
    const p = Profile.summary;
    const a = auditKeys();
    const b = exportBundle();
    const L = [
      `  USER NAME            ${p.name}`,
      `  TIME WORKING         ${p.worked}      (active, visible-tab only)`,
      `  KNOWN FOR            ${p.known}       first seen ${p.firstSeen}`,
      `  SESSIONS             ${p.sessions}`,
      `  LAST SEEN            ${p.lastSeen}`,
      '',
      // → ai_profile.md#l
      `  VERSION NOW          ${VERSION}`,
      `  VERSIONS SEEN        ${p.versions}${p.versions ? '  \u00b7 ' + p.versionList.slice(-6).join(', ') : ''}`,
      '',
      '  \u2500\u2500 BROWSER SETTINGS \u2500\u2500',
      `  shell                ${this._shellName?.() ?? '?'}`,
      `  origin               ${originOf()}`,
      `  stored keys          ${a.live.length}  (${b.bytes} bytes)`,
      `  undeclared           ${a.undeclared.length}${a.undeclared.length ? '  \u2190 `profile prefs`' : ''}`,
      '',
      '  localStorage IS PER ORIGIN PER BROWSER. Chrome and an in-app WebView',
      '  on the same phone share NOTHING \u2014 measured 1.007, same device, minutes',
      '  apart: one said the MS battery was current, the other said never run.',
      '',
      '  `profile export` bundles it \u00b7 `profile import` restores it',
      '  A file you carry works offline. An account does not. See W.LOGIN.',
    ];
    this._report('PROFILE', L.join('\n'));
  },

  _prPrefs() {
    const rows = keyReport();
    const a = auditKeys();
    const L = [_pad('KEY', 34) + _pad('KIND', 11) + _pad('BYTES', 8) + 'WHAT'];
    for (const r of rows) {
      L.push(_pad(r.key, 34) + _pad(r.kind, 11) +
             _pad(String(r.bytes), 8) + r.what);
    }
    L.push('');
    if (!a.enumerable) {
      L.push('\u26a0 THIS BROWSER CANNOT ENUMERATE localStorage. The list above is');
      L.push('  the DECLARED registry probed one key at a time \u2014 complete for');
      L.push('  everything we named, and blind to anything we did not.');
      L.push('');
    }
    if (a.undeclared.length) {
      L.push(`\u26a0 ${a.undeclared.length} UNDECLARED key(s). Something is being saved and`);
      L.push('  nobody wrote down what. They still EXPORT \u2014 losing a setting because');
      L.push('  a developer forgot to document it is the worse outcome. Add them to');
      L.push('  PREF_REGISTRY in pr_prefs.js.');
      L.push('');
    }
    if (a.missing.length) {
      L.push(`${a.missing.length} declared key(s) NEVER SET \u2014 not a fault, most are`);
      L.push('written only once you touch that feature:');
      for (const m of a.missing) L.push(`   ${_pad(m.key, 32)} ${m.what}`);
      L.push('');
    }
    L.push(`kinds: ${KINDS.join(' ')}   \u00b7   \`profile export knob layout\` for a subset`);
    this._report(`ALL PREFERENCES \u2014 ${rows.length} key(s)`, L.join('\n'));
  },

  _prExport(kinds) {
    const want = (kinds || []).map(k => k.toLowerCase()).filter(k => KINDS.includes(k));
    const b = exportBundle(want.length ? want : null);
    if (!b.count) {
      // → ai_profile.md#prexport
      return this._say(b.enumerable
        ? 'nothing to export \u2014 no preferences stored yet'
        : 'nothing to export, AND this browser cannot enumerate localStorage ' +
          '\u2014 only declared keys could be probed and none are set. ' +
          'Undeclared keys, if any, are invisible here.', 'bad');
    }
    const text = JSON.stringify({
      bundle: 'galaxy-guardians-preferences', v: 1,
      version: VERSION, exported: new Date().toISOString(),
      shell: this._shellName?.() ?? '?', origin: originOf(),
      kinds: want.length ? want : 'all',
      data: b.data,
    }, null, 1);
    this._arm('prefs', {
      name: `gg-prefs-${new Date().toISOString().slice(0, 10)}.json`,
      text, why: `${b.count} keys${want.length ? ' \u00b7 ' + want.join('+') : ''}`,
    });
    this._say(`\u2192 CLAUDE armed \u00b7 ${b.count} key(s), ${(text.length / 1024).toFixed(1)}kB` +
              (b.skipped ? ` \u00b7 ${b.skipped} skipped by filter` : '') +
              '\n  tap \u2192 CLAUDE to save it, then import it in the other browser.', 'good');
  },

  // → ai_profile.md#profile
  _prImport(mode) {
    const wrap = document.createElement('div');
    wrap.className = 'gg-win gg-win--sheet';
    const head = document.createElement('div');
    head.className = 'gg-win__head';
    head.textContent = mode === 'replace'
      ? 'PASTE A BUNDLE \u2014 REPLACE: existing values WILL be overwritten'
      : 'PASTE A BUNDLE \u2014 MERGE: only keys you do not already have';
    const ta = document.createElement('textarea');
    ta.placeholder = '{ "bundle": "galaxy-guardians-preferences", ... }';
    ta.className = 'gg-win__field';
    const row = document.createElement('div');
    row.className = 'gg-win__actions gg-win__actions--end';
    const ok = document.createElement('b'), cancel = document.createElement('b');
    ok.textContent = mode === 'replace' ? 'REPLACE' : 'MERGE';
    ok.className = 'gg-win__btn gg-win__btn--primary';
    cancel.textContent = 'CANCEL';
    cancel.className = 'gg-win__btn gg-win__btn--ghost';
    ok.addEventListener('click', () => {
      let obj = null;
      try { obj = JSON.parse(ta.value); }
      catch (e) { return this._say('not valid JSON: ' + e.message, 'bad'); }
      const r = importBundle(obj, mode);
      wrap.remove();
      if (!r.ok) return this._say('import failed: ' + r.why, 'bad');
      this._say(`\u2713 imported \u00b7 wrote ${r.wrote}` +
                (r.kept ? ` \u00b7 kept ${r.kept} existing (merge)` : '') +
                (r.failed ? ` \u00b7 ${r.failed} FAILED` : '') +
                '\n  RELOAD for layouts and knobs to take effect.', 'good');
    });
    cancel.addEventListener('click', () => wrap.remove());
    row.appendChild(cancel); row.appendChild(ok);
    wrap.appendChild(head); wrap.appendChild(ta); wrap.appendChild(row);
    document.body.appendChild(wrap);
    // → ai_profile.md#primport
  },

  _profileTap() { this._prPage(); },
};

export default profile;
