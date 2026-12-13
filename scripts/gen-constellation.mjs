/**
 * scripts/gen-constellation.mjs
 *
 * ═══ ONE VERSION ACROSS EVERY REPOSITORY ═════════════════════════════════
 *
 *   node scripts/gen-constellation.mjs                write into this repo
 *   node scripts/gen-constellation.mjs --repo ../docs write into a sibling
 *   node scripts/gen-constellation.mjs --all ..       write into every repo
 *                                                     found beside this one
 *
 * WHAT IT WRITES, into each repo root:
 *   VERSION.txt   the ordinal, plain text, readable by anything
 *   index.html    the human door — what this repo is, what it is not
 *   INDEX.md      the AI door — the same facts as a list, no markup to parse
 *
 * ═══ WHY ONE ORDINAL AND NOT EIGHT ═══════════════════════════════════════
 *
 * Because the failure this prevents is not "which version is the docs repo".
 * It is a WORK 1.007 sitting beside a DOCS 1.006 while both look correct.
 * Neither repo is wrong; the PAIR is wrong, and a pair has no owner unless
 * something declares one.
 *
 * So the ordinal belongs to the constellation, not to any member of it. All
 * repos bump together or none do. A repo whose VERSION.txt disagrees with
 * its siblings is not "behind" — it is UNPAIRED, and any gate result quoting
 * both is void.
 *
 * ═══ WHY BOTH AN HTML AND AN MD ══════════════════════════════════════════
 *
 * A human opening a repository wants a page. A model opening a repository
 * wants a list and pays real tokens for every angle bracket around it.
 * Serving one file to both means one of them is being charged for the
 * other's convenience.
 *
 * They are GENERATED FROM THE SAME SOURCE in the same pass, which is the
 * only thing that keeps them from becoming two truths. Neither is edited by
 * hand. If they ever disagree, this file is the bug.
 */
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const argOf = (f) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : null; };

// ── the version, read from the one source of truth ────────────────────────
function readVersion() {
  // co_version.js lives in the WORK repo. A sibling repo has no js/, so it
  // reads the value out of its own VERSION.txt instead — it never invents one.
  const vfile = join(HERE, 'js/core/co_version.js');
  if (!existsSync(vfile)) {
    const local = join(HERE, 'VERSION.txt');
    if (!existsSync(local)) {
      console.error('\n  NO VERSION SOURCE. This repo has no js/core/co_version.js and no');
      console.error('  VERSION.txt to fall back on. Run this from the WORK repo with');
      console.error('  --all, which writes every sibling from the one truth.\n');
      process.exit(1);
    }
    const t = readFileSync(local, 'utf8');
    const g = (k) => (t.match(new RegExp('^' + k + ':\\s*(.+)$', 'm')) || [])[1]?.trim();
    return { name: g('name'), era: +g('era'), major: 1, serial: +g('serial'),
             ordinal: +g('ordinal'), date: g('date'), string: g('version') };
  }
  const src = readFileSync(vfile, 'utf8');
  const num = (k) => Number((src.match(new RegExp(`${k}\\s*=\\s*(\\d+)`)) || [])[1]);
  const str = (k) => (src.match(new RegExp(`${k}\\s*=\\s*'([^']+)'`)) || [])[1];
  const name = str('VERSION_NAME'), era = num('VERSION_ERA');
  const major = num('VERSION_MAJOR'), serial = num('VERSION_SERIAL'), pad = num('VERSION_PAD');
  return {
    name, era, major, serial, date: str('VERSION_DATE'),
    string: `${name} ${major}.${String(serial).padStart(pad, '0')}`,
    ordinal: era * 10 ** (pad + 1) + major * 10 ** pad + serial,
  };
}

