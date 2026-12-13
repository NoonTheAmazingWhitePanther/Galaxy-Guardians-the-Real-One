// check-post.mjs — the gate on the post channel.
//
// ═══ WHAT IT CAN AND CANNOT CLAIM ═════════════════════════════════════════
//
// IT CANNOT TEST THE UPLOAD. The network call to a third-party host is not
// reachable from the build environment, and even if it were, a gate that
// depends on a free anonymous service staying up is a gate that goes red for
// reasons that have nothing to do with this code.
//
// SO IT TESTS THE THING THAT WOULD ACTUALLY LOSE DATA: the encode chain. gzip,
// seal, base64 — and back. If that round trip is lossless then a successful
// upload is readable and a failed upload is loud. If it is NOT lossless, the
// upload succeeds, the link works, and the payload is quietly garbage, which
// is the exact failure this project keeps paying for.
//
// The uncovered half is stated rather than implied: `carry post` has never
// been run against a live host. First real run is the test. Until then the
// clipboard remains the channel of record.
//
//   node scripts/check-post.mjs
import { gunzipSync } from 'node:zlib';

// Node 22 already provides crypto, Blob, Response and CompressionStream as
// globals — the same names the browser exposes, which is exactly why the
// encode chain in cy_post.js could be written once and tested here at all.
// Only btoa needs help, and only on older runtimes.
globalThis.btoa ??= (s) => Buffer.from(s, 'binary').toString('base64');

const { ggZip, ggSeal, POST_HOSTS } = await import('../js/debug/ai/carry/cy_post.js');
const { KNOBS } = await import('../js/core/governor/gv_knobs.js');

const bad = [], ok = [];
const claim = (c, m) => (c ? ok : bad).push(m);

const sample = (n) => Array.from({ length: n },
  (_, i) => `line ${i} \u2588 ${'x'.repeat(1 + (i * 37) % 180)} ${(i * 1.37).toFixed(4)}ms`).join('\n');

// ── 1 · GZIP IS LOSSLESS, AND ACTUALLY COMPRESSES ─────────────────────────
for (const n of [1, 50, 2000, 20000]) {
  const src = sample(n);
  const z = await ggZip(src);
  claim(z.zipped, `${n} lines: CompressionStream present and used`);
  const back = gunzipSync(Buffer.from(z.bytes)).toString('utf8');
  claim(back === src, `${n} lines: gzip round trip is BYTE-EQUAL`);
  if (n >= 2000) {
    // The whole size argument rests on this. Transcripts and vaults are
    // hugely repetitive; if the ratio were near 1 the post channel would be
    // no better than the raw file and the readme would be overclaiming.
    claim(z.from / z.to > 5, `${n} lines: ratio ${(z.from / z.to).toFixed(1)}\u00d7 exceeds 5\u00d7`);
  }
}

// ── 2 · SEAL ROUND TRIP, AND THE KEY IS SEPARABLE ─────────────────────────
{
  const src = sample(5000);
  const z = await ggZip(src);
  const s = await ggSeal(z.bytes);
  claim(s.sealed, 'AES-GCM available and used');
  claim(typeof s.key === 'string' && s.key.length >= 40, 'key is exported as base64 and is separable from the payload');

  const raw = Buffer.from(s.key, 'base64');
  const key = await crypto.subtle.importKey('raw', raw, { name: 'AES-GCM' }, false, ['decrypt']);
  const iv = s.bytes.slice(0, 12), ct = s.bytes.slice(12);
  const pt = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct));
  claim(gunzipSync(Buffer.from(pt)).toString('utf8') === src,
    'seal \u2192 unseal \u2192 gunzip reproduces the source exactly');

  // THE IV TRAVELS WITH THE CIPHERTEXT. It is not a secret, and pairing them
  // removes a whole class of "which iv went with which file" mistake that only
  // shows up when you most need the file.
  claim(s.bytes.length === 12 + ct.length, 'the IV is prefixed to the ciphertext, not stored apart');

  // A wrong key must FAIL, not return plausible bytes.
  const wrong = await crypto.subtle.importKey('raw', crypto.getRandomValues(new Uint8Array(32)),
    { name: 'AES-GCM' }, false, ['decrypt']);
  let threw = false;
  try { await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, wrong, ct); } catch (_) { threw = true; }
  claim(threw, 'a wrong key throws \u2014 GCM authenticates, it does not return garbage');
}

// ── 3 · TWO SEALS OF THE SAME PAYLOAD DIFFER ──────────────────────────────
{
  const z = await ggZip(sample(200));
  const a = await ggSeal(z.bytes), b = await ggSeal(z.bytes);
  claim(a.key !== b.key, 'each seal generates a fresh key');
  claim(Buffer.compare(Buffer.from(a.bytes), Buffer.from(b.bytes)) !== 0,
    'identical input produces different ciphertext \u2014 the IV is not reused');
}

// ── 4 · THE HOSTS ARE DECLARED, AND SO ARE THEIR LIMITS ───────────────────
claim(!!POST_HOSTS.litterbox, 'litterbox is declared');
claim(!!POST_HOSTS.catbox, 'catbox is declared');
claim(!POST_HOSTS.litterbox.expiries.some(e => /^\d+s$/.test(e)),
  'no sub-hour expiry is advertised \u2014 the host does not offer one and the code does not pretend');
claim(POST_HOSTS.litterbox.expiries.join(',') === '1h,12h,24h,72h',
  'litterbox expiries match the published API exactly');
claim(POST_HOSTS.catbox.expiryField === null && POST_HOSTS.catbox.note.includes('PERMANENT'),
  'catbox is marked PERMANENT so nobody reaches for it by accident');

// ── 5 · THE KNOBS ARE DECLARED ────────────────────────────────────────────
for (const k of ['carryPostHost', 'carryPostExpiry', 'carryChunkChars']) {
  claim(Object.hasOwn(KNOBS, k), `${k} is DECLARED in gv_knobs.js`);
}
claim(POST_HOSTS[KNOBS.carryPostHost.value], 'the default host exists in the host table');
claim(POST_HOSTS.litterbox.expiries.includes(KNOBS.carryPostExpiry.value),
  'the default expiry is one the default host actually accepts');

for (const m of bad) console.log('  FAIL  ' + m);
console.log(`\n  ${ok.length} PASS \u00b7 ${bad.length} FAIL`);
console.log('  NOT COVERED: the upload itself. No live host has ever been called.\n');
process.exit(bad.length ? 1 : 0);
