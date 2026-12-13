// → cy_post.md#file
// @role: THE POST — one URL instead of five taps, when a network exists. The clipboard path stays as the floor; this beats it only because the far end is a model that can fetch a URL
import { ManualOverrides } from '../../../core/co_governor.js';
import { VERSION } from '../../../core/co_version.js';

// → cy_post.md#post-hosts
export const POST_HOSTS = {
  litterbox: {
    url: 'https://litterbox.catbox.moe/resources/internals/api.php',
    field: 'fileToUpload',
    form: { reqtype: 'fileupload' },
    expiryField: 'time',
    expiries: ['1h', '12h', '24h', '72h'],
    note: 'anonymous, no account, 1h minimum. 1 GB cap.',
  },
  catbox: {
    url: 'https://catbox.moe/user/api.php',
    field: 'fileToUpload',
    form: { reqtype: 'fileupload' },
    expiryField: null,
    expiries: [],
    note: 'PERMANENT. Only for something you mean to keep. 200 MB cap.',
  },
};

const b64 = (bytes) => {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  }
  return btoa(s);
};

// → cy_post.md#ggzip
export async function ggZip(text) {
  const raw = new TextEncoder().encode(text);
  if (typeof CompressionStream !== 'function') {
    return { bytes: raw, zipped: false, from: raw.length, to: raw.length };
  }
  const stream = new Blob([raw]).stream().pipeThrough(new CompressionStream('gzip'));
  const out = new Uint8Array(await new Response(stream).arrayBuffer());
  return { bytes: out, zipped: true, from: raw.length, to: out.length };
}

// → cy_post.md#ggseal
export async function ggSeal(bytes) {
  if (!globalThis.crypto?.subtle) return { bytes, sealed: false, key: null };
  const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt']);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes));
  const joined = new Uint8Array(iv.length + ct.length);
  joined.set(iv, 0); joined.set(ct, iv.length);
  const rawKey = new Uint8Array(await crypto.subtle.exportKey('raw', key));
  return { bytes: joined, sealed: true, key: b64(rawKey) };
}

export const CARRY_POST = {
  // → cy_post.md#carry-post
  async _carryPost(payload, opt) {
    const host = POST_HOSTS[opt.host] || POST_HOSTS.litterbox;
    const say = (m, k) => this._say(m, k || 'good');

    // → cy_post.md#carrypost
    const z = await ggZip(payload.text);
    say(z.zipped
      ? `gzip \u00b7 ${(z.from / 1024).toFixed(0)} kB \u2192 ${(z.to / 1024).toFixed(0)} kB `
        + `(${(z.from / z.to).toFixed(1)}\u00d7)`
      : 'NO CompressionStream in this shell \u2014 sending RAW. '
        + `${(z.from / 1024).toFixed(0)} kB.`, z.zipped ? 'good' : 'bad');

    let body = z.bytes, key = null;
    if (opt.secret) {
      const s = await ggSeal(body);
      if (!s.sealed) return say('crypto.subtle unavailable \u2014 REFUSING to upload '
        + 'plaintext under a `secret` request. Use `carry post` if that is what you meant.', 'bad');
      body = s.bytes; key = s.key;
      say('AES-GCM sealed \u00b7 the key goes in the URL fragment and is never sent', 'good');
    }

    const text = b64(body);
    const ext  = (opt.secret ? '.ggx' : (z.zipped ? '.ggz' : '.txt'));
    const fname = payload.name.replace(/\.[^.]*$/, '') + ext;

    const fd = new FormData();
    for (const [k, v] of Object.entries(host.form)) fd.append(k, v);
    if (host.expiryField) fd.append(host.expiryField, opt.expiry);
    fd.append(host.field, new Blob([text], { type: 'text/plain' }), fname);

    say(`posting ${(text.length / 1024).toFixed(0)} kB to ${opt.host}`
      + (host.expiryField ? ` \u00b7 expires in ${opt.expiry}` : ' \u00b7 PERMANENT') + ' \u2026');

    let url;
    try {
      const res = await fetch(host.url, { method: 'POST', body: fd });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      url = (await res.text()).trim();
      if (!/^https?:\/\//.test(url)) throw new Error('host replied: ' + url.slice(0, 120));
    } catch (e) {
      this._report('POST FAILED', [
        `${e?.message || e}`,
        '',
        'Most likely, in order:',
        '  \u00b7 no network in this shell',
        '  \u00b7 the host dropped its CORS headers (free services do this)',
        '  \u00b7 the host is down',
        '',
        'THE CLIPBOARD STILL WORKS. Run `carry all` and tap COPY 1/n.',
        'Or try another host: `carry post host catbox`.',
      ].join('\n'));
      return null;
    }

    const full = key ? `${url}#k=${key}` : url;

    this._report('POSTED', [
      full,
      '',
      `size     ${(text.length / 1024).toFixed(0)} kB`
        + (z.zipped ? `  (from ${(z.from / 1024).toFixed(0)} kB)` : '  UNCOMPRESSED'),
      `expires  ${host.expiryField ? opt.expiry : 'NEVER \u2014 this host is permanent'}`,
      `sealed   ${opt.secret ? 'yes \u00b7 AES-GCM \u00b7 the host cannot read it' : 'NO \u2014 readable by anyone with the link'}`,
      `version  ${VERSION}`,
      '',
      opt.secret
        ? 'PASTE THE WHOLE LINE INCLUDING THE #k= PART. Without the fragment the'
        + '\nfile is unreadable \u2014 which is the point, and also means losing it is'
        + '\nlosing the payload.'
        : 'Anyone with this link can read it until it expires. Use'
        + '\n`carry post secret` if that is not what you want.',
    ].join('\n'));

    try { await navigator.clipboard?.writeText(full); this._say('\u2713 link copied', 'good'); }
    catch (_) { this._say('link is above \u2014 clipboard blocked, select it by hand', 'bad'); }

    return full;
  },
};

export default CARRY_POST;
