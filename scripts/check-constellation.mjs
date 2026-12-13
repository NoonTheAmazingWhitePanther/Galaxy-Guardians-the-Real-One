/**
 * scripts/check-constellation.mjs
 *
 * ═══ THE VERSION SURFACES MUST AGREE, OR THE ORDINAL MEANS NOTHING ═══════
 *
 *   node scripts/check-constellation.mjs --repo ../docs
 *   node scripts/check-constellation.mjs --solo          work only, on purpose
 *
 * WHY THIS EXISTS. At 1.020 the work repo shipped with `co_version.js` saying
 * SERIAL 19 while `ZIPSTAMP.txt` announced 1.020, and the docs repo shipped a
 * VERSION.txt whose header said `repo: docs` while its members list marked
 * `work <- you are here` — a file `gen-constellation.mjs` CANNOT PRODUCE,
 * because both fields come from the same `me.id`. It had been hand-edited.
 * Meanwhile docs/INDEX.md and docs/index-repo.html were still at 21007, nine
 * artifacts stale, because the generator had not actually run there since.
 *
 * Every gate in the repo passed. A full ru_05 close ran over it. Nothing asked.
 *
 * ═══ ru_06 · THE CHECK MUST NOT SHARE THE BUG ════════════════════════════
 *
 * This does NOT import gen-constellation.mjs and does not reuse its parser. If
 * it did, a generator that computes the wrong ordinal would compute the same
 * wrong ordinal here and agree with itself.
 *
 * The ordinal is derived TWICE IN TWO SHAPES:
 *   A · text — regex the constants out of co_version.js and do the arithmetic
 *   B · code — actually import co_version.js and read VERSION_ORDINAL
 * Both must land on the same number before any surface is judged against it.
 *
 * ═══ ru_06 · AND IT MUST FAIL, NOT CRASH ═════════════════════════════════
 *
 * Paths are repo-relative, derived from import.meta.url. There is no absolute
 * path in this file. A missing or unreadable file is a FAIL with a name, never
 * a stack trace — check-prime-wired.mjs and seventeen surface gates crash on a
 * dead absolute path, which reads as a broken run rather than a red gate.
 *
 * ═══ A STEP THAT CANNOT RUN MUST SAY SO ══════════════════════════════════
 *
 * Pairing is the whole point: a work 1.020 beside a docs 1.019 is the failure
 * this constellation exists to prevent, and it needs two repos to see. Run
 * with one repo and no --solo and this REFUSES. Silence is what let 1.020 out.
 */
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, basename } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const SOLO = args.includes('--solo');
const extra = args.reduce((a, v, i) => (args[i - 1] === '--repo' ? [...a, v] : a), []);

let P = 0, F = 0;
const t = (name, cond, detail = '') => {
  cond ? P++ : F++;
  console.log(`${cond ? 'PASS  ' : 'FAIL  '}${name}${detail ? '   ' + detail : ''}`);
};

// ── read a file without ever throwing ─────────────────────────────────────
// A gate whose own read blows up reports nothing about the code it guards.
function slurp(p) {
  try { return existsSync(p) ? readFileSync(p, 'utf8') : null; } catch { return null; }
}

// ══ TRUTH A · the text ════════════════════════════════════════════════════
const VFILE = join(HERE, 'js/core/co_version.js');
const vsrc = slurp(VFILE);
t('co_version.js is readable', vsrc !== null, VFILE);
if (vsrc === null) { console.log(`\n${P} PASS / ${F} FAIL`); process.exit(1); }

const num = (k) => {
  const m = vsrc.match(new RegExp('export const ' + k + '\\s*=\\s*(\\d+)\\s*;'));
  return m ? Number(m[1]) : NaN;
};
const str = (k) => {
  const m = vsrc.match(new RegExp('export const ' + k + "\\s*=\\s*'([^']*)'\\s*;"));
  return m ? m[1] : null;
};

const NAME   = str('VERSION_NAME');
const DATE   = str('VERSION_DATE');
const ERA    = num('VERSION_ERA');
const MAJOR  = num('VERSION_MAJOR');
const SERIAL = num('VERSION_SERIAL');
const PAD    = num('VERSION_PAD');

