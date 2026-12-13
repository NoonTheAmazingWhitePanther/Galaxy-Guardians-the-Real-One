// → ge_band.md#file
// @role: WHERE THE PAD GRID STARTS — the one sum that answers it, in a file
// that imports nothing. Two consumers sit on opposite sides of the codebase
// and neither may drag the other's graph in to ask a question about geometry

// → ge_band.md#why-a-leaf
// THIS WAS ALMOST A FUNCTION IN ge_util.js AND THAT WOULD HAVE BEEN A MISTAKE.
// ge_util imports the droplist, the materializer, the menubar, the knob list,
// the work wheel, the panel port and the virtual keyboard. fp_state.js reaches
// two modules today; importing the band from ge_util would have taken it to
// the whole GUI editor and, on the way, through the gv_overrides /
// gv_render-path cycle that already exists in that graph. A file that answers
// one arithmetic question has no business having dependencies at all.

// → ge_band.md#defaults
// THE FALLBACKS ARE THE STYLESHEET'S OWN NUMBERS, not round guesses. They are
// only reached when getComputedStyle has nothing to give — a bare test page, a
// document that has not painted — and in that case the answer should still be
// the layout the app actually ships, not a shape nothing was designed against.
export const BAND_DEFAULT = { cell: 44, gap: 6, safe: 16, cols: 7 };

// → ge_band.md#guiband
// THE +1 COLUMN IS PART OF THE ANSWER. The editor widens its grid by one track
// to the LEFT of the CSS band and hands out cells on it, so the leftmost thing
// a finger can hit sits a pitch further left than styles.css declares. A
// caller fitting itself to the CSS edge would sit underneath that column, and
// the overlap would look like a rendering bug rather than an arithmetic one.
//
// `left` is the edge to fit against. `cssLeft` is kept because it is what the
// stylesheet says, and the difference between the two is the whole reason this
// file exists rather than a caller doing the subtraction itself.
export function guiBand() {
  let { cell, gap, safe, cols } = BAND_DEFAULT;
  try {
    const cs = getComputedStyle(document.documentElement);
    cell = parseFloat(cs.getPropertyValue('--pad-size'))  || cell;
    gap  = parseFloat(cs.getPropertyValue('--grid-gap'))  || gap;
    safe = parseFloat(cs.getPropertyValue('--safe'))      || safe;
    cols = parseInt(cs.getPropertyValue('--grid-cols'), 10) || cols;
  } catch (_) {}
  const vw = (typeof window !== 'undefined' && Number(window.innerWidth)) || 360;
  const pitch = cell + gap;
  const cssLeft = vw - safe - (cols * cell + (cols - 1) * gap);
  return {
    cell, gap, safe, pitch, vw,
    cssCols: cols,
    cols: cols + 1,
    cssLeft,
    left: cssLeft - pitch,
  };
}

export default guiBand;
