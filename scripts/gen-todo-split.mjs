#!/usr/bin/env node
/**
 * scripts/gen-todo-split.mjs — ONE TODO, ONE FILE.
 *
 * Explodes every multi-item `to_*.md` into one file per item, in the same
 * mirror folder it already lived in. The filename carries the problem, so a
 * directory listing IS the backlog — no file needs opening to know what is in
 * it, and "read me three todos" costs three small files instead of one large one.
 *
 * STATE LIVES IN THE FILENAME (the maildir pattern):
 *
 *   to_governor-knob-mismatch_2026-07-30.md        OPEN
 *   to_governor-knob-mismatch_2026-07-30.done.md   CLOSED
 *
 * Closing is a RENAME. That is the whole mechanism, and it is why the
 * append-only zombie problem cannot happen here: there is no stale `- [ ]`
 * left behind in a file nobody edits, because the item's only home is the file
 * whose name just changed. `.done.md` stays markdown so it still renders in
 * Acode and still greps.
 *
 * O.9 · Originals are MOVED to archive/, never deleted. Nothing is lost: every
 * exploded file names the source it came from, so the split is traceable in
 * both directions.
 *
 * ═══ TWO GRAMMARS, ONE SPLITTER (GG443) ═════════════════════════════════
 *
 * The original parser reads `- [ ]` checkboxes. `to_todo.md` has not used a
 * checkbox in weeks — it grew to 117 kB of `## SECTION` / `### ID · TITLE`
 * headings instead, and this script reported **"0 items from 0 files"** on
 * every run. Green, cheerful, and blind.
 *
 * Same family as every other bug this repo has paid for: nothing threw, the
 * exit code was 0, and the largest document in the project sat unsplittable
 * for a month because the tool that was supposed to split it could not see it.
 *
 * So a second parser was added rather than a second script. One splitter, two
 * grammars — two scripts would drift, and the day they disagreed nobody would
 * know which one had been run.
 *
 *   HEADING GRAMMAR
 *     ## <ID> · <SECTION TITLE>     a section -> becomes a FOLDER
 *     ### <ID> · <ITEM TITLE>       an item   -> becomes a FILE
 *
 * THE ID IS PRESERVED IN THE FILENAME. Other documents cite items by ID
 * ("filed as G.1", "see S.1") and a rename that dropped it would break every
 * one of those references silently, which is the exact damage this tool exists
 * to prevent.
 *
 * A `##` section with no `###` children is not a backlog — it is a law, a
 * preamble or a stamp. Those STAY in `to_todo.md`, which shrinks to the front
 * matter plus an index of where everything went.
 *
 *   node scripts/gen-todo-split.mjs            dry run — prints the plan
 *   node scripts/gen-todo-split.mjs --write    apply, and archive the originals
 *   node scripts/gen-todo-split.mjs --write --keep-source   apply, leave originals
 */
import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync, existsSync, renameSync } from 'node:fs';
import { join, relative, basename, dirname } from 'node:path';

const ROOT  = process.cwd();
const TODO  = join('docs', 'todo');
const ARG   = new Set(process.argv.slice(2));
const WRITE = ARG.has('--write');
const KEEP  = ARG.has('--keep-source');
const DATE  = new Date().toISOString().slice(0, 10);

// files that are not backlogs and must never be split
const EXEMPT = new Set(['to_index.md', 'to_done.md', 'to_tree.txt']);

function walk(dir, out = []) {
  for (const name of readdirSync(dir).sort()) {
    if (name.startsWith('.')) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (name.endsWith('.md') && !name.endsWith('.done.md') && !EXEMPT.has(name)) out.push(p);
  }
  return out;
}

