#!/usr/bin/env node
// → check-page-contexts.md#file
// @role: the gate for the context system — exactly one Default per context, no
// page orphaned from one, no page id renamed out from under a saved layout, and
// every mode key the materializer can produce landing on a real page.
//
// IT BOOTS THE TABLE RATHER THAN READING IT. A gate that re-derives the page
// list by pattern would be a second copy of the thing it checks and would agree
// with the bug (ru_06). It imports ma_page-contexts.js under a storage shim and
// asks it questions.
//
// AND IT READS THE CONSUMER'S CLAIMS FROM THE CONSUMER. The mode keys are
// produced by _resolveContext in gm_shell.js and consumed by the table; asking
// the table which keys it accepts and then checking them against the table
// proves nothing. The keys are parsed out of gm_shell's own source with acorn
// and checked against the booted table — producer and consumer compared, which
// is the only comparison that can fail.

import { readFileSync, writeFileSync, mkdtempSync, cpSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as acorn from 'acorn';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const MOD  = 'js/ui/maps/ma_page-contexts.js';
const CONS = 'js/ui/maps/gui-materializer/gm_shell.js';

const MUTATE = process.argv.includes('--mutate');

let pass = 0, fail = 0;
const ok  = (m) => { pass++; console.log(`  PASS  ${m}`); };
const bad = (m) => { fail++; console.log(`  FAIL  ${m}`); };
const sec = (m) => console.log(`\n${m}`);

// → check-page-contexts.md#storage-shim
function shim() {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };
  if (typeof globalThis.window === 'undefined') globalThis.window = globalThis;
  return store;
}

async function boot(root, bust = '') {
  shim();
  return import(pathToFileURL(join(root, MOD)).href + (bust ? `?v=${bust}` : ''));
}

// → check-page-contexts.md#consumer-keys
// Pulls every { context: 'x', modeKey: 'y' } pair out of _resolveContext by AST.
// Regex over this source would match the same shape inside the comment block
// above it, which is a paragraph explaining exactly these pairs.
function consumerKeys(root) {
  const src = readFileSync(join(root, CONS), 'utf8');
  const ast = acorn.parse(src, { ecmaVersion: 2022, sourceType: 'module' });
  const out = [];
  let found = false;
  const walk = (n, inFn) => {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) { for (const x of n) walk(x, inFn); return; }
    let mine = inFn;
    if ((n.type === 'Property' || n.type === 'MethodDefinition') &&
        n.key && (n.key.name === '_resolveContext' || n.key.value === '_resolveContext')) {
      mine = true; found = true;
    }
    if (mine && n.type === 'ObjectExpression') {
      const get = (k) => {
        const p = n.properties.find(p => p.key && (p.key.name === k || p.key.value === k));
        if (!p) return { kind: 'absent' };
        if (p.value.type === 'Literal') return { kind: 'literal', value: p.value.value };
        // A COMPUTED KEY IS NOT A NULL KEY. Reading `SelectionTool.mode` as the
        // literal null was this gate's own blind spot: it then asserted the pair
        // falls to the Default, which is true of null and false of every value
        // that expression actually produces \u2014 so a renamed mode key passed.
        let root = p.value;
        while (root && (root.type === 'MemberExpression' || root.type === 'ChainExpression' ||
                        root.type === 'LogicalExpression' || root.type === 'CallExpression')) {
          root = root.object ?? root.expression ?? root.left ?? root.callee;
        }
        return { kind: 'computed', root: root?.name || '?' };
      };
      const c = get('context');
      if (c.kind === 'literal' && typeof c.value === 'string') out.push({ context: c.value, modeKey: get('modeKey') });
    }
    for (const k of Object.keys(n)) if (k !== 'type' && k !== 'start' && k !== 'end') walk(n[k], mine);
  };
  walk(ast, false);
  return { found, pairs: out };
}

// → check-page-contexts.md#key-sources
// WHERE A COMPUTED MODE KEY ACTUALLY COMES FROM. Only the location is declared
// here; the values are read out of those files. Listing the values instead would
// make this a third copy of the same pairing \u2014 the fault it exists to catch.
const KEY_SOURCES = {
  selection: { file: 'js/input/in_selection-tool.js',                  pick: 'const-array', name: 'MODES' },
  inaims:    { file: 'js/input/maps/static/ma_aims-profiles.js',       pick: 'id-props' },
};

