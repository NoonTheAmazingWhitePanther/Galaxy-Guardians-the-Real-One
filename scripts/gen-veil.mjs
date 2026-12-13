#!/usr/bin/env node
// gen-veil.mjs — DROP A FILM IN THE FOLDER; THIS IS WHAT MAKES IT REAL.
//
//   node scripts/gen-veil.mjs            write
//   node scripts/gen-veil.mjs --dry      say what would change, touch nothing
//
// ═══ THE PROBLEM THIS EXISTS FOR ══════════════════════════════════════════
//
// A BROWSER CANNOT LIST A DIRECTORY. There is no API, there never was, and
// nothing in an engine with zero runtime dependencies is going to invent one.
// So "just drop a file in assets/veil/ and it appears" is not a thing the
// runtime can do by itself — SOMETHING has to count the folder, and the only
// question is what, and when.
//
// The runtime answer is to guess and probe: request ve_boot-07, ve_boot-08,
// and keep going until a 404. That is a second producer of the roster (ru_08),
// a permanent 404 on every boot that has not grown, and a state the gates
// cannot see because it lives in the browser. It buys a roster that is always
// one boot stale in exchange for a fault that is silent forever.
//
// THIS IS THE OTHER ANSWER. Node counts the folder — Node can — and writes the
// number into index.html, once, at close. Drag and drop, then close the
// session, and the film is live. Forget the close and check-veil-roster.mjs
// FAILS with the number you should have written. The staleness is the same
// length either way; only this one is loud.
//
// ═══ ONE PRODUCER (ru_08) ═════════════════════════════════════════════════
//
// `data-veil-count` has exactly one writer and it is this file. Nothing else
// in the repo derives it, mirrors it, or caches it.
//
// ═══ IT DOES NOT TRANSCODE ════════════════════════════════════════════════
//
// On purpose. ffmpeg is not a repo dependency and a generator that silently
// re-encodes assets is a generator that can quietly change what shipped. This
// counts and writes a number. check-veil-roster.mjs is what refuses a film
// whose encode does not match the floor, and it names the file when it does.
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DRY = process.argv.includes('--dry');
const VEIL = join(ROOT, 'assets', 'veil');
const HTML = join(ROOT, 'index.html');
const FLOOR = 've_boot-loop.mp4';
const NUMBERED = /^ve_boot-(\d{2})\.mp4$/;

if (!existsSync(VEIL)) {
  console.log('  assets/veil/ is absent — nothing to count.');
  process.exit(1);
}

const files = readdirSync(VEIL).filter((n) => n.toLowerCase().endsWith('.mp4')).sort();
const numbered = files.filter((n) => NUMBERED.test(n));
const strays = files.filter((n) => n !== FLOOR && !NUMBERED.test(n));
const idx = numbered.map((n) => Number(n.match(NUMBERED)[1])).sort((a, b) => a - b);

console.log(`\n  assets/veil/  ${files.length} mp4`);
console.log(`  floor         ${files.includes(FLOOR) ? FLOOR : 'MISSING'}`);
console.log(`  numbered      ${idx.length}${idx.length ? ` (${idx.join(', ')})` : ''}`);

// A GAP IS NOT A ROUNDING ERROR. The picker addresses 1..N contiguously, so a
// hole makes one file unreachable and one index a 404. Refusing here is the
// difference between a rename you make now and a silent 404 you find in a
// month. The fix is stated instead of guessed at, because guessing which file
// Noon meant to be 03 is not this script's call.
if (!idx.every((v, i) => v === i + 1)) {
  console.log('\n  REFUSED — numbering is not contiguous from 01.');
  console.log(`  rename so the set is exactly 01..${String(idx.length).padStart(2, '0')} and run again.\n`);
  process.exit(1);
}

if (strays.length) {
  console.log('\n  REFUSED — mp4 the picker can never address:');
  for (const s of strays) console.log(`    ${s}`);
  console.log(`  rename to ve_boot-NN.mp4 (next free: ${String(idx.length + 1).padStart(2, '0')}) and run again.\n`);
  process.exit(1);
}

const html = readFileSync(HTML, 'utf8');
const m = html.match(/data-veil-count="(\d+)"/);
if (!m) {
  console.log('\n  REFUSED — index.html has no data-veil-count to write.\n');
  process.exit(1);
}

const was = Number(m[1]);
const now = idx.length;

if (was === now) {
  console.log(`\n  data-veil-count is already ${now} — nothing to write.\n`);
  process.exit(0);
}

console.log(`\n  data-veil-count  ${was} -> ${now}`);
if (DRY) { console.log('  --dry: index.html untouched.\n'); process.exit(0); }

writeFileSync(HTML, html.replace(/data-veil-count="\d+"/, `data-veil-count="${now}"`));
console.log('  index.html written.\n');
