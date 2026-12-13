/**
 * scripts/lib/tok.mjs — THE ONE PRODUCER OF A TOKEN COUNT.
 *
 * ═══ WHY THIS FILE EXISTS ═════════════════════════════════════════════════
 *
 * Two files carried their own chars-per-token table:
 *
 *   check-budget.mjs   { '.list': 2.28, '.md': 3.42, '.txt': 3.42 }
 *   gen-brain.mjs      { list: 2.28, code: 3.36, doc: 3.42 }
 *
 * ru_08 — one producer per value. They agreed only because somebody copied
 * the numbers, which is the state every ru_08 violation is in on the day it
 * is made and never on the day it is found.
 *
 * ═══ THE NUMBERS WERE ALSO WRONG ══════════════════════════════════════════
 *
 * Measured with gpt-tokenizer over this repo's actual files:
 *
 *   bx_files.list   31,469 bytes   11,866 real tok   2.65 ch/tok
 *   bx_map.list      3,918 bytes    1,652 real tok   2.37 ch/tok
 *   tree.txt         3,696 bytes    1,424 real tok   2.60 ch/tok
 *   fi/ shard        3,059 bytes    1,095 real tok   2.79 ch/tok
 *   readme_claude    25,569 bytes    7,229 real tok   3.54 ch/tok
 *
 * The .list constant of 2.28 OVER-CHARGES by roughly 14%. It erred toward
 * caution, which is why nothing broke and why nobody looked — a pessimistic
 * constant hides for exactly as long as it takes to run out of headroom.
 *
 * ═══ ESTIMATE IS A FALLBACK AND SAYS SO ═══════════════════════════════════
 *
 * gpt-tokenizer is a devDependency. When it is present these counts are
 * exact. When it is absent the caller gets an estimate AND `exact: false`,
 * so a report can print which one it used. A number that cannot say how it
 * was made is a number that gets quoted in a summary as if it were measured.
 */

/* Measured over this repo, 2026-08-22. Re-measure when the corpus changes
 * shape — these describe SYANIN's files, not text in general. */
export const CPT = { list: 2.65, code: 3.36, doc: 3.54, txt: 2.60 };

const KIND = { '.list': 'list', '.md': 'doc', '.txt': 'txt', '.js': 'code', '.mjs': 'code' };

let encode = null, tried = false;

async function load() {
  if (tried) return encode;
  tried = true;
  try { ({ encode } = await import('gpt-tokenizer')); }
  catch { encode = null; }
  return encode;
}

export const kindOf = (name) => KIND[(String(name).match(/\.[a-z]+$/) || [''])[0]] || 'doc';

/** Estimate only. Never exact. Use count() unless you cannot await. */
export const estimate = (s, kind = 'list') => Math.round(s.length / (CPT[kind] || CPT.list));

/** { tok, exact } — exact when gpt-tokenizer is installed. */
export async function count(s, kind = 'list') {
  const enc = await load();
  if (!enc) return { tok: estimate(s, kind), exact: false };
  return { tok: enc(s).length, exact: true };
}

/** For headers and reports: "11,866 tok" or "13,803 tok (est)". */
export async function label(s, kind = 'list') {
  const { tok, exact } = await count(s, kind);
  return `${tok.toLocaleString('en-US')} tok${exact ? '' : ' (est)'}`;
}