function runtimeKeys(root, contextId) {
  const src = KEY_SOURCES[contextId];
  if (!src) return null;
  const ast = acorn.parse(readFileSync(join(root, src.file), 'utf8'), { ecmaVersion: 2022, sourceType: 'module' });
  const found = [];
  const walk = (n) => {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) { for (const x of n) walk(x); return; }
    if (src.pick === 'const-array' && n.type === 'VariableDeclarator' &&
        n.id?.name === src.name && n.init?.type === 'ArrayExpression') {
      for (const e of n.init.elements) if (e?.type === 'Literal' && typeof e.value === 'string') found.push(e.value);
    }
    if (src.pick === 'id-props' && n.type === 'Property' &&
        (n.key?.name === 'id' || n.key?.value === 'id') &&
        n.value?.type === 'Literal' && typeof n.value.value === 'string') found.push(n.value.value);
    for (const k of Object.keys(n)) if (k !== 'type' && k !== 'start' && k !== 'end') walk(n[k]);
  };
  walk(ast);
  return [...new Set(found)];
}

// → check-page-contexts.md#known-ids
// THE PAGE IDS THAT EXISTED AT 1.001. A layout book is an object keyed by these
// strings in localStorage. Renaming any one of them does not move a layout — it
// orphans it, and the user opens a page they arranged and finds it empty. This
// list is written out by hand on purpose: derived from the table it would agree
// with any rename the table made.
const KNOWN_1_001 = [
  'debug-panels', 'debug-console', 'debug-stats', 'normal', 'painting',
  'sel-square', 'sel-freeform', 'sel-individual',
  'aims-pad', 'aims-joystick', 'aims-offset', 'fps-piano',
];

// → R.2, RULED AT SYANIN 1.000. The five Defaults minted at 1.002 join the list.
// The argument for leaving them off was that an id which has never booted is not
// yet an address anyone's data lives at. They still have not booted — but they
// are now the ONLY page in their context, so the first arrangement anyone makes
// lands on one of them. Waiting for a device run would mean the list grows AFTER
// the data does, which is the wrong order for a list whose whole job is to
// notice a rename before it orphans something.
const KNOWN_1_002 = [
  'ctx-debug', 'ctx-selection', 'ctx-inaims', 'ctx-ai', 'ctx-todo',
];
const KNOWN_1_000_SYANIN = ['ctx-flow'];

// → R.3. The nine mode pages left the live book at SYANIN 1.000 and are held in
// ARCHIVED_PAGES. A gate that failed red on a ruled-on decision would be muted
// within a week, and a muted gate catches nothing — so an archived id is a PASS.
//
// BUT ONLY IF IT IS ACTUALLY ARCHIVED. An id in neither list is still the
// original failure: vanished, with a layout stranded and no way back. That
// distinction is the whole value of this section and it is what the mutation
// below proves.
const ARCHIVED_R3 = [
  'debug-panels', 'debug-console', 'debug-stats',
  'sel-square', 'sel-freeform', 'sel-individual',
  'aims-pad', 'aims-joystick', 'aims-offset',
];

