// → ai_carry.md#file
// @role: THE CARRY VERB — when the files cannot be reached, the clipboard is the port. A twenty-minute CHECK produces a transcript that is real, correct, and permanently stuck on the device unless something carries it out
import { ManualOverrides } from '../../core/co_governor.js';
import { VERSION } from '../../core/co_version.js';
import { _n } from './ai_util.js';
import { POST_HOSTS } from './carry/cy_post.js';

// → ai_carry.md#carryshellistrapped
export function carryShellIsTrapped() {
  const hasShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
  let hasDownload = false;
  try { hasDownload = 'download' in document.createElement('a'); } catch (_) {}
  return !hasShare || !hasDownload;
}

export const carry = {
  async cmd_carry(a) {
    const sub = String(a[0] || '').toLowerCase();
    const max = Math.max(2000, Math.min(60000,
      _n(ManualOverrides.get('carryChunkChars', 8000), 8000) | 0));

    // → ai_carry.md#cmd-carry
    if (sub === 'max') {
      if (a[1] != null) {
        const v = Math.max(2000, Math.min(60000, _n(a[1], 8000) | 0));
        ManualOverrides.set('carryChunkChars', v);
        return this._say(`carryChunkChars \u2192 ${ManualOverrides.get('carryChunkChars', '?')}`
          + `  (asked ${v}; if these differ the knob is undeclared)`, 'good');
      }
      return this._report('CARRY MAX', [
        `carryChunkChars   ${max} characters per part, header included`,
        '',
        'Too small costs a tap. Too large costs a tail, silently.',
        'Every part states the ceiling it was cut with, so nothing is lost',
        'by having chosen wrong once.',
      ].join('\n'));
    }

    if (sub === 'post') {
      const rest = a.slice(1).map(x => String(x).toLowerCase());
      if (rest[0] === 'host' && rest[1]) {
        if (!POST_HOSTS[rest[1]]) return this._say(
          `unknown host '${rest[1]}'. known: ${Object.keys(POST_HOSTS).join(', ')}`, 'bad');
        ManualOverrides.set('carryPostHost', rest[1]);
        return this._say(`carryPostHost \u2192 ${ManualOverrides.get('carryPostHost', '?')}`
          + `  \u00b7 ${POST_HOSTS[rest[1]].note}`, 'good');
      }
      const secret = rest.includes('secret');
      const hostK  = String(ManualOverrides.get('carryPostHost', 'litterbox'));
      const host   = POST_HOSTS[hostK] || POST_HOSTS.litterbox;
      let expiry   = rest.find(x => /^\d+h$/.test(x))
                  || String(ManualOverrides.get('carryPostExpiry', '1h'));
      if (host.expiries.length && !host.expiries.includes(expiry)) {
        return this._say(
          `'${expiry}' is not offered by ${hostK}. It accepts ${host.expiries.join(', ')} `
          + `and nothing shorter.\n  The expiry is NOT the protection anyway \u2014 use `
          + `\`carry post secret\`, which seals the payload so the host cannot read it `
          + `for any length of time.`, 'bad');
      }
      const mode = rest.find(x => ['all', 'brief', 'vault'].includes(x)) || '';
      let p2;
      if (mode === 'vault') { p2 = await this._carryVaultPayload?.(); if (!p2) return; }
      else {
        p2 = this._sharePayload(mode === 'all' || mode === 'brief' ? mode : '');
        if (p2?.empty) return this._say('NOTHING HAS RUN YET.', 'bad');
        if (!p2) return this._say('nothing to post yet', 'bad');
      }
      if (typeof this._carryPost !== 'function') return this._say('post channel unavailable', 'bad');
      return this._carryPost(p2, { secret, host: hostK, expiry });
    }

    if (sub === 'paste' || sub === 'land' || sub === 'import') {
      if (typeof this._carryLanding !== 'function') return this._say('landing panel unavailable', 'bad');
      this._say('landing panel open \u2014 paste every part, tap CHECK, then RESTORE', 'good');
      return this._carryLanding();
    }

    let payload;
    if (sub === 'vault') {
      const store = {};
      let bytes = 0;
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k == null) continue;
          if (k === 'gg-user-prefs.tmp') continue;
          const v = localStorage.getItem(k);
          store[k] = v;
          bytes += k.length + (v?.length || 0);
        }
      } catch (e) { return this._say('localStorage unreadable: ' + (e?.message || e), 'bad'); }

      const keys = Object.keys(store);
      if (!keys.length) return this._say('the vault is empty \u2014 nothing has been saved yet', 'bad');

      payload = {
        name: `gg-vault-${VERSION.replace(/[ .]/g, '_')}.json`,
        text: JSON.stringify({
          kind: 'gg-vault', v: 1, version: VERSION,
          at: new Date().toISOString(), keys: keys.length, store,
        }, null, 0),
      };
      this._say(`vault \u00b7 ${keys.length} keys \u00b7 ${(bytes / 1024).toFixed(1)} kB\n`
        + `  ${keys.slice(0, 8).join(', ')}${keys.length > 8 ? ', \u2026' : ''}`, 'good');
    } else {
      const p = this._sharePayload(sub === 'all' || sub === 'brief' ? sub : '');
      if (p?.empty) return this._say(
        'NOTHING HAS RUN YET \u2014 the transcript holds only the boot banner.', 'bad');
      if (!p) return this._say('nothing to carry yet', 'bad');
      payload = p;
    }

    if (typeof this._carryPanel !== 'function') return this._say('carry panel unavailable', 'bad');
    const n = this._carryPanel(payload, max);
    this._say(`CARRY \u00b7 ${payload.name} \u00b7 ${payload.text.length.toLocaleString()} chars `
      + `\u2192 ${n} part(s) of \u2264${max}. Tap COPY ${n > 1 ? '1/' + n : '1/1'}, paste, repeat.`, 'good');
  },
};

// → ai_carry.md#store
carry._carryVaultPayload = async function () {
  const store = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k == null || k === 'gg-user-prefs.tmp') continue;
      store[k] = localStorage.getItem(k);
    }
  } catch (e) { this._say('localStorage unreadable: ' + (e?.message || e), 'bad'); return null; }
  const keys = Object.keys(store);
  if (!keys.length) { this._say('the vault is empty', 'bad'); return null; }
  return {
    name: `gg-vault-${VERSION.replace(/[ .]/g, '_')}.json`,
    text: JSON.stringify({ kind: 'gg-vault', v: 1, version: VERSION,
      at: new Date().toISOString(), keys: keys.length, store }, null, 0),
  };
};

export default carry;
