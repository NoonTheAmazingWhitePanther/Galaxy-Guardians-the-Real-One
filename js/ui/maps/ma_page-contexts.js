// → ma_page-contexts.md#file
// @role: THE CONTEXTS — a context owns a screen, a mode never does. One Default
// per context that cannot be removed; mode pages and free pages on top of it.
// The sole producer of PAGES. Zero imports, deliberately: the resolver is data
// plus arithmetic, and the live state it resolves against is read by the
// materializer, which already holds those imports. A context table that reached
// into SelectionTool and InAims would drag the whole input layer into the editor.

// → ma_page-contexts.md#contexts
// `enter` is not decoration. A context entered by mode can be resolved onto the
// screen by the world changing underneath the user. A context entered by button
// can only ever be reached deliberately — so its Default is never a surprise,
// and a missing mode page inside it is never a silent fallback.
export const CONTEXTS = [
  { id: 'debug',     title: 'Debug',      enter: 'mode'   },
  { id: 'global',    title: 'Global',     enter: 'mode'   },
  { id: 'painting',  title: 'Painting',   enter: 'mode'   },
  { id: 'selection', title: 'Selection',  enter: 'mode'   },
  { id: 'inaims',    title: 'InAims',     enter: 'mode'   },
  { id: 'piano',     title: 'FPS Piano',  enter: 'button' },
  { id: 'ai',        title: 'AI ChatBot', enter: 'button' },
  { id: 'todo',      title: 'Todo',       enter: 'button' },
  // → ma_page-contexts.md#flow
  // FLOW enters BY BUTTON, not by mode. It draws the frame's own cost, and a
  // context the world could resolve onto the screen underneath the user would
  // mean the measurement surface could appear without being asked for — which
  // is ru_01 wearing a page: the instrument arriving on its own during the
  // experiment. It is reached deliberately or not at all.
  { id: 'flow',      title: 'Flow',       enter: 'button' },
];

export const CONTEXT_IDS = CONTEXTS.map(c => c.id);
export const contextOf = (id) => CONTEXTS.find(c => c.id === id) || null;

// → ma_page-contexts.md#roles
export const ROLE_DEFAULT = 'default';
export const ROLE_MODE    = 'mode';
export const ROLE_FREE    = 'free';

// → ma_page-contexts.md#builtin
// NOT ONE EXISTING PAGE ID CHANGES HERE. Layout books are keyed by page id in
// localStorage — `gg-gui-layouts-v1:P` is an object whose keys are these
// strings. Renaming `painting` to `painting-default` for tidiness would have
// silently orphaned a saved page and handed the user an empty one. So a context
// that already has a natural single page adopts THAT page as its Default, and a
// new Default is minted only where several mode pages exist and none of them is
// the honest fallback.
//
// DEBUG'S GUI-LAYOUT FACE HAS NO PAGE AND GETS NONE. `GUI_EDIT` is in the
// materializer's STAND_DOWN set, so the live layout is torn down while the
// editor is open — the editor is the screen there. A page declared for it could
// never resolve, and a page that can never resolve is worse than no page.
const BUILT_IN = [
  // DEBUG — four faces, three of which dress a live screen. None is the natural
  // fallback, so the Default is new and empty-by-default.
  { id: 'ctx-debug',      context: 'debug',     role: ROLE_DEFAULT, title: 'Debug \u2014 Default' },

  // GLOBAL — one mode. `normal` IS the Default; inventing a second page beside
  // it would have created two pages with nothing to tell them apart.
  { id: 'normal',         context: 'global',    role: ROLE_DEFAULT, title: 'Normal Global Mode' },

  // PAINTING — one mode today, same reasoning. When painting grows modes they
  // arrive as ROLE_MODE beside this one and this page keeps its layout.
  { id: 'painting',       context: 'painting',  role: ROLE_DEFAULT, title: 'Painting' },

  // SELECTION — three tools, keyed by SelectionTool.mode.
  { id: 'ctx-selection',  context: 'selection', role: ROLE_DEFAULT, title: 'Selection \u2014 Default' },

  // INAIMS — three profiles, keyed by AimsProfiles.active.id.
  { id: 'ctx-inaims',     context: 'inaims',    role: ROLE_DEFAULT, title: 'InAims \u2014 Default' },

  // PIANO — Frames/Physics/Input/Textures are the Piano's OWN tabs, drawn on the
  // Piano's canvas by FpsPiano.setTab. They are modes of the instrument, not
  // modes of the world, so they do not resolve pages. One page, and it is the
  // Default.
  { id: 'fps-piano',      context: 'piano',     role: ROLE_DEFAULT, title: 'FPS Piano' },

  // Reserved for expansion. Both ship as a Default and nothing else, reachable
  // only by their opener, so neither can appear on screen by accident.
  { id: 'ctx-ai',         context: 'ai',        role: ROLE_DEFAULT, title: 'AI ChatBot' },
  { id: 'ctx-todo',       context: 'todo',      role: ROLE_DEFAULT, title: 'Todo' },

  // FLOW — one page and it is the Default. A NEW id, minted, never a rename:
  // ru_11 holds and nothing in localStorage moves. There is no existing page
  // this context could honestly adopt.
  { id: 'ctx-flow',       context: 'flow',      role: ROLE_DEFAULT, title: 'Flow \u2014 Frame Graph' },
];