async function run(root, label) {
  console.log(`\n\u2500\u2500 ${label} \u2500\u2500`);
  const M = await boot(root, String(Date.now() + Math.random()));
  const { CONTEXTS, PAGES, pageIdFor, defaultOf, isRemovable, addPage, removePage, FreePages } = M;

  sec('0  THE TABLE BOOTS');
  if (Array.isArray(CONTEXTS) && CONTEXTS.length) ok(`${CONTEXTS.length} contexts declared`);
  else bad('CONTEXTS is empty or not an array');
  if (Array.isArray(PAGES) && PAGES.length) ok(`${PAGES.length} pages in the book`);
  else bad('PAGES is empty or not an array');

  sec('1  EXACTLY ONE DEFAULT PER CONTEXT');
  for (const c of CONTEXTS) {
    const d = PAGES.filter(p => p.context === c.id && p.role === 'default');
    if (d.length === 1) ok(`${c.id} \u2192 ${d[0].id}`);
    else bad(`${c.id} has ${d.length} Defaults \u2014 a context has exactly one, always`);
  }

  sec('2  NO PAGE ORPHANED FROM A CONTEXT');
  const ids = CONTEXTS.map(c => c.id);
  for (const p of PAGES) {
    if (p.role === 'free') { if (p.context === null) ok(`${p.id} is free and bound to nothing`); else bad(`${p.id} is free but claims context ${p.context}`); continue; }
    if (ids.includes(p.context)) ok(`${p.id} \u2192 ${p.context}`);
    else bad(`${p.id} declares context '${p.context}' which does not exist`);
  }
  const dupes = PAGES.map(p => p.id).filter((v, i, a) => a.indexOf(v) !== i);
  if (!dupes.length) ok('no duplicate page ids');
  else bad(`duplicate page ids: ${dupes.join(', ')}`);

  sec('3  NO PAGE ID RENAMED OUT FROM UNDER A SAVED LAYOUT');
  const ARCHIVED = M.ARCHIVED_PAGES || [];
  const archivedIds = new Set(ARCHIVED.map(p => p.id));
  for (const id of [...KNOWN_1_001, ...KNOWN_1_002, ...KNOWN_1_000_SYANIN]) {
    if (PAGES.some(p => p.id === id)) { ok(`${id} still live`); continue; }
    if (archivedIds.has(id)) { ok(`${id} ARCHIVED \u2014 id kept verbatim, layout orphaned but recoverable (R.3, ru_03)`); continue; }
    bad(`${id} is GONE from BOTH books \u2014 its saved layout is stranded with no way back`);
  }
  // Archiving is a ceiling, not a licence. Every id ruled archived must BE there.
  for (const id of ARCHIVED_R3) {
    if (archivedIds.has(id)) ok(`${id} present in ARCHIVED_PAGES`);
    else bad(`${id} was ruled ARCHIVED and is not in ARCHIVED_PAGES \u2014 that is a deletion (ru_03)`);
  }
  // → THE ARCHIVE IS THE RECOVERY PATH, SO IT IS LOCKED TOO.
  // ARCHIVED_PAGES is what makes R.3 an orphaning rather than a deletion: the
  // promise is that a row can be moved back and the layout on disk answers to
  // it again. A row whose modeId or context was quietly edited breaks that
  // promise WITHOUT breaking anything a running app would notice — the archive
  // is never executed, so nothing throws, ever. Same failure family as ru_11.
  const ARCH_EXPECT = {
    'debug-panels': 'debug/panels', 'debug-console': 'debug/console', 'debug-stats': 'debug/stats',
    'sel-square': 'selection/box', 'sel-freeform': 'selection/polygon', 'sel-individual': 'selection/pointer',
    'aims-pad': 'inaims/trackpad', 'aims-joystick': 'inaims/joystick', 'aims-offset': 'inaims/offset',
  };
  for (const [id, want] of Object.entries(ARCH_EXPECT)) {
    const a = ARCHIVED.find(x => x.id === id);
    if (!a) { bad(`${id} missing from ARCHIVED_PAGES`); continue; }
    const got = `${a.context}/${a.modeId}`;
    if (got === want) ok(`${id} archived intact as ${got} \u2014 restorable`);
    else bad(`${id} archived as ${got}, expected ${want} \u2014 the recovery path is a lie`);
  }
  if (ARCHIVED.every(p => !PAGES.some(q => q.id === p.id))) ok('no id is in both books at once');
  else bad('an id appears in PAGES and ARCHIVED_PAGES \u2014 two producers for one address (ru_08)');

  sec('4  A DEFAULT IS NEVER REMOVABLE, EVERYTHING ELSE IS');
  let r4 = true;
  for (const p of PAGES) {
    const want = p.role !== 'default';
    if (isRemovable(p.id) !== want) { bad(`${p.id} (${p.role}) removable=${isRemovable(p.id)}, expected ${want}`); r4 = false; }
  }
  if (r4) ok(`all ${PAGES.length} pages answer the removability rule correctly`);
  const refuse = removePage(defaultOf('global').id);
  if (!refuse.ok) ok(`removing a Default is refused: ${refuse.why}`);
  else bad('a Default was removed');

  sec('5  EVERY MODE KEY THE MATERIALIZER PRODUCES LANDS ON A PAGE');
  const { found, pairs } = consumerKeys(root);
  if (found) ok(`_resolveContext found in gm_shell.js \u2014 ${pairs.length} context/key pairs`);
  else bad('_resolveContext not found in gm_shell.js \u2014 the consumer moved and this gate went blind');
  const check = (context, key, note) => {
    const landed = pageIdFor(context, key);
    if (!landed) { bad(`${context}/${key ?? 'null'} \u2192 NO PAGE`); return; }
    const p = PAGES.find(x => x.id === landed);
    // → R.3. Landing on the Default IS the design now. Nine contexts, one page
    // each; every mode key resolves to its context's Default because there is
    // nothing else in the context to resolve to. Before the ruling this was a
    // fault — a key with no page meant a screen appearing under the wrong
    // context. After it, the fall-through IS the answer.
    //
    // WHAT IS STILL A FAULT, AND IT IS THE ONE THAT MATTERS: landing on NO page
    // at all, or landing in the WRONG CONTEXT. Both are checked above and
    // neither is softened. A key must always reach its own context's Default.
    if (!p) { bad(`${context}/${key} \u2192 '${landed}' which is not in the book${note}`); return; }
    if (p.context !== context) { bad(`${context}/${key} landed in context '${p.context}'${note}`); return; }
    ok(`${context}/${key ?? 'null'} \u2192 ${landed} (${p.role})${note}`);
  };
  for (const { context, modeKey } of pairs) {
    if (!ids.includes(context)) { bad(`gm_shell resolves to context '${context}' which the table does not declare`); continue; }
    if (modeKey.kind === 'literal') { check(context, modeKey.value, ''); continue; }
    if (modeKey.kind === 'absent')  { check(context, null, ''); continue; }
    const keys = runtimeKeys(root, context);
    if (!keys) { bad(`${context} takes its key from ${modeKey.root} at runtime and KEY_SOURCES does not say where that lives \u2014 this gate is blind to it`); continue; }
    if (!keys.length) { bad(`${context}: no keys extracted from ${KEY_SOURCES[context].file} \u2014 the extraction went stale`); continue; }
    for (const k of keys) check(context, k, ` [from ${modeKey.root}]`);
  }

  sec('6  AN UNKNOWN KEY FALLS TO ITS OWN CONTEXT, NEVER ACROSS');
  for (const c of CONTEXTS) {
    const landed = pageIdFor(c.id, '\u0416-no-such-mode');
    const want = defaultOf(c.id)?.id;
    if (landed === want) ok(`${c.id}/unknown \u2192 ${landed}`);
    else bad(`${c.id}/unknown \u2192 ${landed}, expected its own Default ${want}`);
  }

  sec('7  ADD, HOLD OPEN, REMOVE');
  const n0 = PAGES.length;
  const a = addPage({ role: 'free', title: 'Gate Scratch' });
  if (a.ok && PAGES.length === n0 + 1) ok(`free page added: ${a.page.id} \u2014 PAGES grew in place`);
  else bad('adding a free page did not reach PAGES');
  if (PAGES === M.PAGES) ok('PAGES identity stable \u2014 importers still hold the live book');
  else bad('PAGES was replaced, not refilled \u2014 importers now hold a stale array');
  if (M.pages() === M.PAGES) ok('pages() hands back the live book, not a copy');
  else bad('pages() returns a copy \u2014 a second producer of the same signature (ru_08)');
  FreePages.set(a.page.id, true);
  if (FreePages.active === a.page.id) ok('free page held open');
  else bad('free page would not hold open');
  const rm = removePage(a.page.id);
  if (rm.ok && rm.archiveAs === a.page.id) ok(`removed, archiveAs='${rm.archiveAs}' handed back for the caller to file (ru_03)`);
  else bad('removing the free page failed');
  if (FreePages.active === null) ok('removing an open free page also let go of the latch');
  else bad(`free page ${FreePages.active} is still held open after removal`);
  if (PAGES.length === n0) ok('book back to its size');
  else bad(`book is ${PAGES.length}, expected ${n0}`);

  const bogus = addPage({ role: 'default', context: 'debug', title: 'Second Default' });
  if (!bogus.ok) ok(`a second Default cannot be added: ${bogus.why}`);
  else bad('a second Default was added to debug');

  return { pass, fail };
}

