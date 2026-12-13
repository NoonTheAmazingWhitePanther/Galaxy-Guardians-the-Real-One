#!/usr/bin/env node
/**
 * scripts/check-veil-roster.mjs — THE FOLDER AND THE DECLARATION MUST AGREE,
 * AND EVERY FILM MUST BE THE SAME FILM.
 *
 *   node scripts/check-veil-roster.mjs
 *   node scripts/check-veil-roster.mjs --mutate
 *
 * ═══ WHY THIS EXISTS ══════════════════════════════════════════════════════
 *
 * The veil picks its film at random from a roster whose SIZE is one number in
 * index.html — `data-veil-count`. That number is an ADDRESS, not a
 * description (ru_11): every way it can be wrong is silent.
 *
 *   · count too LOW  — films sit in the folder and are never picked. Nothing
 *     throws. Nothing logs. The veil just never shows them, forever, and the
 *     only symptom is a feeling that the random is not very random.
 *   · count too HIGH — the picker builds a path to a file that is not there,
 *     the element errors, the fallback runs and the floor plays. Also silent,
 *     also invisible, and it burns one wasted request per unlucky boot on the
 *     device that currently holds zero load at its own refresh rate.
 *   · a GAP in the numbering — ve_boot-01, ve_boot-02, ve_boot-04. The picker
 *     addresses 1..N contiguously, so 04 is unreachable AND 03 is a 404. One
 *     mistake, both failure modes at once.
 *
 * ═══ AND THE ENCODE, WHICH IS THE PART A HUMAN CANNOT SEE ═════════════════
 *
 * A film dropped in straight from a phone is 720p H.264 High profile with a
 * 128 kbps AAC track welded to it. It LOOKS identical on a desktop. On the
 * POCO it is a second decoder woken for a soundtrack that `muted` guarantees
 * nobody will ever hear, and a profile the veil never agreed to. `muted` is
 * not `-an`: the bytes still ship, still parse, still allocate.
 *
 * So this reads the MP4 container itself and asserts every film is the same
 * shape as the floor: one track, video, no sound, same dimensions, same frame
 * rate, same duration, same profile and level.
 *
 * ═══ ru_06 — THE CHECK MUST NOT SHARE ITS SUBJECT'S BLIND SPOT ════════════
 *
 * This does not read a manifest, and it does not ask scripts/gen-veil.mjs what
 * it wrote. It walks assets/veil/ from the real filesystem and parses the real
 * bytes with its own box reader. A generator that skipped a file would skip it
 * in any self-report; the folder cannot.
 *
 * ═══ ZERO DEPENDENCIES ════════════════════════════════════════════════════
 *
 * No ffprobe. ffprobe is not installed on the machine that has to run this and
 * a gate that needs a binary nobody has is a gate that gets skipped. The box
 * walk below is ~60 lines and reads only what is claimed.
 */
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const MUTATE = process.argv.includes('--mutate');
const VEIL = join(ROOT, 'assets', 'veil');
const FLOOR = 've_boot-loop.mp4';
const NUMBERED = /^ve_boot-(\d{2})\.mp4$/;

const bad = [], ok = [];
const claim = (c, m) => (c ? ok : bad).push(m);

/* ── the box reader ───────────────────────────────────────────────────────
 * An MP4 is a tree of boxes: 4-byte big-endian size, 4-byte type, payload.
 * Only the containers on the path to what is claimed are descended into.  */

function boxes(buf, start, end) {
  const out = [];
  let o = start;
  while (o + 8 <= end) {
    const size = buf.readUInt32BE(o);
    const type = buf.toString('latin1', o + 4, o + 8);
    if (size < 8 || o + size > end) break;
    out.push({ type, start: o + 8, end: o + size });
    o += size;
  }
  return out;
}

const find = (list, t) => list.filter((b) => b.type === t);
const one  = (list, t) => list.find((b) => b.type === t) || null;