// ── the constellation: who exists, and what each one is for ───────────────
const MEMBERS = [
  { id: 'work',    title: 'Work',     holds: 'the runtime and the gates — index.html, styles.css, js/**.js, js/**.json, scripts/, tools/, brain/, docs/rules/' },
  { id: 'docs',    title: 'Docs',     holds: 'the prose — js/**.md at their original addresses, docs/ everything but rules, readme.md' },
  { id: 'brain',   title: 'Brain',    holds: 'the search index, the measurements and the generators' },
  { id: 'sandbox', title: 'Sandbox',  holds: 'experiments that must not reach a published tier' },
  { id: 'seasons', title: 'Seasons',  holds: 'time-bound content — holidays, events, special updates' },
  { id: 'movie',   title: 'Movie',    holds: 'the screenplay. PRIVATE. Never public, never mirrored.' },
  { id: 'series',  title: 'Series',   holds: 'the clip scripts, GENERATED from docs/thoughts — regenerated, never edited' },
  { id: 'youtube', title: 'YouTube',  holds: 'the channel — publishing surface' },
];

function repoIdOf(root) {
  const b = basename(root).toLowerCase();
  const hit = MEMBERS.find((m) => b === m.id || b.endsWith('-' + m.id));
  return hit ? hit.id : b;
}

function countFiles(root) {
  let n = 0, bytes = 0;
  const walk = (d) => {
    let ents; try { ents = readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of ents) {
      if (e.name === 'node_modules' || e.name === '.git') continue;
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else { n++; try { bytes += statSync(p).size; } catch { /* unreadable, not counted */ } }
    }
  };
  walk(root);
  return { n, kb: Math.round(bytes / 1024) };
}

// ── the three files ───────────────────────────────────────────────────────
function versionTxt(v, me, stats) {
  return [
    `version:  ${v.string}`,
    `name:     ${v.name}`,
    `era:      ${v.era}`,
    `serial:   ${v.serial}`,
    `ordinal:  ${v.ordinal}`,
    `date:     ${v.date}`,
    `repo:     ${me.id}`,
    `files:    ${stats.n}`,
    `kb:       ${stats.kb}`,
    '',
    'THE ORDINAL BELONGS TO THE CONSTELLATION, NOT TO THIS REPO.',
    'Every member carries this same ordinal. A member whose ordinal differs',
    'from its siblings is UNPAIRED — not behind — and any result quoting the',
    'pair is void until they are bumped together.',
    '',
    'members:',
    ...MEMBERS.map((m) => `  ${m.id}${m.id === me.id ? '   <- you are here' : ''}`),
    '',
  ].join('\n');
}

function indexMd(v, me, stats) {
  return [
    `# ${v.string} — ${me.title} repo`,
    '',
    `ordinal ${v.ordinal} · era ${v.era} · serial ${v.serial} · ${v.date}`,
    `${stats.n} files · ${stats.kb} kB`,
    '',
    '## This repo holds',
    '',
    me.holds,
    '',
    '## It does not hold',
    '',
    ...MEMBERS.filter((m) => m.id !== me.id).map((m) => `- **${m.title}** — ${m.holds}`),
    '',
    '## One address space',
    '',
    "A file's path is identical in whichever repo holds it. Overlay every",
    'member and you get the whole tree; open one and you get the tree with',
    'everything that is not its purpose absent. Nothing is renamed on the way',
    'out, so nothing has to be rewritten to find its way back.',
    '',
    '## One ordinal',
    '',
    `Every member is at ordinal ${v.ordinal}. They bump together. A member`,
    'whose ordinal differs is UNPAIRED, and a gate run across an unpaired set',
    'proves nothing about either side.',
    '',
    '## Generated',
    '',
    '`scripts/gen-constellation.mjs`, from `js/core/co_version.js`. This file',
    'and `index.html` are the same facts in two shapes and are written in the',
    'same pass. Editing either by hand is how one truth becomes two.',
    '',
  ].join('\n');
}

function indexHtml(v, me, stats) {
  const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const others = MEMBERS.filter((m) => m.id !== me.id)
    .map((m) => `      <li><b>${esc(m.title)}</b> — ${esc(m.holds)}</li>`).join('\n');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(v.string)} — ${esc(me.title)}</title>
