/**
 * scripts/bump-version.mjs
 *
 * ═══ +1, AND THE ARCHIVE THAT MAKES IT REVERSIBLE ════════════════════════
 *
 *   node scripts/bump-version.mjs            PirateHorse 1.000 -> 1.001
 *   node scripts/bump-version.mjs --name Foo rename the line, serial keeps counting
 *   node scripts/bump-version.mjs --era Foo  NEW ERA: rename AND reset serial to
 *                                            000, bumping VERSION_ERA so the
 *                                            ordinal still moves forward
 *   node scripts/bump-version.mjs --dry      say what it would do
 *
 * WHAT IT DOES, IN ORDER:
 *   1. reads js/core/co_version.js  (the single source of truth)
 *   2. archives the CURRENT readme.md to docs/archive/readme/ under the
 *      version it belonged to
 *   3. writes the new serial and today's date into co_version.js
 *   4. stamps the new version as the FIRST LINE of readme.md
 *
 * ═══ WHY THE OLD README IS KEPT AND NOT OVERWRITTEN ══════════════════════
 *
 * Noon: *"this allows very high Control-Z that is readable by the AI and not
 * just laying somewhere in the old version that is needed to be extracted."*
 *
 * That is the whole argument and it is a good one. A git history is only
 * readable by opening a repository; an archived markdown file is readable by
 * anything that can read a file, including a model with no tools. **The cost
 * of keeping it is one small file per zip. The cost of not keeping it is
 * extracting an old archive to answer "what did this say last month".**
 *
 * ═══ THE SERIAL NEVER REUSES AND NEVER SKIPS ═════════════════════════════
 *
 * It is derived by reading the current value and adding one — never typed,
 * never guessed. This session shipped GG441, GG441b, GG441c and GG441d, four
 * artefacts under a naming scheme that cannot count. That is what this
 * replaces.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const VFILE = join(ROOT, 'js/core/co_version.js');
const README = join(ROOT, 'readme.md');
const ARCHIVE = join(ROOT, 'docs/archive/readme');

const args = process.argv.slice(2);
const dry = args.includes('--dry');
const nameIdx = args.indexOf('--name');
const newName = nameIdx >= 0 ? args[nameIdx + 1] : null;

// ── --era <Name> · RENAME AND RESET THE SERIAL, MECHANICALLY ──────────────
// A rename alone keeps counting (1.023 -> 1.024 under a new name). An ERA
// resets the serial to 000 and bumps VERSION_ERA so the ORDINAL still moves
// forward — see the header of co_version.js for why a backward ordinal is the
// worst kind of bug this project ships: silent, green, and wrong in a field
// nobody reads directly.
//
// It lives in the script and not in a hand edit for the same reason the serial
// does: `PirateHorse 1.023 -> SuperHorsePirate 1.000` typed by hand is one
// forgotten era field away from re-sorting the entire benchmark corpus.
const eraIdx = args.indexOf('--era');
const eraName = eraIdx >= 0 ? args[eraIdx + 1] : null;

let src = readFileSync(VFILE, 'utf8');
const grab = (k) => {
  // Declarations are column-aligned in co_version.js, so the gap before
  // `=` is variable. Build the pattern with a plain string rather than a
  // template literal: the heredoc that first wrote this file doubled every
  // backslash and the regex silently matched nothing.
  const m = src.match(new RegExp('export const ' + k + '[ \\t]*=[ \\t]*([^;\\n]+);'));
  if (!m) throw new Error(`co_version.js: cannot find ${k}`);
  return m[1].trim().replace(/^'|'$/g, '');
};
const name   = newName || grab('VERSION_NAME');
const major  = +grab('VERSION_MAJOR');
const serial = +grab('VERSION_SERIAL');
const pad    = +grab('VERSION_PAD');

// First-serial per era, read back so a closed row keeps its true opening.
const LINEAGE_FIRST = Object.fromEntries(
  [...src.matchAll(/\{ era: (\d+),[^}]*first: '([^']+)'/g)].map(m => [m[1], m[2]]));
let era = 1;
try { era = +grab('VERSION_ERA'); } catch (_) { era = 1; }

// → F.3, CLOSED HERE.
// `grab` closes over `let src`, and step 3 rewrites VERSION_NAME in `src`
// BEFORE the lineage block runs. So `grab('VERSION_NAME')` inside that block
// returned the NEW name, and the row closing the OUTGOING era was stamped with
// the incoming one. Bumping FLYING GREEN -> SYANIN would have written
//   { era: 3, name: 'SYANIN', ... ended: today }
// and FLYING GREEN would have vanished from its own lineage — no throw, no
// gate, wrong data, which is the family every serious bug in this repo belongs
// to. The lineage is the ONE append-only record that explains the renames; a
// bump that rewrites it destroys the only thing that could have caught it.
//
// Read once, before any mutation, and never re-read.
const OUTGOING_NAME = grab('VERSION_NAME');
const oldStr = `${OUTGOING_NAME} ${major}.${String(serial).padStart(pad, '0')}`;
const finalName = eraName || name;
const nextEra   = eraName ? era + 1 : era;
const next      = eraName ? 0 : serial + 1;
const newStr = `${finalName} ${major}.${String(next).padStart(pad, '0')}`;
const today  = new Date().toISOString().slice(0, 10);

console.log(`\n  ${oldStr}  ->  ${newStr}${dry ? '   (dry run)' : ''}\n`);
if (dry) process.exit(0);

// 2 — ARCHIVE THE README THAT BELONGED TO THE OLD VERSION, BEFORE TOUCHING IT.
//
// ru_07: readme.md and docs/archive/ now live in the DOCS repo. When this runs
// in a WORK-only checkout there is nothing to archive — and the first time that
// happened, 1.006 -> 1.007, this block skipped SILENTLY and the run still
// printed "is live". The Control-Z that justifies keeping every old readme had
// stopped happening and nothing said so.
//
// A step that cannot run must SAY it did not run. It is not fatal — the version
// still bumps, because refusing to count would be worse — but it is never quiet.
if (existsSync(README)) {
  mkdirSync(ARCHIVE, { recursive: true });
  const dest = join(ARCHIVE, `readme_${oldStr.replace(/[ .]/g, '_')}.md`);
  copyFileSync(README, dest);
  console.log(`  archived  docs/archive/readme/${dest.split('/').pop()}`);
} else {
  console.log(`  NOT ARCHIVED  readme.md is absent from this checkout.`);
  console.log(`                ${oldStr}'s readme was NOT preserved by this bump.`);
  console.log(`                It lives in the DOCS repo (ru_07). Bump there too,`);
  console.log(`                or archive it by hand before the ordinal moves on.`);
}

// 3 — the new serial and date
src = src.replace(/export const VERSION_NAME\s*=\s*'[^']*';/, `export const VERSION_NAME   = '${finalName}';`);
if (eraName) {
  // The era field and the lineage row move together or not at all. A bumped
  // era with a stale lineage is a corpus that cannot explain its own rename.
  src = src.replace(/export const VERSION_ERA\s*=\s*\d+;/, `export const VERSION_ERA    = ${nextEra};`);
  // A REGEX LITERAL DOES NOT INTERPOLATE `${era}` — it looks for the literal
  // characters. The first version of this line did exactly that, matched
  // nothing, and closed no row: the lineage shipped with era 1 still marked
  // open. Built with `new RegExp` for that reason. It is the same family as
  // every other bug in this repo — no throw, no gate, wrong data.
  const openRow = new RegExp(
    "\\{ era: " + era + ", name: '[^']*',[^}]*?last: null,\\s*ended: null,?\\s*\\}");
  const closed =
    "{ era: " + era + ", name: '" + OUTGOING_NAME + "', first: '" +
    (LINEAGE_FIRST[era] || `${major}.${'0'.repeat(pad)}`) + "', last: '" +
    `${major}.${String(serial).padStart(pad, '0')}` + "', ended: '" + today + "' }";
  if (openRow.test(src)) src = src.replace(openRow, closed);
  else console.log('  ! lineage: no open row for era ' + era + ' — check co_version.js by hand');

  const newRow =
    "  { era: " + nextEra + ", name: '" + finalName + "', first: '" +
    `${major}.${String(next).padStart(pad, '0')}` + "', last: null, ended: null },\n";
  src = src.replace(/(\n\];)/, '\n' + newRow.trimEnd() + '$1');
  console.log(`  ERA       ${era} -> ${nextEra}  (serial reset, ordinal still climbs)`);
}
src = src.replace(/export const VERSION_SERIAL\s*=\s*\d+;/,   `export const VERSION_SERIAL = ${next};`);
src = src.replace(/export const VERSION_DATE\s*=\s*'[^']*';/, `export const VERSION_DATE = '${today}';`);
writeFileSync(VFILE, src);
console.log(`  wrote     js/core/co_version.js`);

// 4 — the version is the FIRST LINE of the readme. Noon: "present the name of
//     the current version every time I start the zip reading by the AI."
if (existsSync(README)) {
  let rm = readFileSync(README, 'utf8');
  const stamp = `<!-- VERSION -->\n# ${newStr}\n\n*Stamped ${today}. Previous readmes live in \`docs/archive/readme/\`.*\n`;
  rm = /^<!-- VERSION -->[\s\S]*?\n\n\*Stamped[^\n]*\n/.test(rm)
    ? rm.replace(/^<!-- VERSION -->[\s\S]*?\n\n\*Stamped[^\n]*\n/, stamp)
    : stamp + '\n' + rm;
  writeFileSync(README, rm);
  console.log(`  stamped   readme.md  (first line)`);
}

console.log(`\n  ${newStr} is live. Announce it FIRST in ZIPSTAMP.txt.\n`);