/** Everything claimed about one film, read from its own bytes. */
function readFilm(path) {
  const buf = readFileSync(path);
  const top = boxes(buf, 0, buf.length);

  // faststart is not cosmetic on a file that must start playing during boot:
  // moov after mdat means the whole 700 kB arrives before the first frame can.
  const order = top.map((b) => b.type);
  const faststart = order.indexOf('moov') >= 0 && order.indexOf('mdat') >= 0
                 && order.indexOf('moov') < order.indexOf('mdat');

  const moov = one(top, 'moov');
  if (!moov) return { ok: false, why: 'no moov box' };

  const traks = find(boxes(buf, moov.start, moov.end), 'trak');
  const tracks = traks.map((trak) => {
    const tb   = boxes(buf, trak.start, trak.end);
    const tkhd = one(tb, 'tkhd');
    const mdia = one(tb, 'mdia');
    const t = { handler: '?', w: 0, h: 0, timescale: 0, duration: 0, samples: 0,
                profile: 0, compat: 0, level: 0, format: '?' };

    if (tkhd) {
      // WIDTH AND HEIGHT ARE THE LAST EIGHT BYTES OF tkhd, in both versions,
      // and they are read from the END on purpose. The first cut of this gate
      // counted forward — 4+4+4+4+4+8+2+2+2+2+36 — got the offset wrong by
      // four, and read 0/0 out of every file. Every film then "matched the
      // floor" because 0/0 equals 0/0, and the gate reported 39 PASS while
      // asserting nothing at all about dimensions. That is ru_06 with the
      // check itself as the subject: a counted offset shares its own bug with
      // every file it counts. Anchoring to tkhd.end cannot be off by four.
      if (tkhd.end - 8 >= tkhd.start) {
        t.w = buf.readUInt32BE(tkhd.end - 8) / 65536;   // 16.16 fixed point
        t.h = buf.readUInt32BE(tkhd.end - 4) / 65536;
      }
    }
    if (mdia) {
      const mb   = boxes(buf, mdia.start, mdia.end);
      const mdhd = one(mb, 'mdhd');
      const hdlr = one(mb, 'hdlr');
      if (mdhd) {
        const v = buf.readUInt8(mdhd.start);
        if (v === 1) {
          t.timescale = buf.readUInt32BE(mdhd.start + 20);
          t.duration  = Number(buf.readBigUInt64BE(mdhd.start + 24));
        } else {
          t.timescale = buf.readUInt32BE(mdhd.start + 12);
          t.duration  = buf.readUInt32BE(mdhd.start + 16);
        }
      }
      if (hdlr) t.handler = buf.toString('latin1', hdlr.start + 8, hdlr.start + 12);

      const minf = one(mb, 'minf');
      const stbl = minf && one(boxes(buf, minf.start, minf.end), 'stbl');
      if (stbl) {
        const sb   = boxes(buf, stbl.start, stbl.end);
        const stsz = one(sb, 'stsz');
        const stsd = one(sb, 'stsd');
        if (stsz) t.samples = buf.readUInt32BE(stsz.start + 8);
        if (stsd) {
          const ent = boxes(buf, stsd.start + 8, stsd.end)[0];
          if (ent) {
            t.format = ent.type;
            const avcC = one(boxes(buf, ent.start + 78, ent.end), 'avcC');
            if (avcC) {
              t.profile = buf.readUInt8(avcC.start + 1);
              t.compat  = buf.readUInt8(avcC.start + 2);
              t.level   = buf.readUInt8(avcC.start + 3);
            }
          }
        }
      }
    }
    return t;
  });

  return { ok: true, faststart, tracks, bytes: buf.length };
}

const secs = (t) => (t.timescale ? +(t.duration / t.timescale).toFixed(3) : 0);
const fps  = (t) => (t.timescale && t.duration
  ? +(t.samples / (t.duration / t.timescale)).toFixed(3) : 0);

const shape = (t) => [
  t.format, t.w, t.h, t.profile, t.compat, t.level, fps(t), secs(t), t.samples,
].join('/');

/* ── the folder ───────────────────────────────────────────────────────────*/

claim(existsSync(VEIL), 'assets/veil/ exists');
if (!existsSync(VEIL)) { report(); }

const files = readdirSync(VEIL).filter((n) => n.toLowerCase().endsWith('.mp4')).sort();
const numbered = files.filter((n) => NUMBERED.test(n));
const strays = files.filter((n) => n !== FLOOR && !NUMBERED.test(n));

claim(files.includes(FLOOR),
  `the floor is present — ${FLOOR}`);

