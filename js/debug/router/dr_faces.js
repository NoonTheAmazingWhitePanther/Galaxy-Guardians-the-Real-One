// → dr_faces.md#file
// @role: THE FACE ORDER — one producer for which pages exist, what they are called, and what number each one is

/* → dr_faces.md#why
 * A FACE IS ONE VALUE. It was three booleans.
 *
 * `_consoleMode`, `_statsMode`, `_guiEditMode` are mutually exclusive by
 * convention and by nothing else. Three booleans have eight states and four
 * of them are legal; the other four — console AND stats, all three at once —
 * are unrepresentable in the UI and perfectly representable in memory. Every
 * reader in the tree guards with a hand-written chain like
 *
 *     !_consoleMode && !_statsMode && !_guiEditMode
 *
 * and that chain is copied into a dozen files. ADDING A FOURTH FACE MEANS
 * FINDING AND EXTENDING EVERY COPY, and any one that is missed reads the new
 * page as if it were the panel face — silently, with no error and every gate
 * green. That is ru_08 with a deadline: the fourth face is what forces it.
 *
 * So the face is a NAME, declared once, here. The booleans survive as DERIVED
 * READS on the router, so all twelve existing readers keep working unchanged
 * and cannot drift — a derived value has no second copy to fall out of date.
 *
 * ═══ THE ORDER IS DATA, NOT CONTROL FLOW ══════════════════════════════════
 *
 * Page numbers live in this array and nowhere else. Reordering the pages is
 * editing this array. It is deliberately NOT expressed as if/else chains,
 * because the previous order was — spread across a droplist, a router and a
 * pad — and the three had already disagreed about which face was "the 3rd".
 *
 * ═══ PANELS IS FACE 0 AND IS NOT A PAGE ══════════════════════════════════
 *
 * The panel surface is what debug shows when no page is chosen. It is the
 * ground state, not the first item, which is why the numbered pages start at
 * 1 with the console. `PAGES` excludes it; `FACES` includes it.
 */

export const FACE_PANELS  = 'panels';
export const FACE_CONSOLE = 'console';
export const FACE_KNOBS   = 'knobs';
export const FACE_GUIEDIT = 'guiedit';
export const FACE_STATS   = 'stats';

/* The four pages, IN ORDER. Page 1 is index 0. */
export const PAGES = [
  { face: FACE_CONSOLE, id: 'console',    name: 'CONSOLE',     glyph: '\u2328\ufe0f',
    desc: 'The Live Text console — page 1.' },
  { face: FACE_KNOBS,   id: 'knob-master', name: 'KNOB MASTER', glyph: '\ud83c\udf9b\ufe0f',
    desc: 'Every knob in the engine, its title, its cost and its pin — page 2.' },
  { face: FACE_GUIEDIT, id: 'gui-layout', name: 'GUI LAYOUT',  glyph: '\ud83d\uddfa',
    desc: 'The GUI Layout Editor — page 3.' },
  { face: FACE_STATS,   id: 'statistics', name: 'STATISTICS',  glyph: '\ud83d\udcca',
    desc: 'The Statistics surface — page 4.' },
];

/* Every face including the ground state. */
export const FACES = [FACE_PANELS, ...PAGES.map(p => p.face)];

/** 1-based page number, or 0 for the panel face. */
export function pageNumber(face) {
  const i = PAGES.findIndex(p => p.face === face);
  return i < 0 ? 0 : i + 1;
}

/** Page 1..4 -> face name. Anything else -> the panel face. */
export function faceOfPage(n) {
  const p = PAGES[(n | 0) - 1];
  return p ? p.face : FACE_PANELS;
}

export function pageOf(face) {
  return PAGES.find(p => p.face === face) || null;
}

export function isFace(v) { return FACES.includes(v); }

/* → dr_faces.md#legacy
 * The three-boolean call shape, in and out, for callers not yet converted.
 * KNOBS HAS NO BOOLEAN AND MUST NOT BE GIVEN ONE — a fourth flag would
 * recreate exactly the problem this file exists to end. A legacy caller can
 * reach three of the four faces; the fourth is reachable only by name. */
export function faceFromFlags(console_, stats, guiedit) {
  if (guiedit)  return FACE_GUIEDIT;
  if (stats)    return FACE_STATS;
  if (console_) return FACE_CONSOLE;
  return FACE_PANELS;
}

export const faces = { FACES, PAGES, pageNumber, faceOfPage, pageOf, isFace, faceFromFlags };
export default faces;
