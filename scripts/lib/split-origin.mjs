// scripts/lib/split-origin.mjs — THE REPO ROOT, AND THE ORIGINAL THAT IS GONE.
//
// ═══ WHAT WAS WRONG WITH SIXTEEN GATES ════════════════════════════════════
//
// Every *-surface gate compares a split module against the file it was split
// FROM. Each one did it the same two wrong ways:
//
//   1  IT HARDCODED /home/claude/gg. That was the checkout the split happened
//      in. Every artifact since has unpacked somewhere else, so the import
//      threw ERR_MODULE_NOT_FOUND before a single claim was evaluated.
//
//   2  IT READ /tmp/orig_<name>_src.js. That was a SCRATCH FILE from the
//      session in which the split was performed. /tmp does not survive a
//      reboot and was never going to; fifteen gates depend on a file that
//      ceased to exist the same day it was made.
//
// So all sixteen exited non-zero forever. run-gates.mjs classified them as
// CRASH and said the honest thing — A CRASH IS NOT A RED GATE, IT IS NO GATE —
// but sixteen lines of red in a sweep read as sixteen findings to anyone
// scrolling, and the subjects underneath were UNMEASURED the whole time.
//
// ═══ WHY THE COMPARISON HALF CANNOT BE REPAIRED ═══════════════════════════
//
// It is not a broken path. The question those gates ask — "does the split
// object have the same shape as the pre-split original" — was answerable only
// on the day of the split, and the answer material was thrown away. There is
// nothing to point a fixed path at. ru_03 says maximum is orphanage, never
// deletion, and the original was deleted by /tmp before the rule could apply.
//
// ═══ SO THE GATE DEGRADES INSTEAD OF DYING ════════════════════════════════
//
// The comparison half SKIPS and says so. The behavioural half — which needs no
// original, and is the half that catches a real rebinding failure — RUNS. A
// gate that measures half its subject and names the missing half is worth
// sixteen times more than a gate that measures none of it and reports a stack
// trace.
//
// A SKIP IS NOT A PASS AND MUST NEVER PRINT AS ONE. skipped() returns a flag
// the caller prints as SKIP, so a sweep can tell "asked and found nothing"
// from "never asked" — the same distinction run-gates.mjs already draws
// between FAIL and CRASH, one level down.

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// THE ROOT IS DERIVED FROM THIS FILE'S OWN LOCATION and from nothing else. No
// cwd, no env, no constant — a gate run from the scripts folder and a gate run
// from the repo root must resolve the same tree, and check-gate-paths.mjs is
// the reason: an absolute path in a script is a path that is right in exactly
// one checkout.
export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

/** Repo-relative path -> a file:// URL that import() accepts. */
export const mod = (rel) => pathToFileURL(join(ROOT, rel)).href;

/** Repo-relative path -> an absolute path for fs. */
export const path = (rel) => join(ROOT, rel);

/**
 * The pre-split original, if it still exists.
 *
 *   origin('aims', [["from '../../../", 'js/']])
 *     -> { ok: true,  url }   the scratch file survived; compare away
 *     -> { ok: false, why }   it did not; the caller SKIPS the comparison
 *
 * `rewrites` is a list of [literalPrefix, repoSubdir] pairs: the relative
 * import prefix the original used, and the folder it has to be repointed at in
 * THIS checkout before the module will load at all.
 *
 * PAIRS, NOT A SINGLE PREFIX. A first version took one prefix and rewrote it to
 * a fixed root, which silently baked the old absolute path back into the call
 * site — check-gate-paths went on failing, on the same files, for the same
 * reason, after a conversion whose entire purpose was to remove it. Several
 * originals also used TWO prefixes ('./' and '../') pointing at two different
 * folders, so one prefix could never have been enough.
 */
export function origin(name, rewrites) {
  const src = `/tmp/orig_${name}_src.js`;
  if (!existsSync(src)) {
    return {
      ok: false,
      why: `no pre-split original — /tmp/orig_${name}_src.js was a scratch file ` +
           `from the session that performed the split and did not survive it. ` +
           `The shape comparison cannot be asked again; the behaviour checks below still can.`,
    };
  }
  const out = `/tmp/orig_${name}.mjs`;
  try {
    let txt = readFileSync(src, 'utf8');
    // LONGEST PREFIX FIRST. "from '../" contains "from './" as a prefix of its
    // own start, so rewriting the short one first eats the long one and every
    // parent-relative import in the original resolves one folder too shallow.
    for (const [from, dir] of [...(rewrites || [])].sort((a, b) => b[0].length - a[0].length)) {
      const esc = from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      txt = txt.replace(new RegExp(esc, 'g'), `from '${join(ROOT, dir)}/`);
    }
    writeFileSync(out, txt);
    return { ok: true, url: pathToFileURL(out).href };
  } catch (e) {
    return { ok: false, why: `original present but unreadable: ${e.message}` };
  }
}

/** Print helper so every one of the sixteen says it the same way. */
export function report(ok, bad, skipped = []) {
  for (const m of ok)      console.log(`  PASS  ${m}`);
  for (const m of skipped) console.log(`  SKIP  ${m}`);
  for (const m of bad)     console.log(`  FAIL  ${m}`);
  const s = skipped.length ? ` · ${skipped.length} SKIP` : '';
  console.log(`\n  ${ok.length} PASS${s} · ${bad.length} FAIL`);
  // A SKIP DOES NOT EXIT NON-ZERO. It is not a finding — it is a question that
  // can no longer be put. Exiting 1 on it would make every sweep red forever
  // for a reason nobody can ever act on, which is how a red gate stops being
  // read at all.
  if (bad.length) process.exit(1);
}
