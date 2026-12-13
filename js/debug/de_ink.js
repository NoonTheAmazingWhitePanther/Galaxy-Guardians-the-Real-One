// → de_ink.md#file
// @role: THE CANVAS PALETTE MIRROR — one accent triple for every canvas surface in the debug system, memoised per alpha so a colour costs a Map read and not a string build
//
// CANVAS CANNOT READ A CUSTOM PROPERTY AT PAINT TIME. That is why the Dark
// Window sheet has a mirror at all. fp_paint.js was the first one and it
// covered the Piano; twenty-nine other files spelled the accent as a literal
// and there was nothing to mirror them against, so they kept the value the
// sheet declared stale: rgb(130,210,255), three units from rgb(127,216,255)
// on two channels.
//
// ONE TRIPLE, NOT EIGHTY-FOUR STRINGS. The literals were not merely repeated,
// they were repeated at twenty different alphas, which is why nobody could
// change the accent — there was no single thing to change. Here the triple is
// declared once and the alphas are asked for.
//
// WHY MEMOISED AND NOT A FUNCTION THAT CONCATENATES. These are draw paths that
// run per control per panel per frame on a phone. `rgba(${A},${a})` allocates
// a string every call; the Map allocates once per distinct alpha and never
// again. ru_02: a floor is paid every frame forever.
//
// AND WHY A CACHE RATHER THAN FROZEN CONSTANTS. The palette is meant to become
// editable from inside the running app. setAccent() exists for that day: it
// rewrites the triple and drops the cache, so every surface picks the new
// colour up on its next paint with no reload and no per-site edit. Nothing
// calls it yet, and that is stated rather than implied.

const DEFAULT_ACCENT = '127, 216, 255';
const LS_KEY = 'gg-canvas-ink';

let _accent = DEFAULT_ACCENT;
const _cache = new Map();

// ONE getItem AT LOAD, NOT A BRANCH IN THE HOT PATH. A lazy first-read would
// put an `if` inside accent(), which runs per control per panel per frame; a
// single read at module load runs once and the Paster already measures it.
// Node has no localStorage and the gates import this file, so the guard is
// real and not defensive decoration.
try {
  if (typeof localStorage !== 'undefined') {
    const saved = localStorage.getItem(LS_KEY);
    if (saved) {
      const parts = saved.split(',').map(n => Number(n.trim()));
      if (parts.length === 3 && parts.every(n => Number.isFinite(n) && n >= 0 && n <= 255)) {
        _accent = parts.join(', ');
      }
    }
  }
} catch (_) {}

// THE ONE READ DOOR. accent(a) is the whole surface: give it an alpha, get the
// string canvas wants. An alpha of 1 still goes through rgba() because the
// call sites wrote rgba(...,1) and this is a MOVE, not a rewrite.
export function accent(a = 1) {
  let s = _cache.get(a);
  if (s === undefined) { s = `rgba(${_accent}, ${a})`; _cache.set(a, s); }
  return s;
}

// The bare triple, for the few sites that build their own rgba() around it.
export function accentRgb() { return _accent; }

// THE DOOR FOR THE PALETTE EDITOR THAT DOES NOT EXIST YET. Declared here so
// the shape is fixed before something invents a second way in. A caller passes
// 'R, G, B'; anything else is refused rather than half-applied, because a
// malformed triple would paint every debug surface transparent at once.
export function setAccent(triple, persist = true) {
  if (typeof triple !== 'string') return false;
  const parts = triple.split(',').map(s => Number(s.trim()));
  if (parts.length !== 3 || parts.some(n => !Number.isFinite(n) || n < 0 || n > 255)) return false;
  _accent = parts.join(', ');
  _cache.clear();
  // THE WRITE IS THE CALLER'S CHOICE. A palette dragged by a finger should
  // survive a reload; a gate proving the door opens must not leave the tester's
  // colour behind on the device it ran on.
  if (persist) _store(_accent);
  return true;
}

export function resetAccent(persist = true) {
  _accent = DEFAULT_ACCENT;
  _cache.clear();
  if (persist) _store(null);
}

function _store(v) {
  try {
    if (typeof localStorage === 'undefined') return;
    if (v === null) localStorage.removeItem(LS_KEY);
    else localStorage.setItem(LS_KEY, v);
  } catch (_) {}
}

// What the mirror currently holds, for a gate or a readout to ask.
export function inkInfo() {
  return { accent: _accent, base: DEFAULT_ACCENT, isDefault: _accent === DEFAULT_ACCENT, cached: _cache.size, key: LS_KEY };
}

export const DeInk = { accent, accentRgb, setAccent, resetAccent, inkInfo };
export default DeInk;