// → ma_page-contexts.md#added
export const LS_PAGES = 'gg-gui-pages-v1';

let _added = null;

function _loadAdded() {
  if (_added) return _added;
  _added = [];
  try {
    const raw = (typeof localStorage !== 'undefined') ? localStorage.getItem(LS_PAGES) : null;
    const arr = raw ? JSON.parse(raw) : [];
    if (Array.isArray(arr)) {
      for (const p of arr) {
        if (!p || typeof p.id !== 'string' || !p.id) continue;
        // A stored page claiming ROLE_DEFAULT would give a context two Defaults
        // and make one of them removable. Refused on the way in, not asserted
        // on the way out — a corrupted cache must not be able to state this.
        if (p.role !== ROLE_MODE && p.role !== ROLE_FREE) continue;
        if (BUILT_IN.some(b => b.id === p.id)) continue;
        if (p.role === ROLE_MODE && !CONTEXT_IDS.includes(p.context)) continue;
        _added.push({
          id: p.id,
          context: p.role === ROLE_FREE ? null : p.context,
          role: p.role,
          title: typeof p.title === 'string' && p.title ? p.title : p.id,
          modeId: p.role === ROLE_MODE ? (p.modeId ?? null) : null,
        });
      }
    }
  } catch (_) { _added = []; }
  return _added;
}

function _saveAdded() {
  try { localStorage.setItem(LS_PAGES, JSON.stringify(_loadAdded())); } catch (_) {}
}

// → ma_page-contexts.md#pages
// THE BOOK, IN CONTEXT ORDER. Order is a decision, not an accident of spelling:
// swipe walks this array, so contexts stay together and a context's Default sits
// at the head of its own run.
// → ma_page-contexts.md#live-array
// PAGES IS ONE ARRAY, REFILLED IN PLACE, NEVER REPLACED. Three modules import
// it by binding — ge_shell, ge_layout, ge_render — and a fresh array on every
// add would leave all three holding the book as it was at import, so a page the
// user added would exist everywhere except on screen. Identity is stable and the
// contents are current, and `pages()` returns this same array rather than
// computing a second copy of the same signature.
export const PAGES = [];

function _rebuild() {
  const out = [];
  for (const c of CONTEXTS) {
    const mine = (p) => p.context === c.id;
    out.push(...BUILT_IN.filter(p => mine(p) && p.role === ROLE_DEFAULT));
    out.push(...BUILT_IN.filter(p => mine(p) && p.role === ROLE_MODE));
    out.push(..._loadAdded().filter(mine));
  }
  out.push(..._loadAdded().filter(p => p.role === ROLE_FREE));
  PAGES.length = 0;
  PAGES.push(...out);
  return PAGES;
}

export function pages() { return PAGES; }

_rebuild();

export const pageById = (id) => pages().find(p => p.id === id) || null;

