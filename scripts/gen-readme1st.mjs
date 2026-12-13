#!/usr/bin/env node
// gen-readme1st.mjs — THE BOOT FILE WRITES ITSELF, OR IT LIES.
//
// readme1st.md is opened before anything else in a session. It states the
// version, what is open, and what was last touched. Every one of those three
// facts moves every close, and all three were hand-written when the file was
// added at 1.004.
//
// THAT IS THE EXACT SHAPE THAT ALREADY FAILED. `bx_router.md` is hand-written,
// hand-stamped, and read 1.002 inside a 1.004 artifact. `readme_claude.md` read
// a name from two eras back. A hand-carried boot file goes stale in SILENCE,
// and a boot file that is silently stale is worse than none: the session that
// reads it proceeds confidently from a wrong map and every answer inherits the
// error without a warning.
//
// SO NOTHING IN THE MACHINE REGIONS IS TYPED. Each derives from a producer that
// already exists, and each has exactly one (ru_08):
//
//   stamp   <- js/core/co_version.js        the version, always
//   open    <- todo_claude.md               mirrored, never duplicated
//   ledger  <- js/ hashes vs brain/fi/*.list  (the per-module rows)
//
// Prose outside the sentinels is hand-owned and this script never touches it.
//
//   node scripts/gen-readme1st.mjs            write
//   node scripts/gen-readme1st.mjs --check    report, write nothing
//
// ORDERING. This runs BEFORE gen-brain.mjs. brain/bx_files.list is the previous
// artifact's snapshot until gen-brain overwrites it; run this after and the
// drift is zero, silently, which is the failure this file exists to prevent.
// The script refuses to run if the snapshot already stamps the current version.

import { readFileSync, writeFileSync, readdirSync, statSync, existsSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, basename } from 'node:path';

const ROOT  = process.cwd();
const FILE  = join(ROOT, 'readme1st.md');
const SNAP  = join(ROOT, 'brain/bx_files.list');
const MAP   = join(ROOT, 'brain/bx_map.list');
const TODO  = join(ROOT, 'todo_claude.md');
const DRY   = process.argv.includes('--check');
// THE FIRST RUN IS THE ONE CASE THE ORDER GUARD CANNOT PASS. At the artifact
// where this file is introduced, gen-brain has already run, so the snapshot
// stamps the current version and drift is undecidable rather than zero. --seed
// says so in the ledger instead of printing a "nothing changed" it cannot know.
// It is not a bypass: it writes NO rows. Use it once, at 41005, and never again.
const SEED  = process.argv.includes('--seed');

const die = (m) => { console.log('  STOP  ' + m); process.exit(2); };

/* ── the version. one producer, read every run, never remembered ───────── */
const vsrc   = readFileSync(join(ROOT, 'js/core/co_version.js'), 'utf8');
const num    = (k) => Number((vsrc.match(new RegExp(`${k}\\s*=\\s*(\\d+)`)) || [])[1]);
const str    = (k) => (vsrc.match(new RegExp(`${k}\\s*=\\s*'([^']*)'`)) || [])[1] || '';
const era    = num('VERSION_ERA'), major = num('VERSION_MAJOR');
const serial = num('VERSION_SERIAL'), pad = num('VERSION_PAD');
const NAME   = str('VERSION_NAME'), STAGE = str('VERSION_STAGE'), DATE = str('VERSION_DATE');
const VER    = `${major}.${String(serial).padStart(pad, '0')}`;
const ORD    = era * 10 ** (pad + 1) + major * 10 ** pad + serial;

/* ── prefix -> folder, from the brain's own map. no second table ───────── */
const FOLDER = new Map();
if (existsSync(MAP)) {
  for (const L of readFileSync(MAP, 'utf8').split('\n')) {
    if (!L || L.startsWith('#')) continue;
    const c = L.split('|');
    if (c.length >= 6) FOLDER.set(c[0], c[5].trim().split(/\s+/)[0]);
  }
}
const prefixOf = (f) => (basename(f).split('_')[0] || 'misc');

