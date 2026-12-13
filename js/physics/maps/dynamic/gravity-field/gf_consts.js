// → gf_consts.md#file
// @role: the softening, the base column count, the cell size, and the two scratch objects the deposit path reuses
const SOFT = 300;             // → gf_consts.md#soft
const BASE_COLS = 48;         // → gf_consts.md#base-cols
const CELL_PX = 250;          // → gf_consts.md#cell-px

const _v3 = new Float32Array(3);    // → gf_consts.md#v3
const _seen = new Set();            // → gf_consts.md#seen
const _mkFrame = () => ({
  x0: 0, y0: 0, cellW: 1, cellH: 1, invCW: 1, invCH: 1,
  cols: 0, rows: 0, w: 1, h: 1,
  fx: null, fy: null,         // → gf_consts.md#mkframe
  R2: 0,
  ready: false,
});

export { SOFT, BASE_COLS, CELL_PX, _v3, _seen, _mkFrame };
