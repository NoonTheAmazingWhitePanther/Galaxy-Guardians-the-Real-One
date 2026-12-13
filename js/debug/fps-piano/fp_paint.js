// → fp_paint.md#file
// @role: THE PIANO BRUSHES — rounded rects, the two easings, the fade envelope and the chip painter, with no knowledge of what is being drawn

// FOUR ACCENTS ESCAPED THE TABLE. fp_piano and fp_doc painted the window's own
// frame, its section titles, its lit buttons and its legend with the literal
// rgba(130,210,255,...) — the PRE-ALIGNMENT accent, three units apart on two
// channels from this table's 127,216,255. That is the exact drift the Dark
// Window sheet was written to end, and check-window-css read this block only,
// so it reported the drift gone while the Piano's own frame still carried it.
// The triples are aligned here. THE ALPHAS ARE NOT TOUCHED: 0.70, 0.78, 0.75
// are the values that were there, and collapsing 0.70 into edge's 0.72 would
// be a second decision riding in on the first.
export const INK = {
  edge:    'rgba(127,216,255,0.72)',
  edgeDim: 'rgba(127,216,255,0.32)',
  frame:   'rgba(127,216,255,0.70)',
  title:   'rgba(127,216,255,0.78)',
  legend:  'rgba(127,216,255,0.75)',
  chip:    [127, 216, 255],
  chipRed: [255, 96, 96],
  panel:   'rgba(8,12,20,0.975)',
  body:    'rgba(5,8,13,0.96)',
  well:    'rgba(7,11,18,0.55)',
  head:    'rgba(127,216,255,0.86)',
  faint:   'rgba(198,214,240,0.56)',
  text:    'rgba(235,244,255,0.90)',
  live:    'rgba(130,255,160,0.95)',
  warn:    'rgba(255,210,100,0.92)',
  drawn:   [55, 157, 214],
  deferred:[224, 55, 55],
};

export function scaler(dpr) { return n => n * dpr; }

export function fonter(dpr) {
  return (px, weight = 400) =>
    `${weight} ${Math.max(6, px * dpr)}px system-ui, -apple-system, sans-serif`;
}

export function roundRect(b, x, y, w, h, r) {
  if (b.roundRect) { b.beginPath(); b.roundRect(x, y, w, h, r); b.fill(); b.stroke(); }
  else { b.fillRect(x, y, w, h); b.strokeRect(x, y, w, h); }
}

export function easeIn(t)  { return t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 4); }
export function easeOut(t) { return t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 2); }

export function fadeAlpha(local, rise = 0.25, fall = 0.50) {
  if (local < 0) return 0;
  if (local < rise) return easeIn(local / rise);
  if (local < 1 - fall) return 1;
  return easeOut((1 - local) / fall);
}

export function chip(ctx, S, font, x, y, w, h, label, active, accent = [45, 160, 225]) {
  const a = accent;
  ctx.fillStyle   = active ? `rgba(${a[0]},${a[1]},${a[2]},0.88)` : `rgba(${a[0]},${a[1]},${a[2]},0.16)`;
  // An idle chip carries a dim wash of its own accent, so a band is legible as
  // a band before anything in it is selected.
  ctx.strokeStyle = active ? 'rgba(125,235,255,1)' : `rgba(${a[0]},${a[1]},${a[2]},0.55)`;
  ctx.lineWidth   = Math.max(1, S(1));
  roundRect(ctx, S(x), S(y), S(w), S(h), S(4));
  ctx.fillStyle = active ? 'rgba(255,255,255,1)' : 'rgba(225,240,255,0.92)';
  ctx.font = font(Math.max(5.5, Math.min(8, w * 0.30)), 700);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, S(x + w / 2), S(y + h / 2));
}