t('every version constant parses', [NAME, DATE].every(Boolean) &&
  [ERA, MAJOR, SERIAL, PAD].every(Number.isFinite),
  `${NAME} era=${ERA} ${MAJOR}.${SERIAL} pad=${PAD} ${DATE}`);
t('VERSION_DATE is an ISO day', /^\d{4}-\d{2}-\d{2}$/.test(DATE || ''), String(DATE));

const STR = `${NAME} ${MAJOR}.${String(SERIAL).padStart(PAD, '0')}`;
const ORD_TEXT = ERA * 10 ** (PAD + 1) + MAJOR * 10 ** PAD + SERIAL;

// ══ TRUTH B · the code ════════════════════════════════════════════════════
// The module is imported and asked, rather than trusted to mean what it looks
// like it means. If the arithmetic inside co_version.js ever drifts from the
// arithmetic written here, the two disagree and NEITHER is used.
let ORD_CODE = null, STR_CODE = null;
try {
  const m = await import(pathToFileURL(VFILE).href);
  ORD_CODE = m.VERSION_ORDINAL;
  STR_CODE = m.VERSION;
} catch (e) {
  t('co_version.js imports as a module', false, String(e.message).slice(0, 60));
}
t('ordinal agrees across text and code', ORD_TEXT === ORD_CODE, `${ORD_TEXT} vs ${ORD_CODE}`);
t('version string agrees across text and code', STR === STR_CODE, `${STR} vs ${STR_CODE}`);

const ORD = ORD_TEXT;
console.log(`\n  TRUTH: ${STR}  ordinal ${ORD}  ${DATE}\n`);

// ══ THE SURFACES, PER REPO ════════════════════════════════════════════════
// Declared here rather than imported so the generator cannot define its own
// exam. Adding a member to gen-constellation.mjs and not to this list is
// itself caught: the repo id has to resolve to something in MEMBERS.
const MEMBERS = ['work', 'docs', 'brain', 'sandbox', 'seasons', 'movie', 'series', 'youtube'];
const idOf = (root) => {
  const b = basename(root).toLowerCase();
  return MEMBERS.find((m) => b === m || b.endsWith('-' + m)) || b;
};

