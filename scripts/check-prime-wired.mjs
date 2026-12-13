/**
 * scripts/check-prime-wired.mjs
 *
 * ═══ A FILE THAT LANDS AND DOES NOTHING ══════════════════════════════════
 *
 *   node scripts/check-prime-wired.mjs
 *
 * ai_prime.js shipped once with its two registration edits DESCRIBED IN PROSE
 * instead of made. Noon: "if it's not connected and wired what is it for."
 * This proves the barrel resolves it, no key clashes with another part, and
 * the verb is dispatchable and listed.
 *
 * ═══ WHY THIS FILE WAS REWRITTEN ═════════════════════════════════════════
 *
 * It opened a session-absolute path under a version-stamped repo directory,
 * plus three files in a scratch output folder. After the repo was renamed it
 * CRASHED with ENOENT rather than failing — and a crash in a run of twenty
 * gates reads as a broken environment, so it gets skipped rather than fixed.
 * It had been dead for an unknown number of artifacts while appearing to be a
 * gate.
 *
 * It was committed one message after the identical fault was flagged in
 * check-menubar-surface.mjs. Seventeen more scripts carry it; see
 * check-gate-paths.mjs, which exists because nothing had ever asked.
 *
 * EVERY PATH HERE IS DERIVED FROM import.meta.url. A missing file is a FAIL
 * with a name. There is no absolute path and no version-stamped directory in
 * this file, and check-gate-paths.mjs enforces both.
 */
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = join(dirname(fileURLToPath(import.meta.url)), '..');
const AI   = join(HERE, 'js/debug/ai');

let P = 0, F = 0;
const t = (n, c, d = '') => { c ? P++ : F++; console.log(`${c ? 'PASS  ' : 'FAIL  '}${n}${d ? '   ' + d : ''}`); };
const slurp = (p) => { try { return existsSync(p) ? readFileSync(p, 'utf8') : null; } catch { return null; } };

const con   = slurp(join(HERE, 'js/debug/de_ai-console.js'));
const util  = slurp(join(AI, 'ai_util.js'));
const prime = slurp(join(AI, 'ai_prime.js'));

t('de_ai-console.js is readable', con   !== null);
t('ai_util.js is readable',       util  !== null);
t('ai_prime.js is readable',      prime !== null);
if (!con || !util || !prime) { console.log(`\n${P} PASS / ${F} FAIL`); process.exit(1); }

// ── the barrel ────────────────────────────────────────────────────────────
t('import line present', /import \{ prime \} from '\.\/ai\/ai_prime\.js';/.test(con));

const partsM = con.match(/const PARTS = \[([^\]]+)\]/);
t('PARTS array is present and parses', partsM !== null);
const parts = partsM ? partsM[1].split(',').map((s) => s.trim()).filter(Boolean) : [];
t('prime is in PARTS', parts.includes('prime'), parts.join(' '));
t('every ai/ import is in PARTS',
  [...con.matchAll(/import \{ (\w+) \} from '\.\/ai\//g)].map((m) => m[1]).every((n) => parts.includes(n)));

// THE IMPORT MUST POINT AT A FILE THAT EXISTS. The old version wrote
// `existsSync(...) || true`, which is an assertion that CANNOT FAIL — it was
// there to stop the dead absolute path from throwing, and it turned the one
// question this gate is named for into a no-op.
t('ai_prime.js exists on disk where the import points', existsSync(join(AI, 'ai_prime.js')));

// ── duplicate keys, the same clash the barrel throws on ───────────────────
const keys = [...prime.matchAll(/^  (?:async )?(_?\w+)\(/gm)].map((m) => m[1]);
t('prime exposes keys', keys.length > 0, `${keys.length} keys`);

let others = [];
try {
  others = readdirSync(AI).filter((f) => f.endsWith('.js') && f !== 'ai_prime.js' && f !== 'ai_util.js');
} catch (e) { t('js/debug/ai is readable', false, String(e.message).slice(0, 50)); }
t('there are sibling parts to clash with', others.length > 0, others.join(' '));

const clash = keys.filter((k) => others.some((f) => {
  const src = slurp(join(AI, f));
  return src !== null && new RegExp('^  (?:async )?' + k + '\\(', 'm').test(src);
}));
t('no duplicate key across parts', clash.length === 0, clash.join(','));

// ── the verb ──────────────────────────────────────────────────────────────
t('verb registered in VERBS', /name: 'prime'/.test(util));
t('verb use string parses as `prime`', /use: 'prime \[last\]'/.test(util));
t('cmd_prime exists so the shell can dispatch', /cmd_prime\(/.test(prime));
t('cmd_ name matches verb name', keys.includes('cmd_prime'));

// ── the fault that started this ───────────────────────────────────────────
t('NOT AN ORPHAN — referenced by the barrel', con.includes('ai_prime.js'));

console.log(`\n${P} PASS / ${F} FAIL`);
process.exit(F ? 1 : 0);
