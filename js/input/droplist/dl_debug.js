// → dl_debug.md#file
// @role: the DEBUG face dial — the pending face, syncDebugDial, and the cell that drives the four pages. THE ORDER IS NOT HERE, it is dr_faces.js

import { InDroplist } from './dl_core.js';

// → dl_debug.md#section
InDroplist.section('DEBUG');
import { DebugRouter } from '../../debug/de_router.js';
import { PAGES, FACE_PANELS } from '../../debug/router/dr_faces.js';
// → dl_debug.md#dbgpending
// → dl_debug.md#dbgpending
// PENDING IS A FACE NAME, not three booleans. It used to be {c,s,g} and the
// comparison helper had to spell out all three every time, which meant a
// fourth page could not be dialled while debug was off without touching every
// comparison. One value compares with ===.
let _dbgPending = null;
const _dbgDial = (face) => {
  if (DebugRouter.masterEnabled) { DebugRouter.setFaceName(face); return; }    // → dl_debug.md#dbgdial
  _dbgPending = face;
};
const _pendingIs = (face) => (_dbgPending || FACE_PANELS) === face;
// → dl_debug.md#syncdebugdial
export function syncDebugDial() {
  if (!DebugRouter.masterEnabled) return;
  _dbgPending = DebugRouter._face;
}
// → dl_debug.md#dbgface
// THE ALIAS IS GONE. It delegated to the router, then the router's own call
// shape became a name, and an alias that forwards a name to the same name is
// a hop that only exists to be read. Callers use DebugRouter.setFaceName.

InDroplist.register({
  id: 'debug', name: 'DEBUG', glyph: '\u3030\ufe0f', kind: 'modes', directional: false,
  probe: () => typeof DebugRouter.toggleAll === 'function'
            && typeof DebugRouter.setConsoleMode === 'function'
            && typeof DebugRouter.setStatsMode === 'function'
            && typeof DebugRouter.setGuiEditMode === 'function',
  permanent: true,    // → dl_debug.md#state
  desc: 'The debug pack — always above the map, always in the grid, always touchable; movable, never removable. 1×1: toggle. Grown 2×2: the panel face plus four pages, radio.',
  state: () => DebugRouter.masterEnabled,
  fn() {
    if (!DebugRouter.masterEnabled && _dbgPending) {
      DebugRouter.setFaceName(_dbgPending);    // → dl_debug.md#fn
    } else DebugRouter.toggleAll();
  },
  packOff() { if (DebugRouter.masterEnabled) DebugRouter.toggleAll(); },
  /* → dl_debug.md#modes
   * BUILT FROM dr_faces.PAGES, NOT TYPED OUT. The order used to live here as
   * four hand-written entries, each repeating its own negation chain, and the
   * file's own @role called it "the three-face dial" while it listed four —
   * which is what a list does when the thing it describes is edited elsewhere.
   * Reordering the pages is now editing one array in dr_faces.js. */
  modes: [
    { id: 'panels', name: 'PANELS', glyph: '\u25a6',
      desc: 'Debug on, the panel surface — the ground state, not a page.',
      state:  () => DebugRouter.masterEnabled && DebugRouter._face === FACE_PANELS,
      dialed: () => DebugRouter.masterEnabled
        ? DebugRouter._face === FACE_PANELS
        : _pendingIs(FACE_PANELS),
      dial()  { _dbgDial(FACE_PANELS); },
      enter() { DebugRouter.setFaceName(FACE_PANELS); } },
    ...PAGES.map(pg => ({
      id: pg.id, name: pg.name, glyph: pg.glyph, desc: pg.desc,
      state:  () => DebugRouter.masterEnabled && DebugRouter._face === pg.face,
      dialed: () => DebugRouter.masterEnabled
        ? DebugRouter._face === pg.face
        : _pendingIs(pg.face),
      dial()  { _dbgDial(pg.face); },
      enter() { DebugRouter.setFaceName(pg.face); },
    })),
  ],
});