/* ── one item per `- [ ]` / `- [x]`, plus its indented continuation ────── */
function parse(file) {
  const lines = readFileSync(file, 'utf8').split('\n');
  const items = [];
  let cur = null;
  for (const line of lines) {
    const m = line.match(/^\s*-\s*\[( |x|X)\]\s*(.+)$/);
    if (m) {
      if (cur) items.push(cur);
      cur = { done: m[1].toLowerCase() === 'x', title: m[2].trim(), body: [], open: true };
      continue;
    }
    /* \u2500\u2500 A TITLE IS A SENTENCE, NOT A LINE \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
     * Taking the first PHYSICAL line as the title cuts wherever the author's
     * editor happened to wrap. 167 of 282 split files opened mid-sentence
     * because of it, and some cut an inline span in half \u2014 one file's H1
     * ends `~~dangling` and its body starts `imports~~`. Nothing was lost,
     * but the seam was in the wrong place, which is its own kind of damage:
     * every one of those titles is a lie about where the thought ends.
     *
     * So the title keeps absorbing wrapped lines while it is plainly
     * unfinished \u2014 the next line starts lowercase, or the title has an odd
     * number of ~~ or ` and is mid-span. A line that starts a capital or a
     * markdown construct is a new thought, and the title closes.
     */
    if (cur && cur.open && /^\s+\S/.test(line)) {
      const t = cur.title;
      const odd = (str, tok) => (str.split(tok).length - 1) % 2 === 1;
      const midSpan = odd(t, '~~') || odd(t, '`');
      const DONE = /[.?!]["'\)\]]?\s*$/;            // the sentence has LANDED, at the end
      const listy = /^\s*[\u00b7\u2022*+\-]\s/.test(line);   // a bullet is a new thought
      const contd = !listy && (/^\s*[a-z(\[`]/.test(line) || /[\u2014\u2013,;:-]$/.test(t));
      // A finished title absorbs nothing more, however the next line starts.
      if (!midSpan && DONE.test(t)) { cur.open = false; }
      else if (midSpan || contd) {
        // Absorb only as far as the END OF THE SENTENCE. The first cut of this
        // stopped at end-of-LINE instead, and because every wrapped line after
        // it also began lowercase, the title ate the entire body. A rule that
        // fixes a seam must not simply move it to the other extreme.
        const indent = (line.match(/^\s*/) || [''])[0];
        const rest = line.trim();
        const hit = rest.match(/^(.*?[.?!])(\s+)(\S.*)$/);
        if (hit && !midSpan) {
          cur.title = (t + ' ' + hit[1]).replace(/\s+/g, ' ');
          cur.body.push((indent + hit[3]).replace(/^\s{0,4}/, ''));
          cur.open = false;
        } else {
          cur.title = (t + ' ' + rest).replace(/\s+/g, ' ');
        }
        continue;
      } else cur.open = false;
    }
    if (cur) {
      cur.open = false;
      if (/^\s+\S/.test(line)) { cur.body.push(line.replace(/^\s{0,4}/, '')); continue; }
      if (line.trim() === '') { cur.body.push(''); continue; }
      items.push(cur); cur = null;
    }
  }
  if (cur) items.push(cur);
  // trailing blank lines are noise, not description
  for (const it of items) while (it.body.length && !it.body[it.body.length - 1].trim()) it.body.pop();
  return items;
}

/* ── the filename IS the index, so the slug carries the problem ────────── */
function slugify(title) {
  // The filename IS the index, so readability beats brevity. No stopword
  // stripping: it turned "has to stay current or the archive becomes a pile"
  // into "has-stay-current-or-archive-becomes-pile", which reads as noise.
  // Truncate on a word boundary instead, and never mid-word.
  const words = title
    // THE BASENAME IS THE MOST IDENTIFYING WORD IN THE WHOLE TITLE.
    // Dropping backticked spans wholesale contradicted the line above: when a
    // todo OPENS with the file it is about, the slug lost it and the filename
    // began mid-sentence — to_is-now-the-largest-file-in-at-30-724-tokens.
    // Keep the stem, drop the directory and the extension.
    .replace(/`([^`]*)`/g, (_, s) => ' ' + (s.split('/').pop() || '').replace(/\.\w+$/, '') + ' ')
    .replace(/\*\*/g, '')
    .replace(/[^A-Za-z0-9 ]+/g, ' ')
    .trim().toLowerCase()
    .split(/\s+/).filter(Boolean);
  const out = [];
  let len = 0;
  for (const w of words) {
    if (len + w.length + 1 > 56) break;
    out.push(w); len += w.length + 1;
  }
  return (out.join('-') || 'untitled');
}

/* ── GRAMMAR 2 · `### ID · TITLE` under `## ID · SECTION` ──────────────── */
const SEC = /^##\s+(.+?)\s*$/;
const ITEM = /^###\s+(.+?)\s*$/;

/** `C.1 · THE CEILING IS A GUESS` -> { id:'C.1', title:'THE CEILING IS A GUESS' } */
function splitId(raw) {
  const t = raw.replace(/\*\*/g, '').trim();
  const m = t.match(/^([A-Z][A-Z0-9]*(?:[.\-][A-Z0-9]+)*)\s*[·:\-\u2014]\s*(.+)$/);
  return m ? { id: m[1], title: m[2].trim() } : { id: null, title: t };
}

function parseHeadings(file) {
  const lines = readFileSync(file, 'utf8').split('\n');
  const sections = [];
  let sec = null, item = null;
  const closeItem = () => {
    if (!item) return;
    while (item.body.length && !item.body[item.body.length - 1].trim()) item.body.pop();
    sec.items.push(item); item = null;
  };
  for (const line of lines) {
    const ms = line.match(SEC);
    if (ms) { closeItem(); const d = splitId(ms[1]);
      sec = { id: d.id, title: d.title, raw: ms[1], items: [], head: [] }; sections.push(sec); continue; }
    if (!sec) continue;
    const mi = line.match(ITEM);
    if (mi) { closeItem(); const d = splitId(mi[1]);
      // A heading that ANNOUNCES its own closure is closed. `## W.0 · CLOSED
      // 2026-07-28` and `### X · DONE` both mean the same thing and both
      // predate this parser, so both are honoured rather than re-opened.
      item = { id: d.id, title: d.title, body: [],
               done: /\bCLOSED\b|\bDONE\b|\bSHIPPED\b/.test(d.title) }; continue; }
    (item ? item.body : sec.head).push(line);
  }
  closeItem();
  return sections;
}

const files = walk(TODO);
const plan = [];
const taken = new Set();
let nOpen = 0, nDone = 0, collisions = 0;

/* ── HEADING-STYLE SOURCES GO FIRST ────────────────────────────────────── */
const rewrites = [];
for (const src of files) {
  if (parse(src).length) continue;                 // checkbox file, handled below
  const sections = parseHeadings(src);
  if (!sections.some(s2 => s2.items.length)) continue;
  for (const sc of sections) {
    // A SECTION WITH NO `###` CHILDREN IS NOT AUTOMATICALLY A LAW.
    // The first cut assumed it was, and left 26 `W.*` sections sitting in the
    // file — each one a single todo written at section level, with a body and
    // no sub-items. They are backlog, they were classified as preamble, and
    // the split silently did half its job.
    //
    // The distinguishing mark is the ID. `## W.COLL-BROAD · THE BODY BROAD
    // PHASE IS O(N²)` carries one and is an item. `## H.6 IS LAW HERE TOO`
    // carries none and is a law. So: ID and no children -> ONE file, grouped
    // by the ID's family so twenty-six of them do not become twenty-six
    // one-file folders.
    if (!sc.items.length) {
      if (!sc.id) continue;                              // a genuine law — stays
      sc.items = [{ id: sc.id, title: sc.title, body: sc.head,
                    done: /\bCLOSED\b|\bDONE\b|\bFIXED\b|\bSHIPPED\b/.test(sc.title) }];
      sc.solo = true;
    }
    // FOLDER NAMES ARE SHORT ON PURPOSE. The first cut used the full section
    // title and produced `the-egress-the-work-must-be-able-to-leave-the-device/`
    // — a path so long it wraps in every mobile file listing, which defeats
    // the whole point of the filename being the index. ID plus three words.
    const STOP = new Set(['the', 'a', 'an', 'of', 'and', 'is', 'that', 'are', 'not', 'as', 'it', 'its', 'to']);
    const words = slugify(sc.title).split('-').filter(w => !STOP.has(w));
    let short = '', taken2 = [];
    for (const w of words) { if ((short + w).length > 22) break; taken2.push(w); short = taken2.join('-'); }
    short = short || 'misc';
    // Solo sections group by ID FAMILY (`W.COLL-BROAD` -> `W-findings/`) so a
    // family of twenty-six does not become twenty-six folders of one file.
    const family = (sc.id || '').split(/[.\-]/)[0];
    const folder = sc.solo
      ? join(dirname(src), `${family}-findings`)
      : join(dirname(src), (sc.id ? sc.id.replace(/[^A-Za-z0-9]/g, '') + '-' : '') + short);
    for (const it of sc.items) {
      const idPart = it.id ? it.id.replace(/[^A-Za-z0-9.]/g, '') + '_' : '';
      let slug = slugify(it.title);
      let name = `to_${idPart}${slug}_${DATE}${it.done ? '.done' : ''}.md`;
      let key = join(folder, name); let n = 2;
      while (taken.has(key) || existsSync(key)) {
        name = `to_${idPart}${slug}-${n}_${DATE}${it.done ? '.done' : ''}.md`;
        key = join(folder, name); n++; collisions++;
      }
      taken.add(key); it.done ? nDone++ : nOpen++;
      const body = [
        `# ${it.id ? it.id + ' · ' : ''}${it.title}`, '',
        `*section \`${sc.raw.replace(/\*\*/g, '')}\` · opened ${DATE} · split from \`${relative(ROOT, src)}\`*`, '',
        ...it.body, '', '---', '', '## verdict', '',
        '*Filled at close, then rename this file so it ends in .done.md*', '',
      ].join('\n');
      plan.push({ path: key, text: body + '\n', src, heading: true, id: it.id, section: sc.raw });
    }
  }
  // THE SOURCE IS REWRITTEN, NOT ARCHIVED, for heading files. `to_todo.md` is
  // cited by name across the repo and by the boot ritual; moving it would
  // break those. It shrinks instead: the front matter and every law-only
  // section stay, and an index of where the items went replaces them.
  rewrites.push({ src, sections });
}

for (const src of files) {
  const items = parse(src);
  if (items.length === 0) continue;
  for (const it of items) {
    const dir = dirname(src);
    let slug = slugify(it.title);
    let name = `to_${slug}_${DATE}${it.done ? '.done' : ''}.md`;
    let key = join(dir, name);
    let n = 2;
    while (taken.has(key) || existsSync(key)) {
      name = `to_${slug}-${n}_${DATE}${it.done ? '.done' : ''}.md`;
      key = join(dir, name); n++; collisions++;
    }
    taken.add(key);
    it.done ? nDone++ : nOpen++;

    const body = [];
    body.push(`# ${it.title.replace(/\*\*/g, '')}`);
    body.push('');
    body.push(`*opened ${DATE} · split from \`${relative(ROOT, src)}\`*`);
    body.push('');
    if (it.body.length) { body.push(...it.body); body.push(''); }
    body.push('---');
    body.push('');
    body.push('## verdict');
    body.push('');
    body.push('*Filled at close, then rename this file so it ends in .done.md*');
  body.push('*(no backticks above: a backticked token is read as a destination path by the index)*');
    body.push('*Two values only: **HELD** or **REVERSED** — nr_05 C.8.*');
    body.push('');
    plan.push({ path: key, text: body.join('\n') + '\n', src });
  }
}

/* ── report ───────────────────────────────────────────────────────────── */
const bySrc = new Map();
for (const p of plan) bySrc.set(p.src, (bySrc.get(p.src) || 0) + 1);

console.log(`${WRITE ? 'SPLITTING' : 'DRY RUN'} — ${plan.length} item(s) from ${bySrc.size} file(s)`);
console.log(`  ${nOpen} open · ${nDone} already done · ${collisions} name collision(s) resolved`);
console.log('');
for (const [src, n] of [...bySrc].sort((a, b) => b[1] - a[1]).slice(0, 8)) {
  console.log(`  ${String(n).padStart(3)}  ${relative(ROOT, src)}`);
}
if (bySrc.size > 8) console.log(`  … ${bySrc.size - 8} more file(s)`);
console.log('');
console.log('  sample names:');
for (const p of plan.slice(0, 5)) console.log(`    ${relative(ROOT, p.path)}`);

if (!WRITE) {
  console.log('\n  nothing written. add --write to apply.');
  process.exit(0);
}

/* ── apply ────────────────────────────────────────────────────────────── */
for (const p of plan) {
  mkdirSync(dirname(p.path), { recursive: true });
  writeFileSync(p.path, p.text);
}
console.log(`\n  wrote ${plan.length} file(s)`);

/* ── THE HEADING SOURCE SHRINKS, IT DOES NOT MOVE ──────────────────────── */
// `to_todo.md` is named by the boot ritual, by CLAUDE.md and by a dozen other
// documents. Archiving it the way a checkbox source is archived would break
// every one of those references at once. So it is rewritten in place: the
// front matter and every law-only section stay, and the exploded sections are
// replaced by an index of where their items went.
const rewrittenSrcs = new Set();
for (const rw of rewrites) {
  const raw = readFileSync(rw.src, 'utf8').split('\n');
  // front matter = everything before the first `##`
  const firstSec = raw.findIndex((l) => SEC.test(l));
  const out = raw.slice(0, firstSec < 0 ? raw.length : firstSec);
  const moved = [];
  for (const sc of rw.sections) {
    if (!sc.items.length && !sc.id) {
      out.push(`## ${sc.raw}`, ...sc.head);          // a genuine law — kept verbatim
      continue;
    }
    if (sc.solo) {
      const fam = (sc.id || '').split(/[.\-]/)[0];
      moved.push({ raw: sc.raw, n: 1, folder: `${fam}-findings` });
      continue;
    }
    const STOP2 = new Set(['the','a','an','of','and','is','that','are','not','as','it','its','to']);
    const ws = slugify(sc.title).split('-').filter(w => !STOP2.has(w));
    let sh = '', acc = [];
    for (const w of ws) { if ((sh + w).length > 22) break; acc.push(w); sh = acc.join('-'); }
    moved.push({ raw: sc.raw, n: sc.items.length,
      folder: (sc.id ? sc.id.replace(/[^A-Za-z0-9]/g, '') + '-' : '') + (sh || 'misc') });
  }
  out.push('', '---', '', '## WHERE THE ITEMS WENT',
    '', `*split ${DATE} by \`scripts/gen-todo-split.mjs\`. One item, one file —`,
    `the filename IS the backlog, so a directory listing needs no opening.*`,
    '', '| section | items | folder |', '|---|---:|---|');
  for (const m of moved) out.push(`| ${m.raw.replace(/\|/g, '\\|')} | ${m.n} | \`docs/todo/${m.folder}/\` |`);
  out.push('', '**Sections above with no folder are LAWS, not backlogs.** They have no',
    'items to explode and stay here on purpose.', '');
  writeFileSync(rw.src, out.join('\n'));
  rewrittenSrcs.add(rw.src);
  console.log(`  rewrote ${relative(ROOT, rw.src)} — ${moved.length} section(s) moved out, front matter and laws kept`);
}

if (KEEP) {
  console.log('  --keep-source: originals left in place (they will double-count in the index)');
} else {
  // O.9 — MOVED, never deleted
  const bin = join('archive', '2026', `${DATE}_todo-preSplit`);
  let moved = 0;
  for (const src of bySrc.keys()) {
    if (rewrittenSrcs.has(src)) continue;      // rewritten in place, not moved
    const dest = join(bin, relative(TODO, src));
    mkdirSync(dirname(dest), { recursive: true });
    renameSync(src, dest);
    moved++;
  }
  // REPORT WHAT HAPPENED, NOT WHAT WAS PLANNED. The first cut printed
  // `bySrc.size` here and cheerfully announced archiving one file that the
  // guard above had just skipped. Nothing was lost — but a tool that
  // misreports its own actions is the one thing this repo cannot afford.
  if (moved) console.log(`  archived ${moved} original file(s) -> ${bin}`);
  if (rewrittenSrcs.size) console.log(`  ${rewrittenSrcs.size} heading source(s) rewritten in place, not archived`);
}
console.log('  now run:  node scripts/gen-todo-index.mjs');