// → check-page-contexts.md#mutations
const MUTATIONS = [
  { name: 'a context loses its Default',
    file: MOD, from: "{ id: 'ctx-selection',  context: 'selection', role: ROLE_DEFAULT,", to: "{ id: 'ctx-selection',  context: 'selection', role: ROLE_MODE, modeId: 'x'," },
  // RETARGETED AT SYANIN 1.000. It pointed at 'sel-square', which R.3 moved into
  // ARCHIVED_PAGES — so the mutation edited a row the gate no longer resolves
  // and went SILENT, reporting a passing gate. A mutation that changes nothing
  // proves nothing. Third instance of this class in two sessions; the lesson is
  // that a mutation must be re-aimed whenever the thing it aims at moves.
  { name: 'a context gains a second Default',
    file: MOD, from: "{ id: 'ctx-flow',       context: 'flow',      role: ROLE_DEFAULT,", to: "{ id: 'ctx-flow',       context: 'debug',     role: ROLE_DEFAULT," },
  { name: 'a 1.001 page id renamed for tidiness',
    file: MOD, from: "{ id: 'painting',       context: 'painting',", to: "{ id: 'painting-default', context: 'painting'," },
  { name: 'an archived mode key is quietly edited \u2014 the recovery path becomes a lie',
    file: MOD, from: "role: ROLE_MODE, modeId: 'polygon',", to: "role: ROLE_MODE, modeId: 'poly'," },
  { name: 'the materializer resolves to a context that does not exist',
    file: CONS, from: "return { context: 'painting', modeKey: null };", to: "return { context: 'paint', modeKey: null };" },
  { name: 'pages() defensively copies the book',
    file: MOD, from: "export function pages() { return PAGES; }", to: "export function pages() { return [...PAGES]; }" },
  { name: 'an archived page is re-pointed at the wrong context',
    file: MOD, from: "{ id: 'aims-pad',       context: 'inaims',", to: "{ id: 'aims-pad',       context: 'debug'," },
];