/* ── the snapshot must be the PREVIOUS artifact's, or drift is a lie ───── */
if (!existsSync(SNAP)) die('brain/bx_files.list absent — no snapshot, no drift. Run gen-brain once first.');
const snapText  = readFileSync(SNAP, 'utf8');
const snapStamp = (snapText.match(/^#date\s+(\S+)\s+#version\s+(\S+)/m) || []);
if (snapStamp[2] === VER && !SEED) {
  die(`brain/bx_files.list already stamps ${VER} — gen-brain has run for this artifact, so drift would compute as zero and this file would ship a false "nothing changed". Run gen-readme1st BEFORE gen-brain.`);
}

const prev = new Map();

/* ── THE SNAPSHOT MOVED AND NOBODY TOLD THE LEDGER ────────────────────────
 *
 * brain/bx_files.list USED to hold one row per module:
 *
 *     module | path | lines | hash | exports | role        (6 columns)
 *
 * The brain was then sharded, and bx_files.list became an INDEX — one row per
 * SHARD, pointing at brain/fi/bx_fi_<pre>.list:
 *
 *     shard | fi/bx_fi_ai.list | 34 | 794 | js/debug/ai/  (5 columns)
 *
 * The loop below filtered on `c.length >= 6`, so every index row was skipped,
 * `prev` came out EMPTY, and an empty snapshot means every module on disk is
 * unseen — 593 NEW rows, every close, for four artifacts. 2,371 of them sit in
 * archive/readme1st/re_ledger_40997.md and 593 in re_ledger_40998.md.
 *
 * NOTHING THREW. The existence guard passed (the file was there). The version
 * guard passed (it stamped the previous artifact). The seal held. The gate was
 * green. readme1st.md — the FIRST file read in every session — announced that
 * the entire engine had been rewritten since the last close, and it was read
 * that way, at the top, before anything else.
 *
 * THE LESSON IS THE REFUSAL, NOT THE PARSE. Fixing the column count fixes this
 * instance. What fixes the CLASS is that a snapshot yielding zero rows is now a
 * hard stop: "nothing was known before" and "everything is new" are the same
 * bytes, and only one of them is ever true. A diff against an empty set is not
 * a diff and must never be reported as one.
 */
function loadSnapshot() {
  // current form: the per-module rows live in the shards
  const fi = join(ROOT, 'brain/fi');
  if (existsSync(fi)) {
    for (const n of readdirSync(fi).filter((f) => f.endsWith('.list'))) {
      for (const L of readFileSync(join(fi, n), 'utf8').split('\n')) {
        if (!L || L.startsWith('#')) continue;
        const c = L.split('|');
        if (c.length >= 4) prev.set(c[0], { hash: c[3], path: c[1], role: '' });
      }
    }
    if (prev.size) return `brain/fi/ — ${prev.size} module rows across the shards`;
  }
  // pre-shard form: one file, six columns, role included
  for (const L of snapText.split('\n')) {
    if (!L || L.startsWith('#')) continue;
    const c = L.split('|');
    if (c.length >= 6) prev.set(c[0], { hash: c[3], path: c[1], role: c[5] });
  }
  if (prev.size) return `brain/bx_files.list — ${prev.size} module rows`;

  die('THE SNAPSHOT YIELDED ZERO MODULE ROWS. Neither brain/fi/*.list nor\n'
    + '  brain/bx_files.list parsed into anything. An empty snapshot makes every\n'
    + '  module read as NEW, which is what shipped for four artifacts. Refusing\n'
    + '  rather than reporting a diff against nothing. If the row format moved\n'
    + '  again, teach loadSnapshot() the new shape — do not widen the filter.');
}

console.log(`  snapshot  ${loadSnapshot()}`);

// ROLES COME FROM WHEREVER THE SNAPSHOT IS NOT. The shards dropped the role
// column on purpose ("ROLE IS NOT HERE: roles live in ondemand/bx_ro_*.list"),
// so a GONE row — the one kind whose role cannot be read off disk, because the
// file is gone — falls back to the on-demand list when it exists.
const RO = join(ROOT, 'ondemand');
if (existsSync(RO)) {
  for (const n of readdirSync(RO).filter((f) => /^bx_ro_.*\.list$/.test(f))) {
    for (const L of readFileSync(join(RO, n), 'utf8').split('\n')) {
      if (!L || L.startsWith('#')) continue;
      const c = L.split('|');
      if (c.length >= 2 && prev.has(c[0])) prev.get(c[0]).role = c[c.length - 1];
    }
  }
}

/* ── walk js/ and hash exactly as gen-brain does, or the compare is noise ─ */
function walk(dir, out = []) {
  let e; try { e = readdirSync(dir); } catch { return out; }
  for (const n of e.sort()) {
    if (n.startsWith('.') || n === 'node_modules') continue;
    const p = join(dir, n);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (n.endsWith('.js')) out.push(p);
  }
  return out;
}
const now = new Map();
for (const p of walk('js')) {
  const raw = readFileSync(p, 'utf8');
  now.set(basename(p), {
    hash: createHash('sha1').update(raw).digest('hex').slice(0, 4),
    path: p.slice(0, p.lastIndexOf('/') + 1),
    role: ((raw.match(/@role:\s*(.+)/) || [])[1] || '').trim(),
  });
}

const rows = [];
const push = (kind, name, rec) => {
  const pre  = prefixOf(name);
  const ptr  = (rec.path || FOLDER.get(pre) || '') + (kind === 'GONE' ? '' : name);
  const why  = (rec.role || '').replace(/\|/g, '/').split(/[.—-]\s/)[0].slice(0, 96) || '(no @role)';
  rows.push(`| ${DATE} | ${ORD} | ${kind} | \`${pre}\` | \`${ptr}\` | ${why} |`);
};
if (!SEED) {
  for (const [n, r] of now) if (!prev.has(n)) push('NEW', n, r);
  for (const [n, r] of now) if (prev.has(n) && prev.get(n).hash !== r.hash) push('EDIT', n, r);
  for (const [n, r] of prev) if (!now.has(n)) push('GONE', n, r);
}
rows.sort();

/* ── OPEN mirrors todo_claude.md. it is not a second copy ─────────────── */
let open = [];
if (existsSync(TODO)) {
  const t = readFileSync(TODO, 'utf8');
  const sec = t.split(/^##\s+Next, in order\s*$/m)[1] || '';
  for (const m of (sec.split(/^##\s/m)[0] || '').matchAll(/^\d+\.\s+(.+(?:\n\s{3,}.+)*)/gm)) {
    open.push(m[1].replace(/\s*\n\s+/g, ' ').trim());
  }
}

/* ── THE CARRY. the one hand-set fact, and the reason it is worth one ──────
 * An open item that is re-read every session is not being worked, it is being
 * admired. The carry names the item once, names where its argument lives, names
 * which brain shards it touches, and then holds until the item is gone. The
 * next session picks it up and starts fixing instead of re-deciding.
 *
 * FRESHNESS IS DECIDED, NOT ASSUMED. The docs pointer is only trustworthy if the
 * folder was actually opened recently — a pointer into a folder nobody has read
 * for six ordinals is a guess wearing a path. `opened <ordinal>` settles it and
 * the generator prints the verdict rather than leaving the reader to judge. */
const CARRY_RE = /#CARRY\s+item\s+(\d+)\s*·\s*docs\s+(\S+)\s*·\s*shards\s+(\S+)\s*·\s*opened\s+([^\s`]+)/;
let carryBody;
{
  const m = existsSync(TODO) ? readFileSync(TODO, 'utf8').match(CARRY_RE) : null;
  if (!m) {
    carryBody = '*No `#CARRY` line in `todo_claude.md`. Nothing is picked. Pick one before working, or the session re-reads the whole list.*';
  } else {
    const [, item, docs, shards, opened] = m;
    const n = Number(item);
    // The todo's items carry their own bold. Wrapping them in more bold nests
    // it and markdown renders the asterisks literally — caught on first render.
    const title = (open[n - 1] || `(item ${item} is not in the todo's ordered list — the carry points at nothing)`).replace(/\*\*/g, '');
    const op = Number(opened);
    const fresh = !Number.isFinite(op)
      ? '**UNVERIFIED — never confirmed.** Open the docs folder once, stamp the ordinal into the `#CARRY` line, then work.'
      : op >= ORD - 1
        ? `**REAL — opened at ${op}, current is ${ORD}.** The connection holds. Do not re-read the folder; start fixing.`
        : `**UNVERIFIED — last opened at ${op}, current is ${ORD}.** ${ORD - op} ordinals stale. Open it once and restamp before trusting the pointer.`;
    const sh = shards.split(',').map(x => x.trim()).filter(Boolean);
    const rows = sh.map(p => `| \`${p}\` | \`brain/fn/bx_fn_${p}.list\` | \`${FOLDER.get(p) || '(prefix not in bx_map.list)'}\` |`);
    carryBody =
`**Item ${item}** · ${title}

${fresh}

| shard | load | folder |
|---|---|---|
${rows.join('\n')}

**Docs:** \`${docs}\`

Load these shards and nothing else. The rest of the brain is not relevant to this
item and reading it only makes the item harder to find.`;
  }
}

/* ── the seal. append-only is only a rule until something can check it ─── */
const seal = (s) => createHash('sha1').update(s).digest('hex').slice(0, 12);

const old = existsSync(FILE) ? readFileSync(FILE, 'utf8') : null;
if (!old) die('readme1st.md absent — this generator maintains the machine regions of an existing file, it does not invent the prose.');

const region = (text, tag) => {
  const a = text.indexOf(`<!--gen:${tag}-->`), b = text.indexOf(`<!--/gen:${tag}-->`);
  if (a < 0 || b < 0) die(`readme1st.md has no <!--gen:${tag}--> region — the sentinels are the contract.`);
  return { a: a + `<!--gen:${tag}-->`.length, b };
};
const swap = (text, tag, body) => {
  const { a, b } = region(text, tag);
  return text.slice(0, a) + '\n' + body + '\n' + text.slice(b);
};

/* ── ledger: verify the seal, then APPEND ABOVE. never rewrite a row ───── */
const led = region(old, 'ledger');
const ledBody = old.slice(led.a, led.b).trim();
const kept = ledBody.split('\n').filter(L => L.startsWith('| 2'));
const declared = (old.match(/#seal\s+([0-9a-f]{12})/) || [])[1];
if (declared && declared !== seal(kept.join('\n'))) {
  die(`ledger seal mismatch — rows below the head were edited by hand. An append-only record with a rewritten row is unrecoverable; restore from the previous artifact, do not patch.`);
}

/* ru_03: the ledger is capped by ordinal span, and the overflow is ARCHIVED.
 * An unbounded boot file defeats the reason the boot file exists. Twelve
 * ordinals of history is two eras of context at this cadence. */
const SPAN = 12;
const ordOf = (L) => Number(L.split('|')[2]);
const floorOrd = ORD - SPAN;
const overflow = kept.filter(L => ordOf(L) < floorOrd);
const live     = kept.filter(L => ordOf(L) >= floorOrd);
if (overflow.length && !DRY) {
  const dir = join(ROOT, 'archive/readme1st');
  mkdirSync(dir, { recursive: true });
  const f = join(dir, `re_ledger_${floorOrd}.md`);
  writeFileSync(f, (existsSync(f) ? readFileSync(f, 'utf8') : `# readme1st ledger — ordinals below ${floorOrd}\n\n| date | ord | kind | pre | pointer | edit |\n|---|---|---|---|---|---|\n`) + overflow.join('\n') + '\n');
  console.log(`  archived ${overflow.length} row(s) -> archive/readme1st/re_ledger_${floorOrd}.md`);
}

// THE SEAL MUST COVER EXACTLY WHAT THE NEXT RUN WILL READ BACK. Caught on this
// script's own first run: the empty-ledger row was written into the file but the
// seal was taken over the empty row list, so run two would have read one row,
// hashed a different string, and refused with "edited by hand" against a file no
// hand had touched. A gate that accuses the innocent gets muted (ru_06).
const allRows = [...rows, ...live];
if (!allRows.length) allRows.push(
  `| ${DATE} | ${ORD} | ${SEED ? 'SEED' : 'NONE'} | \`—\` | \`—\` | ${SEED ? 'ledger opened here; drift before this ordinal is undecidable and is not claimed' : 'no module changed since the last snapshot'} |`);
/* → gen-readme1st.md#rowcap
 * THE SPAN CAPPED DEPTH AND NOTHING CAPPED WIDTH.
 *
 * SPAN = 12 bounds how many ORDINALS of history survive. It says nothing about
 * how many rows ONE ordinal may write, and a busy session writes one row per
 * changed module. Ordinal 41008 put 22 rows and 836 tokens into this file —
 * every one of them inside the span, every one of them legal, and together
 * they carried readme1st.md to 2,471 tokens against a 1,700 budget.
 *
 * The budget's own stated reason was "grows only with the ledger, which is
 * span-capped". That sentence was true and still wrong: the ledger was capped
 * on the axis that was not growing.
 *
 * ROWS caps the other axis. The overflow goes to the SAME archive file the
 * span overflow uses — ru_03, maximum is orphanage, and a boot file that
 * silently forgot a row would be worse than one that is too long.
 *
 * NEWEST FIRST, so the cap drops the oldest. allRows is [this run, ...live]
 * and live is already newest-first, so a plain slice is the right end.
 *
 * NINE IS NOT A ROUND NUMBER, IT IS THE ONE THAT FITS. The non-ledger body —
 * stamp, WHY, THE ORDER, OPEN, CARRY, CLOSE — is 1,318 tokens of the 1,700
 * budget on its own, so the ledger gets what is left and no more. Raising the
 * number means raising the budget, and the budget sum has 78 tokens spare
 * across the whole boot tier: that is a ruling, not a generator change. */
const ROWS = 8;
const shown   = allRows.slice(0, ROWS);
const spilled = allRows.slice(ROWS);
if (spilled.length && !DRY) {
  const dir = join(ROOT, 'archive/readme1st');
  mkdirSync(dir, { recursive: true });
  const f = join(dir, `re_ledger_${floorOrd}.md`);
  writeFileSync(f, (existsSync(f) ? readFileSync(f, 'utf8') : `# readme1st ledger — ordinals below ${floorOrd}\n\n| date | ord | kind | pre | pointer | edit |\n|---|---|---|---|---|---|\n`) + spilled.join('\n') + '\n');
  console.log(`  row cap ${ROWS} — archived ${spilled.length} row(s) -> archive/readme1st/re_ledger_${floorOrd}.md`);
}

const HEAD = '| date | ord | kind | pre | pointer | edit |\n|---|---|---|---|---|---|';
const ledgerBody = HEAD + '\n' + shown.join('\n');

/* ── stamp ─────────────────────────────────────────────────────────────── */
const stampBody =
`\`#READ1ST ${DATE}  #name ${NAME}  #version ${VER}  #ordinal ${ORD}  #era ${era}  #stage ${STAGE}\`
\`#COUNTS  open ${open.length}  edits ${rows.length}  ledger ${shown.length}  #seal ${seal(shown.join('\n'))}\`
\`#READ    1 readme1st.md  2 brain/bx_router.md  3 whatever the router names\`
\`#SOURCE  stamp js/core/co_version.js  open todo_claude.md  ledger brain/bx_files.list\`
\`#WRITER  scripts/gen-readme1st.mjs  #GATE scripts/check-readme1st.mjs  #ORDER before gen-brain.mjs\``;

/* ── open ──────────────────────────────────────────────────────────────── */
const openBody = open.length
  ? open.map((t, i) => `${i + 1}. ${t}`).join('\n')
  : '*Nothing open. `todo_claude.md` lists no ordered work. That is a valid state and is not padded.*';

let out = old;
out = swap(out, 'stamp',  stampBody);
out = swap(out, 'open',   openBody);
out = swap(out, 'carry',  carryBody);
out = swap(out, 'ledger', ledgerBody);

if (DRY) {
  console.log(`  CHECK  ${VER} · ordinal ${ORD} · ${open.length} open · ${rows.length} new row(s) · ledger ${shown.length}`);
  console.log(out === old ? '  CHECK  no change' : '  CHECK  would rewrite readme1st.md');
  process.exit(0);
}
writeFileSync(FILE, out);
console.log(`  wrote readme1st.md — ${VER} · ordinal ${ORD} · ${open.length} open · +${rows.length} row(s) · ledger ${shown.length} · ~${Math.round(out.length / 3.42)} tok`);