// → ma_page-contexts.md#pagefor
// THE FALLBACK IS THE CONTEXT'S OWN DEFAULT AND NEVER A GLOBAL ONE. A missing
// Selection page lands on the Selection Default; it does not land on `normal`,
// which is what the old ladder did for InAims and is why an unrecognised aims
// profile used to hand back the global page.
//
// Returns null when the context has no Default at all. That is a build fault,
// caught by check-page-contexts before it can ship, and at runtime it is
// reported as "no page" rather than papered over — a silent global fallback is
// exactly the behaviour this replaces.

// → ma_page-contexts.md#archived
// R.3, RULED AT SYANIN 1.000 — ONE PAGE PER CONTEXT, AND THE NINE MODE PAGES
// ARE ARCHIVED RATHER THAN DELETED.
//
// The instruction was "remove anything that is not Default". The ruling that
// governs how is Noon's own, given in the same session: *it collides with our
// rules — not delete nothing, maximum is orphanage libraries.* ru_03. So they
// leave the live list and they do not leave the file.
//
// WHY THIS IS NOT A FREE ACTION. Every id below is a localStorage ADDRESS
// (ru_11). A user who arranged `sel-freeform` still has that arrangement on
// disk, and it is now unreachable through the editor. THAT IS ORPHANING, and
// orphaning is the declared ceiling — but it is a real cost and it is stated
// here rather than discovered later. The ids are kept verbatim so the data is
// recoverable by moving a row back into PAGES; nothing rewrote a key, so
// nothing was lost, only hidden.
//
// WHAT CHANGES ON SCREEN: seventeen pages become eight. Every context resolves
// to its Default whatever mode is dialled, because pageFor() falls through to
// the Default when no ROLE_MODE page matches — which is the behaviour D.10 was
// written to test and is now the ONLY behaviour.
//
// UNVERIFIED ON GLASS. Like everything else in 1.000.
export const ARCHIVED_PAGES = [
  { id: 'debug-panels',   context: 'debug',     role: ROLE_MODE, modeId: 'panels',   title: 'Debug Panels' },
  { id: 'debug-console',  context: 'debug',     role: ROLE_MODE, modeId: 'console',  title: 'Debug Console' },
  { id: 'debug-stats',    context: 'debug',     role: ROLE_MODE, modeId: 'stats',    title: 'Debug Statistics' },
  { id: 'sel-square',     context: 'selection', role: ROLE_MODE, modeId: 'box',      title: 'Selection Square' },
  { id: 'sel-freeform',   context: 'selection', role: ROLE_MODE, modeId: 'polygon',  title: 'Selection Free form' },
  { id: 'sel-individual', context: 'selection', role: ROLE_MODE, modeId: 'pointer',  title: 'Selection Individual' },
  { id: 'aims-pad',       context: 'inaims',    role: ROLE_MODE, modeId: 'trackpad', title: 'InAims \u2014 Pad' },
  { id: 'aims-joystick',  context: 'inaims',    role: ROLE_MODE, modeId: 'joystick', title: 'InAims \u2014 Joystick' },
  { id: 'aims-offset',    context: 'inaims',    role: ROLE_MODE, modeId: 'offset',   title: 'InAims \u2014 Classic Offset' },
];

export function pageFor(contextId, modeKey) {
  const list = pages();
  if (modeKey != null && modeKey !== '') {
    const m = list.find(p => p.context === contextId && p.role === ROLE_MODE && p.modeId === modeKey);
    if (m) return m;
  }
  return list.find(p => p.context === contextId && p.role === ROLE_DEFAULT) || null;
}

export const pageIdFor = (contextId, modeKey) => pageFor(contextId, modeKey)?.id || null;

export const defaultOf = (contextId) =>
  pages().find(p => p.context === contextId && p.role === ROLE_DEFAULT) || null;

// → ma_page-contexts.md#removable
// REMOVABLE IFF IT IS NOT ITS CONTEXT'S DEFAULT. One rule, no table of
// exceptions, and it is answerable from the page's own declaration — which is
// why every page carries its context rather than being grouped by one.
export function isRemovable(id) {
  const p = pageById(id);
  return !!p && p.role !== ROLE_DEFAULT;
}

export function whyNotRemovable(id) {
  const p = pageById(id);
  if (!p) return `no such page: ${id}`;
  if (p.role === ROLE_DEFAULT) return `${p.title} is the Default of ${contextOf(p.context)?.title || p.context} \u2014 a context always has one`;
  return null;
}