async function mutate() {
  console.log('\n\u2550\u2550 MUTATION MODE \u2014 every one of these must FAIL the gate \u2550\u2550');
  let fired = 0;
  for (const m of MUTATIONS) {
    const dir = mkdtempSync(join(tmpdir(), 'ctxmut-'));
    cpSync(ROOT, dir, { recursive: true, filter: (s) => !s.includes('node_modules') && !s.includes('/.git') });
    const fp = join(dir, m.file);
    const src = readFileSync(fp, 'utf8');
    if (!src.includes(m.from)) { console.log(`  \u26a0  '${m.name}' \u2014 anchor not found, MUTATION IS INERT`); rmSync(dir, { recursive: true, force: true }); continue; }
    writeFileSync(fp, src.replace(m.from, m.to));
    pass = 0; fail = 0;
    let threw = null;
    try { await run(dir, `mutation: ${m.name}`); } catch (e) { threw = e; }
    if (fail > 0 || threw) { console.log(`  \u2713 FIRED \u2014 '${m.name}' (${threw ? 'threw' : fail + ' failures'})`); fired++; }
    else console.log(`  \u2717 SILENT \u2014 '${m.name}' PASSED THE GATE. The gate does not see this.`);
    rmSync(dir, { recursive: true, force: true });
  }
  console.log(`\n${fired}/${MUTATIONS.length} mutations fired.`);
  process.exit(fired === MUTATIONS.length ? 0 : 1);
}

if (MUTATE) { await mutate(); }
else {
  await run(ROOT, 'check-page-contexts');
  console.log(`\n${pass} PASS / ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
}