function checkRepo(root) {
  const id = idOf(root);
  console.log(`── ${id} ──────────────────────────────────────────────`);
  t(`[${id}] repo id is a declared member`, MEMBERS.includes(id), id);

  // ── VERSION.txt ─────────────────────────────────────────────────────────
  const vt = slurp(join(root, 'VERSION.txt'));
  t(`[${id}] VERSION.txt exists`, vt !== null);
  if (vt !== null) {
    const g = (k) => (vt.match(new RegExp('^' + k + ':\\s*(.+)$', 'm')) || [])[1]?.trim();
    t(`[${id}] VERSION.txt version`, g('version') === STR, `${g('version')}`);
    t(`[${id}] VERSION.txt name`,    g('name') === NAME);
    t(`[${id}] VERSION.txt era`,     Number(g('era')) === ERA);
    t(`[${id}] VERSION.txt serial`,  Number(g('serial')) === SERIAL, `${g('serial')}`);
    t(`[${id}] VERSION.txt ordinal`, Number(g('ordinal')) === ORD, `${g('ordinal')}`);
    t(`[${id}] VERSION.txt date`,    g('date') === DATE, `${g('date')}`);
    t(`[${id}] VERSION.txt repo matches its directory`, g('repo') === id, `${g('repo')}`);

    // THE 1.020 BUG, ASKED DIRECTLY.
    // `repo:` and the `<- you are here` marker are written from ONE variable.
    // If they name different members the file did not come from the generator,
    // whatever it claims. This is the assertion that would have caught it.
    const marked = (vt.match(/^\s*(\S+)\s+<- you are here\s*$/m) || [])[1];
    t(`[${id}] exactly one member is marked`,
      (vt.match(/<- you are here/g) || []).length === 1,
      String((vt.match(/<- you are here/g) || []).length));
    t(`[${id}] the marker names the same repo as the header`, marked === g('repo'),
      `marker=${marked} header=${g('repo')}`);
    t(`[${id}] every declared member is listed`,
      MEMBERS.every((m) => new RegExp('^\\s+' + m + '(\\s|$)', 'm').test(vt)));
  }

  // ── INDEX.md ────────────────────────────────────────────────────────────
  const im = slurp(join(root, 'INDEX.md'));
  t(`[${id}] INDEX.md exists`, im !== null);
  if (im !== null) {
    t(`[${id}] INDEX.md title carries the version`,
      new RegExp('^# ' + STR.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ' — ', 'm').test(im),
      (im.split('\n')[0] || '').slice(0, 48));
    t(`[${id}] INDEX.md ordinal line`,
      new RegExp(`ordinal ${ORD} · era ${ERA} · serial ${SERIAL} · ${DATE}`).test(im));
    t(`[${id}] INDEX.md states the ordinal in prose`,
      new RegExp(`Every member is at ordinal ${ORD}\\b`).test(im));
    t(`[${id}] INDEX.md carries no stale ordinal`,
      !(im.match(/ordinal (\d{5})/g) || []).some((s) => Number(s.slice(8)) !== ORD));
  }

  // ── index-repo.html ─────────────────────────────────────────────────────
  const ih = slurp(join(root, 'index-repo.html'));
  t(`[${id}] index-repo.html exists`, ih !== null);
  if (ih !== null) {
    t(`[${id}] index-repo.html ordinal`, new RegExp(`ordinal ${ORD}\\b`).test(ih));
    t(`[${id}] index-repo.html serial`,  new RegExp(`serial ${SERIAL}\\b`).test(ih));
    t(`[${id}] index-repo.html version string`, ih.includes(STR));
    t(`[${id}] index-repo.html carries no stale ordinal`,
      !(ih.match(/ordinal (\d{5})/g) || []).some((s) => Number(s.slice(8)) !== ORD));
  }

  // ── ZIPSTAMP.txt ────────────────────────────────────────────────────────
  // Hand-written, and therefore the surface most likely to lie. It announced
  // 1.020 for a repo whose source of truth said 19.
  const zs = slurp(join(root, 'ZIPSTAMP.txt'));
  t(`[${id}] ZIPSTAMP.txt exists`, zs !== null);
  if (zs !== null) {
    const first = (zs.split('\n')[0] || '').trim();
    t(`[${id}] ZIPSTAMP first line is the version banner`,
      first === `${STR} — ordinal ${ORD} — ${DATE}`, first.slice(0, 56));
  }

  // ── readme.md · stamped by bump-version.mjs, lives in docs under ru_07 ──
  const rm = slurp(join(root, 'readme.md'));
  if (rm !== null) {
    t(`[${id}] readme.md is stamped with the version`,
      new RegExp('^# ' + STR.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*$', 'm').test(rm),
      (rm.split('\n')[1] || '').slice(0, 40));
    t(`[${id}] readme.md stamp carries the version date`,
      new RegExp(`\\*Stamped ${DATE}\\.`).test(rm));
  } else {
    console.log(`      note  [${id}] no readme.md in this checkout — not stamped, not checked (ru_07)`);
  }
  console.log('');
  return id;
}

const roots = [HERE, ...extra];
const seen = roots.map(checkRepo);

// ══ THE PAIR ══════════════════════════════════════════════════════════════
console.log('── the pair ──────────────────────────────────────────');
if (roots.length < 2 && !SOLO) {
  t('more than one repo was checked', false,
    'only ' + seen.join(',') + ' — pass --repo <sibling>, or --solo to say you meant it');
} else if (roots.length < 2) {
  console.log(`      note  --solo: pairing NOT CHECKED. ${seen[0]} agrees with itself and`);
  console.log('            that is all this run proves.');
}
t('no repo was checked twice', new Set(seen).size === seen.length, seen.join(','));

console.log(`\n${P} PASS / ${F} FAIL`);
process.exit(F ? 1 : 0);
