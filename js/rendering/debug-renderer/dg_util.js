// → dg_util.md#file
// @role: _fitStr and makeCanvas — the two module-level helpers. _fitStr is the twin of the per-line _fit nested inside _drawData, kept outside it because graph titles need it there
function _fitStr(ctx, txt, maxW) {
  if (!txt) return '';
  if (ctx.measureText(txt).width <= maxW) return txt;
  let lo = 0, hi = txt.length;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (ctx.measureText(txt.slice(0, mid) + '…').width <= maxW) lo = mid; else hi = mid - 1;
  }
  return lo > 0 ? txt.slice(0, lo) + '…' : '…';
}

function makeCanvas(w, h) {
  // → dg_util.md#makecanvas
  if (typeof OffscreenCanvas !== 'undefined') {
    return new OffscreenCanvas(w, h);
  }
  const c = document.createElement('canvas');
  c.width  = w;
  c.height = h;
  return c;
}

export { _fitStr, makeCanvas };
