#!/usr/bin/env node
/**
 * scripts/find-orphans.mjs
 * THE ORPHANAGE REGISTER — every file nothing points at.
 *
 * LAW. Nothing in this repository is ever deleted. A file that has stopped
 * being reachable is an ORPHAN, and an orphan goes to `archive/`, where it
 * stays. This script only ever REPORTS. It moves nothing and removes nothing.
 *
 * COST. One pass over the tree plus a reachability walk from the entry
 * points. Sub-second on the whole repo.
 *
 * MECHANISM. Entry points are `index.html`'s module scripts. From there it
 * follows every static `import ... from '...'` and every dynamic `import(...)`
 * transitively. Anything under `js/` never reached is a JS orphan. JSON is
 * checked against the panel manifest and against every string literal in the
 * code. Markdown is checked against the router and against links in other docs.
 *
 * TRAP. Reachability is STATIC. A file loaded by a computed path — a template
 * string, a name built at runtime — will look unreachable and is not. Every
 * finding is a CANDIDATE for a human to confirm, never a verdict.
 *
 * TEST. Anything this reports should be openable and explainable. If you
 * cannot say why a file is here, that is the finding, not the file.
 *
 * Usage:  node scripts/find-orphans.mjs
 */
import { readdirSync, statSync, readFileSync, existsSync } from 'node:fs';
import { join, relative, dirname, resolve } from 'node:path';

const ROOT = process.cwd();
const SKIP = new Set(['node_modules', '.git', 'archive', 'SDocs']);

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    let st; try { st = statSync(p); } catch { continue; }
    if (st.isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}

const all = walk(ROOT);
const rel = (p) => relative(ROOT, p).split('\\').join('/');
const allRel = new Set(all.map(rel));

// ── JS reachability ───────────────────────────────────────────────────────
const IMPORT_RE = /(?:^|\s)(?:import\s[^'"]*?from\s*|import\s*|export\s[^'"]*?from\s*)['"]([^'"]+)['"]/g;
const DYN_RE    = /import\s*\(\s*['"]([^'"]+)['"]\s*\)/g;

const entries = [];
if (existsSync(join(ROOT, 'index.html'))) {
  const html = readFileSync(join(ROOT, 'index.html'), 'utf8');
  for (const m of html.matchAll(/<script[^>]*src=["']([^"']+)["']/g)) {
    const p = m[1].replace(/^\.\//, '');
    if (p.endsWith('.js')) entries.push(p);
  }
}
if (!entries.length && existsSync(join(ROOT, 'js/main.js'))) entries.push('js/main.js');

const reached = new Set();
const queue = [...entries];
while (queue.length) {
  const cur = queue.shift();
  if (reached.has(cur)) continue;
  reached.add(cur);
  const abs = join(ROOT, cur);
  if (!existsSync(abs)) continue;
  let src; try { src = readFileSync(abs, 'utf8'); } catch { continue; }
  const specs = [...src.matchAll(IMPORT_RE), ...src.matchAll(DYN_RE)].map(m => m[1]);
  for (const spec of specs) {
    if (!spec.startsWith('.')) continue;
    let target = rel(resolve(dirname(abs), spec));
    if (!allRel.has(target) && allRel.has(target + '.js')) target += '.js';
    if (allRel.has(target)) queue.push(target);
  }
}

// ── String-literal references (json, assets, panel configs) ───────────────
const codeBlob = all.filter(p => /\.(js|mjs|html|json)$/.test(p))
                    .map(p => { try { return readFileSync(p, 'utf8'); } catch { return ''; } })
                    .join('\n');
const docBlob  = all.filter(p => /\.md$/.test(p))
                    .map(p => { try { return readFileSync(p, 'utf8'); } catch { return ''; } })
                    .join('\n');
const routerTxt = existsSync(join(ROOT, 'AiTokenSetup/tokenRouter.txt'))
  ? readFileSync(join(ROOT, 'AiTokenSetup/tokenRouter.txt'), 'utf8') : '';

const base = (p) => p.split('/').pop();
const namedIn = (blob, p) => blob.includes(base(p));

const jsOrphans = [], jsonOrphans = [], mdOrphans = [], otherOrphans = [];

for (const p of allRel) {
  if (p === 'index.html') continue;
  if (p.startsWith('scripts/')) continue;             // tooling, run by hand
  if (p.endsWith('.js') || p.endsWith('.mjs')) {
    if (!reached.has(p)) jsOrphans.push({ p, named: namedIn(codeBlob, p) });
  } else if (p.endsWith('.json')) {
    if (!namedIn(codeBlob, p)) jsonOrphans.push({ p });
  } else if (p.endsWith('.md')) {
    // ARCHIVAL BY DESIGN. Summaries and thoughts are the project's history.
    // Nothing links a 2026-07-12 summary and nothing should — it is a record,
    // not a node in a graph. Treating "unlinked" as "orphaned" here would
    // condemn the entire memory of the project, which is the exact opposite
    // of what an orphanage is for. They are never candidates.
    if (p.startsWith('docs/summaries/') || p.startsWith('docs/thoughts/')) continue;
    const inRouter = routerTxt.includes(base(p)) || routerTxt.includes(p);
    const inDocs   = docBlob.split(base(p)).length > 2;   // >1 mention = someone else links it
    if (!inRouter && !inDocs) mdOrphans.push({ p });
  } else if (!/\.(css|txt|html|license|md)$/i.test(p) && !p.includes('license')) {
    if (!namedIn(codeBlob, p) && !namedIn(docBlob, p)) otherOrphans.push({ p });
  }
}

const sec = (t, rows, note) => {
  console.log(`\n── ${t} — ${rows.length} ──`);
  if (note) console.log(`   ${note}`);
  for (const r of rows.sort((a, b) => a.p.localeCompare(b.p))) {
    const flag = r.named === true ? '  (name appears in code — CHECK, may be dynamic)' : '';
    console.log(`   ${r.p}${flag}`);
  }
};

console.log(`ORPHANAGE REGISTER — ${new Date().toISOString().slice(0,16).replace('T',' ')}`);
console.log(`entry points: ${entries.join(', ') || '(none found)'}`);
console.log(`reachable js: ${reached.size}`);
sec('JS — not reachable from any entry point', jsOrphans, 'A file with its name in code may be loaded dynamically.');
sec('JSON — name never appears in any code or config', jsonOrphans);
sec('MARKDOWN — not in the router, not linked by another doc', mdOrphans,
    'Summaries and thoughts excluded: history is archival by design, never orphaned.');
sec('OTHER', otherOrphans);
console.log(`\nNOTHING WAS MOVED OR REMOVED. This script only reports.`);