const _slug = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24) || 'page';

function _freeId(title) {
  const base = `free-${_slug(title)}`;
  let id = base, n = 2;
  while (pageById(id)) id = `${base}-${n++}`;
  return id;
}

function _extraId(contextId) {
  let n = 2, id = `ctx-${contextId}-${n}`;
  while (pageById(id)) id = `ctx-${contextId}-${++n}`;
  return id;
}

// → ma_page-contexts.md#addpage
// Adds a page and returns it, or returns null with a reason. Never throws: this
// is reached from a droplist tap, and a throw there is caught by the widget
// guard and the button simply does nothing, which reads as a dead button.
export function addPage({ context = null, role = ROLE_MODE, title = '', modeId = null } = {}) {
  if (role === ROLE_DEFAULT) return { ok: false, why: 'a Default is not added \u2014 every context ships with exactly one' };
  if (role === ROLE_FREE) {
    const p = { id: _freeId(title || 'free page'), context: null, role: ROLE_FREE, title: title || 'Free Page', modeId: null };
    _loadAdded().push(p); _saveAdded(); _rebuild();
    return { ok: true, page: p };
  }
  if (!CONTEXT_IDS.includes(context)) return { ok: false, why: `no such context: ${context}` };
  const c = contextOf(context);
  const p = { id: _extraId(context), context, role: ROLE_MODE, title: title || `${c.title} \u2014 extra`, modeId: modeId ?? null };
  _loadAdded().push(p); _saveAdded(); _rebuild();
  return { ok: true, page: p };
}

// → ma_page-contexts.md#removepage
// REMOVES THE DECLARATION ONLY. The layout book belongs to the editor and this
// module does not import it — the caller archives (ru_03: nothing is deleted)
// and is handed the id to archive under. A removal that quietly dropped a
// layout would be the one destructive act in a system whose whole point is that
// the user's arrangement survives.
export function removePage(id) {
  const why = whyNotRemovable(id);
  if (why) return { ok: false, why };
  const list = _loadAdded();
  const i = list.findIndex(p => p.id === id);
  if (i < 0) return { ok: false, why: `${id} is built in and cannot be removed \u2014 clean it instead` };
  const [gone] = list.splice(i, 1);
  _saveAdded(); _rebuild();
  _openFree.delete(id);
  return { ok: true, page: gone, archiveAs: id };
}

// → ma_page-contexts.md#freepages
// A FREE PAGE IS BOUND TO NOTHING, so something has to hold it open. The opener
// is a droplist button; this is the latch it flips. Open free pages win over
// mode resolution — the user asked for it by name, and a mode change underneath
// should not yank it away.
const _openFree = new Set();

export const FreePages = {
  get open() { return [..._openFree].filter(id => pageById(id)); },
  isOpen(id) { return _openFree.has(id); },
  set(id, on) {
    const p = pageById(id);
    if (!p || p.role !== ROLE_FREE) return false;
    if (on) { _openFree.clear(); _openFree.add(id); } else _openFree.delete(id);
    return true;
  },
  toggle(id) { return this.set(id, !this.isOpen(id)); },
  closeAll() { _openFree.clear(); },
  // The one currently held open, or null. Only one at a time: two free pages
  // both claiming the screen is a question with no answer, and a stack would
  // need a way back out that no button provides yet.
  get active() { return this.open[0] || null; },
};

export const PageContexts = {
  get contexts() { return CONTEXTS; },
  get pages() { return pages(); },
  contextOf, pageById, pageFor, pageIdFor, defaultOf,
  isRemovable, whyNotRemovable, addPage, removePage,
  free: FreePages,
  get debugInfo() {
    const all = pages();
    return {
      contexts: CONTEXTS.length,
      pages: all.length,
      added: _loadAdded().length,
      freeOpen: FreePages.active || '\u2014',
      byContext: CONTEXTS.map(c => `${c.id}:${all.filter(p => p.context === c.id).length}`).join(' \u00b7 '),
    };
  },
};

if (typeof window !== 'undefined') window._PageContexts = PageContexts;