<style>
  :root { color-scheme: dark; }
  body { margin:0; padding:2rem 1.25rem; background:#0d0f13; color:#d8dee9;
         font:16px/1.6 ui-monospace,SFMono-Regular,Menlo,monospace; }
  main { max-width:46rem; margin:0 auto; }
  h1 { font-size:1.5rem; margin:0 0 .25rem; color:#f0f4f8; }
  .ord { color:#7f8ea3; font-size:.85rem; margin-bottom:2rem; }
  h2 { font-size:.8rem; letter-spacing:.14em; text-transform:uppercase;
       color:#6ea8fe; margin:2.25rem 0 .6rem; }
  ul { padding-left:1.1rem; margin:0; }
  li { margin:.45rem 0; }
  b { color:#f0f4f8; font-weight:600; }
  p { margin:.6rem 0; }
  .holds { border-left:3px solid #6ea8fe; padding-left:1rem; color:#f0f4f8; }
  footer { margin-top:3rem; padding-top:1rem; border-top:1px solid #222831;
           color:#5c6a7d; font-size:.8rem; }
</style></head>
<body><main>
  <h1>${esc(v.string)} · ${esc(me.title)}</h1>
  <div class="ord">ordinal ${v.ordinal} &middot; era ${v.era} &middot; serial ${v.serial}
       &middot; ${esc(v.date)} &middot; ${stats.n} files &middot; ${stats.kb} kB</div>

  <h2>This repo holds</h2>
  <p class="holds">${esc(me.holds)}</p>

  <h2>It does not hold</h2>
  <ul>
${others}
  </ul>

  <h2>One address space</h2>
  <p>A file's path is identical in whichever repo holds it. Overlay every member
     and you get the whole tree; open one and you get the tree with everything
     that is not its purpose absent. Nothing is renamed on the way out, so
     nothing has to be rewritten to find its way back.</p>

  <h2>One ordinal</h2>
  <p>Every member is at ordinal ${v.ordinal}. They bump together. A member whose
     ordinal differs from its siblings is <b>unpaired</b> &mdash; not behind &mdash;
     and a gate run across an unpaired set proves nothing about either side.</p>

  <footer>Generated by scripts/gen-constellation.mjs from js/core/co_version.js.
    This page and INDEX.md are the same facts in two shapes, written in the same
    pass. Editing either by hand is how one truth becomes two.</footer>
</main></body></html>
`;
}

// ── write ─────────────────────────────────────────────────────────────────
function writeRepo(root, v) {
  const id = repoIdOf(root);
  const me = MEMBERS.find((m) => m.id === id) || { id, title: id, holds: 'undeclared — add it to MEMBERS in gen-constellation.mjs' };
  const stats = countFiles(root);
  writeFileSync(join(root, 'VERSION.txt'), versionTxt(v, me, stats));
  writeFileSync(join(root, 'INDEX.md'), indexMd(v, me, stats));
  writeFileSync(join(root, 'index-repo.html'), indexHtml(v, me, stats));
  console.log(`  ${id.padEnd(9)} ${String(stats.n).padStart(5)} files  ${String(stats.kb).padStart(6)} kB  -> VERSION.txt, INDEX.md, index-repo.html`);
  return me;
}

const v = readVersion();
console.log(`\n  ${v.string}   ordinal ${v.ordinal}\n`);

const all = argOf('--all');
const one = argOf('--repo');
const targets = all
  ? readdirSync(all, { withFileTypes: true })
      .filter((e) => e.isDirectory() && MEMBERS.some((m) => e.name.toLowerCase() === m.id || e.name.toLowerCase().endsWith('-' + m.id)))
      .map((e) => join(all, e.name))
  : [one || HERE];

const written = targets.map((t) => writeRepo(t, v));

const missing = MEMBERS.filter((m) => !written.some((w) => w.id === m.id));
if (all && missing.length) {
  console.log(`\n  NOT FOUND beside ${all}: ${missing.map((m) => m.id).join(', ')}`);
  console.log('  Declared members with no repo yet. Named, not built.');
}
console.log('');