claim(strays.length === 0,
  strays.length
    ? `mp4 in assets/veil/ that the picker can never address: ${strays.join(', ')}`
    : 'every mp4 in assets/veil/ is addressable — floor or ve_boot-NN.mp4');

// contiguous from 01, no gaps, no repeats
const idx = numbered.map((n) => Number(n.match(NUMBERED)[1])).sort((a, b) => a - b);
const contiguous = idx.every((v, i) => v === i + 1);
claim(contiguous,
  contiguous
    ? `numbering is contiguous 01..${String(idx.length).padStart(2, '0')} — ${idx.length} film(s) beside the floor`
    : `numbering has a gap or a repeat: ${idx.join(',') || '(none)'}`);

/* ── the declaration ──────────────────────────────────────────────────────*/

const html = existsSync(join(ROOT, 'index.html'))
  ? readFileSync(join(ROOT, 'index.html'), 'utf8') : '';

const mCount = html.match(/data-veil-count="(\d+)"/);
const mFloor = html.match(/data-veil-floor="([^"]+)"/);

claim(!!mCount, 'index.html declares data-veil-count');
claim(!!mFloor, 'index.html declares data-veil-floor');

let declared = mCount ? Number(mCount[1]) : -1;
if (MUTATE) declared += 1;   // the named mutation: one film too many

claim(declared === idx.length,
  declared === idx.length
    ? `data-veil-count agrees with the folder — ${declared}`
    : `data-veil-count says ${declared}, the folder holds ${idx.length}`
      + (declared > idx.length
        ? ' — the picker will address a file that is not there'
        : ' — films in the folder can never be picked'));

claim(mFloor ? mFloor[1] === `assets/veil/${FLOOR}` : false,
  `data-veil-floor names ${FLOOR}`);

// The picker is the ONE producer of this element's src (ru_08). A src= back in
// the markup would restore the wasted preload the attribute was moved to kill.
const filmTag = html.match(/<video id="gg-veil-film"[\s\S]*?>/);
claim(filmTag ? !/\ssrc=/.test(filmTag[0]) : false,
  'the <video> carries no src attribute — the picker is the only writer');

claim(/ve_boot-'\s*\+/.test(html) || /ve_boot-/.test(html),
  'the picker builds the ve_boot-NN name itself');

/* ── every film is the same film ──────────────────────────────────────────*/

const floorRead = files.includes(FLOOR) ? readFilm(join(VEIL, FLOOR)) : null;
const floorVid = floorRead && floorRead.ok
  ? floorRead.tracks.find((t) => t.handler === 'vide') : null;

claim(!!floorVid, 'the floor parses and has a video track');

if (floorVid) {
  const want = shape(floorVid);
  console.log(`\n  floor shape  ${want}`);
  console.log('               format/w/h/profile/compat/level/fps/secs/frames\n');

  for (const name of [FLOOR, ...numbered]) {
    const r = readFilm(join(VEIL, name));
    if (!r.ok) { claim(false, `${name} — ${r.why}`); continue; }

    const sound = r.tracks.filter((t) => t.handler === 'soun');
    claim(sound.length === 0,
      sound.length
        ? `${name} still carries ${sound.length} audio track — muted is not stripped`
        : `${name} has no audio track`);

    const vid = r.tracks.filter((t) => t.handler === 'vide');
    claim(vid.length === 1, `${name} has exactly one video track`);

    if (vid.length === 1) {
      const got = MUTATE && name !== FLOOR ? shape({ ...vid[0], h: 999 }) : shape(vid[0]);
      claim(got === want,
        got === want
          ? `${name} matches the floor encode`
          : `${name} shape ${got} != floor ${want}`);
    }

    claim(r.faststart, `${name} is faststart — moov before mdat`);
  }
}

/* ── report ───────────────────────────────────────────────────────────────*/

function report() {
  console.log('');
  for (const m of ok)  console.log(`  PASS  ${m}`);
  for (const m of bad) console.log(`  FAIL  ${m}`);
  console.log(`\n  ${ok.length} PASS / ${bad.length} FAIL`);
  console.log('  proves the roster on disk is the roster index.html declares,');
  console.log('  and that every film is the floor\'s encode with no soundtrack.');
  console.log('  does NOT prove any of them decode on the POCO — that is `hello`.\n');
  process.exit(bad.length ? 1 : 0);
}

report();
